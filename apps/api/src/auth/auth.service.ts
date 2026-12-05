import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import type {
  IAdminCreateUserInput,
  IAdminSettings,
  IAuthUser,
  ILoginResponse,
  IRegisterInput,
  IRegisterResponse,
  IRegistrationStatus,
  IUserAccountSummary,
  IWaitlistEntry,
  UserRole,
} from '@storyforge/shared';
import {
  DEFAULT_USER_ID,
  LocalStoreService,
  type IStoredUserRecord,
} from '../database/local-store.service.js';

interface ITokenPayload {
  sub: string;
  login: string;
  displayName: string;
  role: UserRole;
  exp: number;
}

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
const DEFAULT_DEV_SECRET = 'storyforge-local-dev-secret-change-in-env';
const DEFAULT_ADMIN_EMAIL = 'danielholanda55@gmail.com';
const DEFAULT_ADMIN_NAME = 'Daniel Holanda';

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, hashHex] = parts;
  const expected = Buffer.from(hashHex, 'hex');
  const candidate = scryptSync(password, salt, expected.length);
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

@Injectable()
export class AuthService {
  private bootstrapPromise: Promise<void> | null = null;

  constructor(@Inject(LocalStoreService) private readonly store: LocalStoreService) {}

  private getSecret(): string {
    return process.env.AUTH_SECRET?.trim() || DEFAULT_DEV_SECRET;
  }

  private safeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  }

  private async ensureBootstrapAdmin(): Promise<void> {
    if (!this.bootstrapPromise) {
      this.bootstrapPromise = (async () => {
        const existing = await this.store.listUsers();
        if (existing.length > 0) return;

        // Em ambiente local/testes (SQLite vazio), cria admin inicial a partir de env ou padrão dev.
        // No Supabase o admin já está cadastrado em public.sh_usuarios.
        const adminEmail = (process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL).toLocaleLowerCase('pt-BR');
        const adminPassword = process.env.ADMIN_PASSWORD || '123456';
        const adminName = process.env.ADMIN_NAME?.trim() || DEFAULT_ADMIN_NAME;
        const now = new Date().toISOString();

        await this.store.saveUser({
          id: DEFAULT_USER_ID,
          email: adminEmail,
          displayName: adminName,
          role: 'admin',
          passwordHash: hashPassword(adminPassword),
          createdAt: now,
          updatedAt: now,
        });
      })().catch((err) => {
        this.bootstrapPromise = null;
        throw err;
      });
    }
    return this.bootstrapPromise;
  }

  private signToken(user: IAuthUser): string {
    const payload: ITokenPayload = {
      sub: user.id,
      login: user.login,
      displayName: user.displayName,
      role: user.role ?? 'user',
      exp: Date.now() + TOKEN_TTL_MS,
    };
    const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const signature = createHmac('sha256', this.getSecret())
      .update(encodedPayload)
      .digest('base64url');
    return `${encodedPayload}.${signature}`;
  }

  private async toAuthUser(record: IStoredUserRecord): Promise<IAuthUser> {
    const hasGeminiApiKey = Boolean(await this.store.getUserGeminiApiKey(record.id));
    return {
      id: record.id,
      login: record.email,
      displayName: record.displayName,
      role: record.role,
      hasGeminiApiKey,
    };
  }

  async login(login: string, password: string): Promise<ILoginResponse> {
    await this.ensureBootstrapAdmin();

    const normalizedLogin = login.trim().toLocaleLowerCase('pt-BR');
    const matched = await this.store.getUserByEmail(normalizedLogin);

    if (!matched || !verifyPassword(password, matched.passwordHash)) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const user = await this.toAuthUser(matched);
    return {
      token: this.signToken(user),
      user,
    };
  }

  async getRegistrationStatus(): Promise<IRegistrationStatus> {
    await this.ensureBootstrapAdmin();
    const [users, maxUsers] = await Promise.all([
      this.store.listUsers(),
      this.store.getMaxUsers(),
    ]);
    const currentUsers = users.length;
    const slotsAvailable = Math.max(0, maxUsers - currentUsers);
    return {
      maxUsers,
      currentUsers,
      slotsAvailable,
      isFull: slotsAvailable === 0,
    };
  }

  async register(input: IRegisterInput): Promise<IRegisterResponse> {
    await this.ensureBootstrapAdmin();

    const email = input.login.trim().toLocaleLowerCase('pt-BR');
    const displayName = input.displayName.trim();
    if (!email || !email.includes('@')) {
      throw new BadRequestException('Informe um e-mail válido.');
    }
    if (input.password.length < 6) {
      throw new BadRequestException('A senha deve ter pelo menos 6 caracteres.');
    }
    if (!displayName) {
      throw new BadRequestException('Informe seu nome de exibição.');
    }

    const existing = await this.store.getUserByEmail(email);
    if (existing) {
      throw new ConflictException('Já existe uma conta cadastrada com este e-mail.');
    }

    const [allUsers, maxUsers] = await Promise.all([
      this.store.listUsers(),
      this.store.getMaxUsers(),
    ]);

    if (allUsers.length >= maxUsers) {
      const { position } = await this.store.upsertWaitlistEntry(email, displayName);
      return {
        waitlisted: true,
        position,
        maxUsers,
        message: `As ${maxUsers} vagas disponíveis já estão preenchidas no momento. Seu cadastro entrou na fila de espera (posição #${position}) e o administrador poderá liberar seu acesso quando houver nova vaga.`,
      };
    }

    const now = new Date().toISOString();
    const userId = `user-${randomUUID()}`;
    const created = await this.store.saveUser({
      id: userId,
      email,
      displayName,
      role: 'user',
      passwordHash: hashPassword(input.password),
      createdAt: now,
      updatedAt: now,
    });

    const handleBase = email.split('@')[0]?.replace(/[^a-z0-9_.-]/gi, '') || 'jogador';
    const initialProfile = await this.store.getProfile(userId, displayName, handleBase);
    await this.store.saveProfile({
      ...initialProfile,
      id: userId,
      displayName,
      handle: `@${handleBase}`,
    });

    if (input.geminiApiKey?.trim()) {
      await this.store.setUserGeminiApiKey(userId, input.geminiApiKey.trim());
    }

    await this.store.deleteWaitlistByEmail(email);

    const user = await this.toAuthUser(created);
    return {
      waitlisted: false,
      token: this.signToken(user),
      user,
    };
  }

  async verifyToken(token: string): Promise<IAuthUser> {
    await this.ensureBootstrapAdmin();

    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Token de autenticação inválido.');
    }

    const [encodedPayload, providedSig] = parts;
    const expectedSig = createHmac('sha256', this.getSecret())
      .update(encodedPayload)
      .digest('base64url');

    if (!this.safeCompare(providedSig, expectedSig)) {
      throw new UnauthorizedException('Assinatura de token inválida.');
    }

    let payload: ITokenPayload;
    try {
      payload = JSON.parse(
        Buffer.from(encodedPayload, 'base64url').toString('utf8'),
      ) as ITokenPayload;
    } catch {
      throw new UnauthorizedException('Token malformado.');
    }

    if (!payload.sub || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      throw new UnauthorizedException('Sessão expirada. Faça login novamente.');
    }

    const activeUser = await this.store.getUserById(payload.sub);
    if (!activeUser) {
      throw new UnauthorizedException('Usuário não encontrado no banco.');
    }

    return this.toAuthUser(activeUser);
  }

  private assertAdmin(actor: IAuthUser): void {
    if (actor.role !== 'admin') {
      throw new ForbiddenException('Acesso restrito ao administrador.');
    }
  }

  async listUsersForAdmin(actor: IAuthUser): Promise<IUserAccountSummary[]> {
    this.assertAdmin(actor);
    await this.ensureBootstrapAdmin();

    const [users, secretIds] = await Promise.all([
      this.store.listUsers(),
      this.store.listUserSecretIds(),
    ]);

    return users.map((u) => ({
      id: u.id,
      login: u.email,
      displayName: u.displayName,
      role: u.role,
      hasGeminiApiKey: secretIds.has(u.id),
      createdAt: u.createdAt,
    }));
  }

  async createUserAsAdmin(
    actor: IAuthUser,
    input: IAdminCreateUserInput,
  ): Promise<IUserAccountSummary> {
    this.assertAdmin(actor);
    await this.ensureBootstrapAdmin();

    const email = input.login.trim().toLocaleLowerCase('pt-BR');
    const displayName = input.displayName.trim();
    if (!email || !email.includes('@')) {
      throw new BadRequestException('Informe um e-mail válido.');
    }
    if (input.password.length < 6) {
      throw new BadRequestException('A senha deve ter pelo menos 6 caracteres.');
    }
    if (!displayName) {
      throw new BadRequestException('Informe o nome do usuário.');
    }

    const existingAdminTarget = await this.store.getUserByEmail(email);
    if (existingAdminTarget) {
      throw new ConflictException('Já existe uma conta cadastrada com este e-mail.');
    }

    const [allUsers, maxUsers] = await Promise.all([
      this.store.listUsers(),
      this.store.getMaxUsers(),
    ]);
    if (allUsers.length >= maxUsers) {
      throw new BadRequestException(
        `Limite máximo de ${maxUsers} ${maxUsers === 1 ? 'usuário' : 'usuários'} atingido. Aumente o limite acima antes de criar outra conta.`,
      );
    }

    const now = new Date().toISOString();
    const userId = `user-${randomUUID()}`;
    const role: UserRole = input.role === 'admin' ? 'admin' : 'user';
    const created = await this.store.saveUser({
      id: userId,
      email,
      displayName,
      role,
      passwordHash: hashPassword(input.password),
      createdAt: now,
      updatedAt: now,
    });

    const handleBase = email.split('@')[0]?.replace(/[^a-z0-9_.-]/gi, '') || 'jogador';
    const initialProfile = await this.store.getProfile(userId, displayName, handleBase);
    await this.store.saveProfile({
      ...initialProfile,
      id: userId,
      displayName,
      handle: `@${handleBase}`,
    });

    await this.store.deleteWaitlistByEmail(email);

    return {
      id: created.id,
      login: created.email,
      displayName: created.displayName,
      role: created.role,
      hasGeminiApiKey: false,
      createdAt: created.createdAt,
    };
  }

  async deleteUserAsAdmin(actor: IAuthUser, targetUserId: string): Promise<{ deleted: boolean }> {
    this.assertAdmin(actor);
    if (actor.id === targetUserId) {
      throw new BadRequestException('Você não pode excluir sua própria conta de administrador.');
    }
    const deleted = await this.store.deleteUser(targetUserId);
    if (!deleted) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    return { deleted: true };
  }

  async getAdminSettings(actor: IAuthUser): Promise<IAdminSettings> {
    this.assertAdmin(actor);
    await this.ensureBootstrapAdmin();
    const [users, maxUsers] = await Promise.all([
      this.store.listUsers(),
      this.store.getMaxUsers(),
    ]);
    return { maxUsers, currentUsers: users.length };
  }

  async updateAdminSettings(actor: IAuthUser, maxUsers: number): Promise<IAdminSettings> {
    this.assertAdmin(actor);
    if (!Number.isInteger(maxUsers) || maxUsers < 1 || maxUsers > 100) {
      throw new BadRequestException('Informe um limite entre 1 e 100 usuários.');
    }
    const savedMax = await this.store.setMaxUsers(maxUsers);
    const users = await this.store.listUsers();
    return { maxUsers: savedMax, currentUsers: users.length };
  }

  async listWaitlistForAdmin(actor: IAuthUser): Promise<IWaitlistEntry[]> {
    this.assertAdmin(actor);
    return this.store.listWaitlist();
  }

  async deleteWaitlistForAdmin(actor: IAuthUser, entryId: string): Promise<{ deleted: boolean }> {
    this.assertAdmin(actor);
    await this.store.deleteWaitlistEntry(entryId);
    return { deleted: true };
  }
}

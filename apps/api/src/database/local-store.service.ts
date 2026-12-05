import { Injectable, Logger, Optional } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import type { DatabaseSync as SqliteDatabaseSync } from 'node:sqlite';
import type {
  IGameSession,
  IStory,
  IUserProfile,
  IWaitlistEntry,
  UserRole,
} from '@storyforge/shared';
import { randomUUID } from 'node:crypto';
import { DEFAULT_PROFILE, DEFAULT_SESSIONS, DEFAULT_STORIES } from './seed-data.js';
import { eqParam, SupabaseRestClient } from './supabase-rest.client.js';

export interface ISessionEventRecord {
  id: string;
  sessionId: string;
  turnNumber: number;
  eventType: string;
  payloadJson: string;
  createdAt: string;
}

export interface IStoredUserRecord {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_USER_ID = DEFAULT_PROFILE.id;

const SH_TABLES = {
  users: 'sh_usuarios',
  systemConfig: 'sh_config_sistema',
  waitlist: 'sh_fila_espera',
  stories: 'sh_historias',
  sessions: 'sh_sessoes',
  sessionEvents: 'sh_sessao_eventos',
  sessionSnapshots: 'sh_sessao_snapshots',
  idempotencyKeys: 'sh_chaves_idempotencia',
  profiles: 'sh_perfis',
  userSecrets: 'sh_segredos_usuario',
} as const;

const DEFAULT_MAX_USERS = 2;

function maskApiKey(key: string): string {
  const clean = key.trim();
  if (clean.length <= 8) return '••••••••';
  return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
}

function loadSqliteDatabaseSync(): typeof SqliteDatabaseSync {
  const require = createRequire(import.meta.url);
  const sqliteModule = require('node:sqlite') as { DatabaseSync: typeof SqliteDatabaseSync };
  return sqliteModule.DatabaseSync;
}

@Injectable()
export class LocalStoreService {
  private readonly logger = new Logger(LocalStoreService.name);
  private readonly db: SqliteDatabaseSync | null = null;
  private readonly supabase: SupabaseRestClient | null = null;

  constructor(
    @Optional() dbPath = resolve(process.cwd(), 'data', 'storyforge.db'),
    @Optional() seedDemoData = false,
  ) {
    const supabaseUrl = process.env.SUPABASE_URL?.trim();
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_SECRET_KEY?.trim();

    if (dbPath !== ':memory:' && supabaseUrl && supabaseKey) {
      this.supabase = new SupabaseRestClient({ url: supabaseUrl, serviceRoleKey: supabaseKey });
      this.logger.log(`Persistência conectada ao Supabase (${SH_TABLES.stories}, ${SH_TABLES.sessions}, ...)`);
      return;
    }

    if (dbPath !== ':memory:') {
      mkdirSync(dirname(dbPath), { recursive: true });
    }
    const DatabaseSyncCtor = loadSqliteDatabaseSync();
    this.db = new DatabaseSyncCtor(dbPath);
    if (dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;');
      this.logger.log(`Persistência em SQLite local (${dbPath})`);
    }
    this.initSqliteSchema();
    this.seedSqliteIfEmpty(seedDemoData);
  }

  get storageMode(): 'supabase' | 'sqlite' {
    return this.supabase ? 'supabase' : 'sqlite';
  }

  private getSqlite(): SqliteDatabaseSync {
    if (!this.db) {
      throw new Error('Banco SQLite não inicializado.');
    }
    return this.db;
  }

  private initSqliteSchema(): void {
    const db = this.getSqlite();
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS system_config (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS waitlist (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'waiting',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS stories (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        data TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        story_id TEXT NOT NULL,
        user_id TEXT NOT NULL DEFAULT '${DEFAULT_USER_ID}',
        updated_at TEXT NOT NULL,
        data TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS session_events (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        turn_number INTEGER NOT NULL,
        event_type TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS session_snapshots (
        session_id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS idempotency_keys (
        session_id TEXT NOT NULL,
        idempotency_key TEXT NOT NULL,
        turn_id TEXT NOT NULL,
        PRIMARY KEY (session_id, idempotency_key)
      );

      CREATE TABLE IF NOT EXISTS profile (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_secrets (
        user_id TEXT PRIMARY KEY,
        gemini_api_key TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_story_id ON sessions(story_id);
      CREATE INDEX IF NOT EXISTS idx_session_events_session_turn ON session_events(session_id, turn_number);
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_waitlist_status_created ON waitlist(status, created_at);
    `);

    const cols = db.prepare('PRAGMA table_info(sessions)').all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === 'user_id')) {
      db.exec(
        `ALTER TABLE sessions ADD COLUMN user_id TEXT NOT NULL DEFAULT '${DEFAULT_USER_ID}';`,
      );
    }
    db.exec('CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);');
  }

  async runInTransaction<T>(fn: () => Promise<T> | T): Promise<T> {
    if (this.supabase) {
      return await fn();
    }
    const db = this.getSqlite();
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = await fn();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  private seedSqliteIfEmpty(seedDemoData: boolean): void {
    const db = this.getSqlite();
    if (seedDemoData) {
      const storyCount = db.prepare('SELECT COUNT(*) as total FROM stories').get() as {
        total: number;
      };
      if (storyCount.total === 0) {
        for (const story of DEFAULT_STORIES) {
          this.saveStorySqlite({ ...story, authorId: story.authorId ?? DEFAULT_USER_ID });
        }
      }

      const sessionCount = db.prepare('SELECT COUNT(*) as total FROM sessions').get() as {
        total: number;
      };
      if (sessionCount.total === 0) {
        for (const session of DEFAULT_SESSIONS) {
          this.saveSessionSqlite({ ...session, userId: session.userId ?? DEFAULT_USER_ID });
        }
      }
    }

    const profileRow = db
      .prepare('SELECT data FROM profile WHERE id = ?')
      .get(DEFAULT_PROFILE.id) as { data: string } | undefined;
    if (!profileRow) {
      this.saveProfileSqlite(DEFAULT_PROFILE);
    }
  }

  private normalizeStory(raw: IStory): IStory {
    return {
      ...raw,
      authorId: raw.authorId ?? DEFAULT_USER_ID,
    };
  }

  private normalizeSession(raw: IGameSession): IGameSession {
    return {
      ...raw,
      userId: raw.userId ?? DEFAULT_USER_ID,
    };
  }

  private saveStorySqlite(story: IStory): IStory {
    const normalized = this.normalizeStory(story);
    this.getSqlite()
      .prepare(
        `INSERT INTO stories (id, status, updated_at, data)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           status = excluded.status,
           updated_at = excluded.updated_at,
           data = excluded.data`,
      )
      .run(normalized.id, normalized.status, normalized.updatedAt, JSON.stringify(normalized));
    return normalized;
  }

  private saveSessionSqlite(session: IGameSession): IGameSession {
    const normalized = this.normalizeSession(session);
    this.getSqlite()
      .prepare(
        `INSERT INTO sessions (id, story_id, user_id, updated_at, data)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           story_id = excluded.story_id,
           user_id = excluded.user_id,
           updated_at = excluded.updated_at,
           data = excluded.data`,
      )
      .run(
        normalized.id,
        normalized.storyId,
        normalized.userId ?? DEFAULT_USER_ID,
        normalized.updatedAt,
        JSON.stringify(normalized),
      );
    return normalized;
  }

  private saveProfileSqlite(profile: IUserProfile): void {
    this.getSqlite()
      .prepare(
        `INSERT INTO profile (id, data)
         VALUES (?, ?)
         ON CONFLICT(id) DO UPDATE SET data = excluded.data`,
      )
      .run(profile.id, JSON.stringify(profile));
  }

  async listUsers(): Promise<IStoredUserRecord[]> {
    if (this.supabase) {
      const rows = await this.supabase.select<{
        id: string;
        email: string;
        display_name: string;
        role: UserRole;
        password_hash: string;
        created_at: string;
        updated_at: string;
      }>(
        SH_TABLES.users,
        'select=id,email,display_name,role,password_hash,created_at,updated_at&order=created_at.asc',
      );
      return rows.map((row) => ({
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        role: row.role === 'admin' ? 'admin' : 'user',
        passwordHash: row.password_hash,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    }

    const rows = this.getSqlite()
      .prepare(
        `SELECT id, email, display_name as displayName, role, password_hash as passwordHash,
                created_at as createdAt, updated_at as updatedAt
         FROM users
         ORDER BY created_at ASC`,
      )
      .all() as unknown as IStoredUserRecord[];
    return rows.map((row) => ({
      ...row,
      role: row.role === 'admin' ? 'admin' : 'user',
    }));
  }

  async getUserById(id: string): Promise<IStoredUserRecord | null> {
    if (this.supabase) {
      const rows = await this.supabase.select<{
        id: string;
        email: string;
        display_name: string;
        role: UserRole;
        password_hash: string;
        created_at: string;
        updated_at: string;
      }>(
        SH_TABLES.users,
        `select=id,email,display_name,role,password_hash,created_at,updated_at&id=${eqParam(id)}&limit=1`,
      );
      const row = rows[0];
      if (!row) return null;
      return {
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        role: row.role === 'admin' ? 'admin' : 'user',
        passwordHash: row.password_hash,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    }

    const row = this.getSqlite()
      .prepare(
        `SELECT id, email, display_name as displayName, role, password_hash as passwordHash,
                created_at as createdAt, updated_at as updatedAt
         FROM users WHERE id = ?`,
      )
      .get(id) as unknown as IStoredUserRecord | undefined;
    return row ? { ...row, role: row.role === 'admin' ? 'admin' : 'user' } : null;
  }

  async getUserByEmail(email: string): Promise<IStoredUserRecord | null> {
    const normalized = email.trim().toLocaleLowerCase('pt-BR');
    if (this.supabase) {
      const rows = await this.supabase.select<{
        id: string;
        email: string;
        display_name: string;
        role: UserRole;
        password_hash: string;
        created_at: string;
        updated_at: string;
      }>(
        SH_TABLES.users,
        `select=id,email,display_name,role,password_hash,created_at,updated_at&email=${eqParam(normalized)}&limit=1`,
      );
      const row = rows[0];
      if (!row) return null;
      return {
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        role: row.role === 'admin' ? 'admin' : 'user',
        passwordHash: row.password_hash,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    }

    const row = this.getSqlite()
      .prepare(
        `SELECT id, email, display_name as displayName, role, password_hash as passwordHash,
                created_at as createdAt, updated_at as updatedAt
         FROM users WHERE email = ?`,
      )
      .get(normalized) as unknown as IStoredUserRecord | undefined;
    return row ? { ...row, role: row.role === 'admin' ? 'admin' : 'user' } : null;
  }

  async saveUser(user: IStoredUserRecord): Promise<IStoredUserRecord> {
    const normalized: IStoredUserRecord = {
      ...user,
      email: user.email.trim().toLocaleLowerCase('pt-BR'),
      role: user.role === 'admin' ? 'admin' : 'user',
    };

    if (this.supabase) {
      await this.supabase.upsert(
        SH_TABLES.users,
        {
          id: normalized.id,
          email: normalized.email,
          display_name: normalized.displayName,
          role: normalized.role,
          password_hash: normalized.passwordHash,
          created_at: normalized.createdAt,
          updated_at: normalized.updatedAt,
        },
        'id',
      );
      return normalized;
    }

    this.getSqlite()
      .prepare(
        `INSERT INTO users (id, email, display_name, role, password_hash, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           email = excluded.email,
           display_name = excluded.display_name,
           role = excluded.role,
           password_hash = excluded.password_hash,
           updated_at = excluded.updated_at`,
      )
      .run(
        normalized.id,
        normalized.email,
        normalized.displayName,
        normalized.role,
        normalized.passwordHash,
        normalized.createdAt,
        normalized.updatedAt,
      );
    return normalized;
  }

  async deleteUser(id: string): Promise<boolean> {
    const existing = await this.getUserById(id);
    if (!existing) return false;

    if (this.supabase) {
      await this.supabase.remove(SH_TABLES.userSecrets, `user_id=${eqParam(id)}`);
      await this.supabase.remove(SH_TABLES.profiles, `id=${eqParam(id)}`);
      await this.supabase.remove(SH_TABLES.sessions, `user_id=${eqParam(id)}`);
      await this.supabase.remove(SH_TABLES.users, `id=${eqParam(id)}`);
      return true;
    }

    return this.runInTransaction(() => {
      const db = this.getSqlite();
      db.prepare(
        'DELETE FROM session_events WHERE session_id IN (SELECT id FROM sessions WHERE user_id = ?)',
      ).run(id);
      db.prepare(
        'DELETE FROM session_snapshots WHERE session_id IN (SELECT id FROM sessions WHERE user_id = ?)',
      ).run(id);
      db.prepare(
        'DELETE FROM idempotency_keys WHERE session_id IN (SELECT id FROM sessions WHERE user_id = ?)',
      ).run(id);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
      db.prepare('DELETE FROM user_secrets WHERE user_id = ?').run(id);
      db.prepare('DELETE FROM profile WHERE id = ?').run(id);
      db.prepare('DELETE FROM users WHERE id = ?').run(id);
      return true;
    });
  }

  async listUserSecretIds(): Promise<Set<string>> {
    if (this.supabase) {
      const rows = await this.supabase.select<{ user_id: string }>(
        SH_TABLES.userSecrets,
        'select=user_id',
      );
      return new Set(rows.map((r) => r.user_id));
    }

    const rows = this.getSqlite()
      .prepare('SELECT user_id FROM user_secrets')
      .all() as Array<{ user_id: string }>;
    return new Set(rows.map((r) => r.user_id));
  }

  async getMaxUsers(): Promise<number> {
    if (this.supabase) {
      const rows = await this.supabase.select<{ value: { maxUsers?: number } }>(
        SH_TABLES.systemConfig,
        `select=value&key=${eqParam('max_users')}&limit=1`,
      );
      const val = Number(rows[0]?.value?.maxUsers);
      return Number.isInteger(val) && val >= 1 ? val : DEFAULT_MAX_USERS;
    }

    const row = this.getSqlite()
      .prepare('SELECT value FROM system_config WHERE key = ?')
      .get('max_users') as { value: string } | undefined;
    if (!row) return DEFAULT_MAX_USERS;
    try {
      const parsed = JSON.parse(row.value) as { maxUsers?: number };
      const val = Number(parsed.maxUsers);
      return Number.isInteger(val) && val >= 1 ? val : DEFAULT_MAX_USERS;
    } catch {
      return DEFAULT_MAX_USERS;
    }
  }

  async setMaxUsers(maxUsers: number): Promise<number> {
    const safeMax = Math.max(1, Math.min(100, Math.floor(maxUsers)));
    const now = new Date().toISOString();

    if (this.supabase) {
      await this.supabase.upsert(
        SH_TABLES.systemConfig,
        {
          key: 'max_users',
          value: { maxUsers: safeMax },
          updated_at: now,
        },
        'key',
      );
      return safeMax;
    }

    this.getSqlite()
      .prepare(
        `INSERT INTO system_config (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET
           value = excluded.value,
           updated_at = excluded.updated_at`,
      )
      .run('max_users', JSON.stringify({ maxUsers: safeMax }), now);
    return safeMax;
  }

  async listWaitlist(): Promise<IWaitlistEntry[]> {
    if (this.supabase) {
      const rows = await this.supabase.select<{
        id: string;
        email: string;
        display_name: string;
        status: 'waiting' | 'approved' | 'dismissed';
        created_at: string;
      }>(
        SH_TABLES.waitlist,
        `select=id,email,display_name,status,created_at&status=${eqParam('waiting')}&order=created_at.asc`,
      );
      return rows.map((row) => ({
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        status: row.status,
        createdAt: row.created_at,
      }));
    }

    return this.getSqlite()
      .prepare(
        `SELECT id, email, display_name as displayName, status, created_at as createdAt
         FROM waitlist
         WHERE status = 'waiting'
         ORDER BY created_at ASC`,
      )
      .all() as unknown as IWaitlistEntry[];
  }

  async upsertWaitlistEntry(
    email: string,
    displayName: string,
  ): Promise<{ entry: IWaitlistEntry; position: number }> {
    const normalizedEmail = email.trim().toLocaleLowerCase('pt-BR');
    const cleanName = displayName.trim();
    const now = new Date().toISOString();

    const currentList = await this.listWaitlist();
    const existingIndex = currentList.findIndex((item) => item.email === normalizedEmail);
    if (existingIndex >= 0) {
      const existing = currentList[existingIndex];
      if (this.supabase) {
        await this.supabase.upsert(
          SH_TABLES.waitlist,
          {
            id: existing.id,
            email: normalizedEmail,
            display_name: cleanName || existing.displayName,
            status: 'waiting',
            created_at: existing.createdAt,
            updated_at: now,
          },
          'id',
        );
      } else {
        this.getSqlite()
          .prepare('UPDATE waitlist SET display_name = ?, updated_at = ? WHERE id = ?')
          .run(cleanName || existing.displayName, now, existing.id);
      }
      return {
        entry: { ...existing, displayName: cleanName || existing.displayName },
        position: existingIndex + 1,
      };
    }

    const entry: IWaitlistEntry = {
      id: `wait-${randomUUID()}`,
      email: normalizedEmail,
      displayName: cleanName || 'Interessado',
      status: 'waiting',
      createdAt: now,
    };

    if (this.supabase) {
      await this.supabase.upsert(
        SH_TABLES.waitlist,
        {
          id: entry.id,
          email: entry.email,
          display_name: entry.displayName,
          status: entry.status,
          created_at: entry.createdAt,
          updated_at: now,
        },
        'email',
      );
    } else {
      this.getSqlite()
        .prepare(
          `INSERT INTO waitlist (id, email, display_name, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(email) DO UPDATE SET
             display_name = excluded.display_name,
             status = 'waiting',
             updated_at = excluded.updated_at`,
        )
        .run(entry.id, entry.email, entry.displayName, entry.status, entry.createdAt, now);
    }

    const updatedList = await this.listWaitlist();
    const pos = updatedList.findIndex((item) => item.email === normalizedEmail);
    return {
      entry,
      position: pos >= 0 ? pos + 1 : updatedList.length,
    };
  }

  async deleteWaitlistEntry(id: string): Promise<boolean> {
    if (this.supabase) {
      await this.supabase.remove(SH_TABLES.waitlist, `id=${eqParam(id)}`);
      return true;
    }
    const res = this.getSqlite().prepare('DELETE FROM waitlist WHERE id = ?').run(id);
    return Number(res.changes) > 0;
  }

  async deleteWaitlistByEmail(email: string): Promise<void> {
    const normalized = email.trim().toLocaleLowerCase('pt-BR');
    if (this.supabase) {
      await this.supabase.remove(SH_TABLES.waitlist, `email=${eqParam(normalized)}`);
      return;
    }
    this.getSqlite().prepare('DELETE FROM waitlist WHERE email = ?').run(normalized);
  }

  async listStories(): Promise<IStory[]> {
    if (this.supabase) {
      const rows = await this.supabase.select<{ data: IStory }>(
        SH_TABLES.stories,
        'select=data&order=updated_at.desc',
      );
      return rows.map((row) => this.normalizeStory(row.data));
    }

    const rows = this.getSqlite()
      .prepare('SELECT data FROM stories ORDER BY updated_at DESC')
      .all() as Array<{ data: string }>;
    return rows.map((row) => this.normalizeStory(JSON.parse(row.data) as IStory));
  }

  async getStory(id: string): Promise<IStory | null> {
    if (this.supabase) {
      const rows = await this.supabase.select<{ data: IStory }>(
        SH_TABLES.stories,
        `select=data&id=${eqParam(id)}&limit=1`,
      );
      return rows[0] ? this.normalizeStory(rows[0].data) : null;
    }

    const row = this.getSqlite().prepare('SELECT data FROM stories WHERE id = ?').get(id) as
      | { data: string }
      | undefined;
    return row ? this.normalizeStory(JSON.parse(row.data) as IStory) : null;
  }

  async saveStory(story: IStory): Promise<IStory> {
    const normalized = this.normalizeStory(story);
    if (this.supabase) {
      await this.supabase.upsert(
        SH_TABLES.stories,
        {
          id: normalized.id,
          status: normalized.status,
          author_id: normalized.authorId ?? DEFAULT_USER_ID,
          updated_at: normalized.updatedAt,
          data: normalized,
        },
        'id',
      );
      return normalized;
    }

    return this.saveStorySqlite(normalized);
  }

  async deleteStory(id: string): Promise<boolean> {
    if (this.supabase) {
      const existing = await this.getStory(id);
      if (!existing) return false;
      // FK ON DELETE CASCADE remove sessões, snapshots, eventos e idempotência automaticamente
      await this.supabase.remove(SH_TABLES.stories, `id=${eqParam(id)}`);
      return true;
    }

    return this.runInTransaction(() => {
      const db = this.getSqlite();
      const existing = db.prepare('SELECT id FROM stories WHERE id = ?').get(id);
      if (!existing) return false;
      db.prepare(
        'DELETE FROM session_events WHERE session_id IN (SELECT id FROM sessions WHERE story_id = ?)',
      ).run(id);
      db.prepare(
        'DELETE FROM session_snapshots WHERE session_id IN (SELECT id FROM sessions WHERE story_id = ?)',
      ).run(id);
      db.prepare(
        'DELETE FROM idempotency_keys WHERE session_id IN (SELECT id FROM sessions WHERE story_id = ?)',
      ).run(id);
      db.prepare('DELETE FROM sessions WHERE story_id = ?').run(id);
      db.prepare('DELETE FROM stories WHERE id = ?').run(id);
      return true;
    });
  }

  async listSessions(userId?: string): Promise<IGameSession[]> {
    if (this.supabase) {
      const filter = userId ? `user_id=${eqParam(userId)}&` : '';
      const rows = await this.supabase.select<{ data: IGameSession }>(
        SH_TABLES.sessions,
        `select=data&${filter}order=updated_at.desc`,
      );
      return rows.map((row) => this.normalizeSession(row.data));
    }

    const db = this.getSqlite();
    const rows = userId
      ? (db
          .prepare('SELECT data FROM sessions WHERE user_id = ? ORDER BY updated_at DESC')
          .all(userId) as Array<{ data: string }>)
      : (db
          .prepare('SELECT data FROM sessions ORDER BY updated_at DESC')
          .all() as Array<{ data: string }>);
    return rows.map((row) => this.normalizeSession(JSON.parse(row.data) as IGameSession));
  }

  async getSession(id: string): Promise<IGameSession | null> {
    if (this.supabase) {
      const rows = await this.supabase.select<{ data: IGameSession }>(
        SH_TABLES.sessions,
        `select=data&id=${eqParam(id)}&limit=1`,
      );
      return rows[0] ? this.normalizeSession(rows[0].data) : null;
    }

    const row = this.getSqlite().prepare('SELECT data FROM sessions WHERE id = ?').get(id) as
      | { data: string }
      | undefined;
    return row ? this.normalizeSession(JSON.parse(row.data) as IGameSession) : null;
  }

  async saveSession(session: IGameSession): Promise<IGameSession> {
    const normalized = this.normalizeSession(session);
    if (this.supabase) {
      await this.supabase.upsert(
        SH_TABLES.sessions,
        {
          id: normalized.id,
          story_id: normalized.storyId,
          user_id: normalized.userId ?? DEFAULT_USER_ID,
          updated_at: normalized.updatedAt,
          data: normalized,
        },
        'id',
      );
      return normalized;
    }

    return this.saveSessionSqlite(normalized);
  }

  async saveSessionSnapshot(session: IGameSession): Promise<void> {
    const now = new Date().toISOString();
    if (this.supabase) {
      await this.supabase.upsert(
        SH_TABLES.sessionSnapshots,
        {
          session_id: session.id,
          data: session,
          updated_at: now,
        },
        'session_id',
      );
      return;
    }

    this.getSqlite()
      .prepare(
        `INSERT INTO session_snapshots (session_id, data, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(session_id) DO UPDATE SET
           data = excluded.data,
           updated_at = excluded.updated_at`,
      )
      .run(session.id, JSON.stringify(session), now);
  }

  async getSessionSnapshot(sessionId: string): Promise<IGameSession | null> {
    if (this.supabase) {
      const rows = await this.supabase.select<{ data: IGameSession }>(
        SH_TABLES.sessionSnapshots,
        `select=data&session_id=${eqParam(sessionId)}&limit=1`,
      );
      return rows[0] ? this.normalizeSession(rows[0].data) : null;
    }

    const row = this.getSqlite()
      .prepare('SELECT data FROM session_snapshots WHERE session_id = ?')
      .get(sessionId) as { data: string } | undefined;
    return row ? this.normalizeSession(JSON.parse(row.data) as IGameSession) : null;
  }

  async clearSessionSnapshot(sessionId: string): Promise<void> {
    if (this.supabase) {
      await this.supabase.remove(SH_TABLES.sessionSnapshots, `session_id=${eqParam(sessionId)}`);
      return;
    }

    this.getSqlite().prepare('DELETE FROM session_snapshots WHERE session_id = ?').run(sessionId);
  }

  async deleteSession(sessionId: string): Promise<boolean> {
    if (this.supabase) {
      const existing = await this.getSession(sessionId);
      if (!existing) return false;
      await this.supabase.remove(SH_TABLES.sessions, `id=${eqParam(sessionId)}`);
      return true;
    }

    return this.runInTransaction(() => {
      const db = this.getSqlite();
      const existing = db.prepare('SELECT id FROM sessions WHERE id = ?').get(sessionId);
      if (!existing) return false;
      db.prepare('DELETE FROM session_events WHERE session_id = ?').run(sessionId);
      db.prepare('DELETE FROM session_snapshots WHERE session_id = ?').run(sessionId);
      db.prepare('DELETE FROM idempotency_keys WHERE session_id = ?').run(sessionId);
      db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
      return true;
    });
  }

  async hasIdempotencyKey(sessionId: string, key: string): Promise<boolean> {
    if (this.supabase) {
      const rows = await this.supabase.select<{ turn_id: string }>(
        SH_TABLES.idempotencyKeys,
        `select=turn_id&session_id=${eqParam(sessionId)}&idempotency_key=${eqParam(key)}&limit=1`,
      );
      return rows.length > 0;
    }

    const row = this.getSqlite()
      .prepare(
        'SELECT turn_id FROM idempotency_keys WHERE session_id = ? AND idempotency_key = ?',
      )
      .get(sessionId, key);
    return Boolean(row);
  }

  async recordIdempotencyKey(sessionId: string, key: string, turnId: string): Promise<void> {
    if (this.supabase) {
      await this.supabase.insert(
        SH_TABLES.idempotencyKeys,
        {
          session_id: sessionId,
          idempotency_key: key,
          turn_id: turnId,
        },
        { ignoreDuplicates: true, onConflict: 'session_id,idempotency_key' },
      );
      return;
    }

    this.getSqlite()
      .prepare(
        `INSERT OR IGNORE INTO idempotency_keys (session_id, idempotency_key, turn_id)
         VALUES (?, ?, ?)`,
      )
      .run(sessionId, key, turnId);
  }

  async appendSessionEvent(event: ISessionEventRecord): Promise<void> {
    if (this.supabase) {
      await this.supabase.insert(SH_TABLES.sessionEvents, {
        id: event.id,
        session_id: event.sessionId,
        turn_number: event.turnNumber,
        event_type: event.eventType,
        payload_json: event.payloadJson,
        created_at: event.createdAt,
      });
      return;
    }

    this.getSqlite()
      .prepare(
        `INSERT INTO session_events (id, session_id, turn_number, event_type, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        event.id,
        event.sessionId,
        event.turnNumber,
        event.eventType,
        event.payloadJson,
        event.createdAt,
      );
  }

  async deleteSessionEventsForTurn(sessionId: string, turnNumber: number): Promise<void> {
    if (this.supabase) {
      await this.supabase.remove(
        SH_TABLES.sessionEvents,
        `session_id=${eqParam(sessionId)}&turn_number=${eqParam(turnNumber)}`,
      );
      return;
    }

    this.getSqlite()
      .prepare('DELETE FROM session_events WHERE session_id = ? AND turn_number = ?')
      .run(sessionId, turnNumber);
  }

  async listSessionEvents(sessionId: string): Promise<ISessionEventRecord[]> {
    if (this.supabase) {
      const rows = await this.supabase.select<{
        id: string;
        session_id: string;
        turn_number: number;
        event_type: string;
        payload_json: string;
        created_at: string;
      }>(
        SH_TABLES.sessionEvents,
        `select=id,session_id,turn_number,event_type,payload_json,created_at&session_id=${eqParam(sessionId)}&order=turn_number.asc,created_at.asc`,
      );
      return rows.map((row) => ({
        id: row.id,
        sessionId: row.session_id,
        turnNumber: row.turn_number,
        eventType: row.event_type,
        payloadJson: row.payload_json,
        createdAt: row.created_at,
      }));
    }

    return this.getSqlite()
      .prepare(
        `SELECT id, session_id as sessionId, turn_number as turnNumber, event_type as eventType,
                payload_json as payloadJson, created_at as createdAt
         FROM session_events
         WHERE session_id = ?
         ORDER BY turn_number ASC, created_at ASC`,
      )
      .all(sessionId) as unknown as ISessionEventRecord[];
  }

  async getUserGeminiApiKey(userId = DEFAULT_USER_ID): Promise<string | undefined> {
    if (this.supabase) {
      const rows = await this.supabase.select<{ gemini_api_key: string }>(
        SH_TABLES.userSecrets,
        `select=gemini_api_key&user_id=${eqParam(userId)}&limit=1`,
      );
      const clean = rows[0]?.gemini_api_key?.trim();
      return clean || undefined;
    }

    const row = this.getSqlite()
      .prepare('SELECT gemini_api_key FROM user_secrets WHERE user_id = ?')
      .get(userId) as { gemini_api_key: string } | undefined;
    const clean = row?.gemini_api_key?.trim();
    return clean || undefined;
  }

  async setUserGeminiApiKey(userId: string, apiKey: string): Promise<void> {
    const clean = apiKey.trim();
    const now = new Date().toISOString();

    if (this.supabase) {
      if (!clean) {
        await this.supabase.remove(SH_TABLES.userSecrets, `user_id=${eqParam(userId)}`);
        return;
      }
      await this.supabase.upsert(
        SH_TABLES.userSecrets,
        {
          user_id: userId,
          gemini_api_key: clean,
          updated_at: now,
        },
        'user_id',
      );
      return;
    }

    const db = this.getSqlite();
    if (!clean) {
      db.prepare('DELETE FROM user_secrets WHERE user_id = ?').run(userId);
      return;
    }
    db.prepare(
      `INSERT INTO user_secrets (user_id, gemini_api_key, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         gemini_api_key = excluded.gemini_api_key,
         updated_at = excluded.updated_at`,
    ).run(userId, clean, now);
  }

  async getProfile(
    userId = DEFAULT_USER_ID,
    fallbackDisplayName?: string,
    fallbackLogin?: string,
  ): Promise<IUserProfile> {
    let parsed: Partial<IUserProfile> | null;

    if (this.supabase) {
      const rows = await this.supabase.select<{ data: Partial<IUserProfile> }>(
        SH_TABLES.profiles,
        `select=data&id=${eqParam(userId)}&limit=1`,
      );
      parsed = rows[0]?.data ?? null;
    } else {
      const row = this.getSqlite().prepare('SELECT data FROM profile WHERE id = ?').get(userId) as
        | { data: string }
        | undefined;
      parsed = row ? (JSON.parse(row.data) as Partial<IUserProfile>) : null;
    }

    const storedKey = await this.getUserGeminiApiKey(userId);
    const keyMeta = storedKey
      ? { hasGeminiApiKey: true, geminiApiKeyMasked: maskApiKey(storedKey) }
      : { hasGeminiApiKey: false, geminiApiKeyMasked: undefined };

    if (!parsed) {
      const base: IUserProfile =
        userId === DEFAULT_PROFILE.id
          ? DEFAULT_PROFILE
          : {
              ...DEFAULT_PROFILE,
              id: userId,
              displayName: fallbackDisplayName || 'Jogador',
              handle: fallbackLogin ? `@${fallbackLogin}` : `@${userId}`,
              bio: '',
              characters: [],
              activeCharacterId: undefined,
            };
      return { ...base, ...keyMeta };
    }

    return {
      ...DEFAULT_PROFILE,
      id: userId,
      ...parsed,
      characters: Array.isArray(parsed.characters) ? parsed.characters : [],
      preferences: { ...DEFAULT_PROFILE.preferences, ...parsed.preferences },
      ...keyMeta,
    };
  }

  async saveProfile(profile: IUserProfile): Promise<IUserProfile> {
    const sanitized: IUserProfile = {
      id: profile.id,
      displayName: profile.displayName,
      handle: profile.handle,
      bio: profile.bio,
      favoriteGenre: profile.favoriteGenre,
      activeCharacterId: profile.activeCharacterId,
      characters: profile.characters,
      preferences: profile.preferences,
    };

    if (this.supabase) {
      await this.supabase.upsert(
        SH_TABLES.profiles,
        {
          id: sanitized.id,
          updated_at: new Date().toISOString(),
          data: sanitized,
        },
        'id',
      );
      return this.getProfile(sanitized.id);
    }

    this.saveProfileSqlite(sanitized);
    return this.getProfile(sanitized.id);
  }
}

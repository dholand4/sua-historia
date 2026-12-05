import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { IAuthUser } from '@storyforge/shared';
import { AuthService } from './auth.service.js';

export interface IAuthenticatedRequest {
  headers: Record<string, string | string[] | undefined>;
  user?: IAuthUser;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<IAuthenticatedRequest>();
    const rawHeader = req.headers.authorization;
    const header = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    if (!header || !header.startsWith('Bearer ')) {
      throw new UnauthorizedException('Faça login para acessar esta área.');
    }

    const token = header.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Token de autenticação ausente.');
    }

    req.user = await this.authService.verifyToken(token);
    return true;
  }
}

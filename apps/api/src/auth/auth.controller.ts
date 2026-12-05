import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { IAuthUser } from '@storyforge/shared';
import { z } from 'zod';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './current-user.decorator.js';

const LoginSchema = z.object({
  login: z.string().min(1, 'Informe o e-mail.'),
  password: z.string().min(1, 'Informe a senha.'),
});

const RegisterSchema = z.object({
  login: z.string().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
  displayName: z.string().trim().min(1, 'Informe seu nome.').max(80),
  geminiApiKey: z.string().trim().max(240).optional(),
});

const AdminCreateUserSchema = z.object({
  login: z.string().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
  displayName: z.string().trim().min(1, 'Informe o nome.').max(80),
  role: z.enum(['admin', 'user']).optional(),
});

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() body: unknown) {
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.authService.login(parsed.data.login, parsed.data.password);
  }

  @Post('register')
  register(@Body() body: unknown) {
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.authService.register(parsed.data);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: IAuthUser) {
    return { user };
  }

  @Get('users')
  @UseGuards(AuthGuard)
  listUsers(@CurrentUser() user: IAuthUser) {
    return this.authService.listUsersForAdmin(user);
  }

  @Post('users')
  @UseGuards(AuthGuard)
  createUser(@CurrentUser() user: IAuthUser, @Body() body: unknown) {
    const parsed = AdminCreateUserSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.authService.createUserAsAdmin(user, parsed.data);
  }

  @Delete('users/:id')
  @UseGuards(AuthGuard)
  deleteUser(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.authService.deleteUserAsAdmin(user, id);
  }
}

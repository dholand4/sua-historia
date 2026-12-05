import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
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

const AdminSettingsSchema = z.object({
  maxUsers: z.number().int().min(1, 'O limite mínimo é 1 usuário.').max(100, 'O limite máximo é 100 usuários.'),
});

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Get('registration-status')
  registrationStatus() {
    return this.authService.getRegistrationStatus();
  }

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

  @Get('admin/settings')
  @UseGuards(AuthGuard)
  getAdminSettings(@CurrentUser() user: IAuthUser) {
    return this.authService.getAdminSettings(user);
  }

  @Put('admin/settings')
  @UseGuards(AuthGuard)
  updateAdminSettings(@CurrentUser() user: IAuthUser, @Body() body: unknown) {
    const parsed = AdminSettingsSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.authService.updateAdminSettings(user, parsed.data.maxUsers);
  }

  @Get('admin/waitlist')
  @UseGuards(AuthGuard)
  listWaitlist(@CurrentUser() user: IAuthUser) {
    return this.authService.listWaitlistForAdmin(user);
  }

  @Delete('admin/waitlist/:id')
  @UseGuards(AuthGuard)
  deleteWaitlist(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.authService.deleteWaitlistForAdmin(user, id);
  }
}

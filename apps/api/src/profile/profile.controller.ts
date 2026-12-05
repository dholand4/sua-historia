import { BadRequestException, Body, Controller, Get, Inject, Put, UseGuards } from '@nestjs/common';
import type { IAuthUser, IUserProfile } from '@storyforge/shared';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { UserProfileSchema } from '../common/zod-schemas.js';
import { DEFAULT_USER_ID, LocalStoreService } from '../database/local-store.service.js';

@Controller('profile')
@UseGuards(AuthGuard)
export class ProfileController {
  constructor(@Inject(LocalStoreService) private readonly store: LocalStoreService) {}

  @Get()
  getProfile(@CurrentUser() user?: IAuthUser) {
    const userId = user?.id ?? DEFAULT_USER_ID;
    return this.store.getProfile(userId, user?.displayName, user?.login);
  }

  @Put()
  async updateProfile(@Body() body: unknown, @CurrentUser() user?: IAuthUser) {
    const parsed = UserProfileSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    const userId = user?.id ?? DEFAULT_USER_ID;
    const { geminiApiKey, ...profileFields } = parsed.data;

    if (geminiApiKey !== undefined) {
      await this.store.setUserGeminiApiKey(userId, geminiApiKey);
    }

    const existing = await this.store.getProfile(userId, user?.displayName, user?.login);
    const safeProfile: IUserProfile = {
      ...existing,
      ...profileFields,
      id: userId,
      preferences: {
        ...existing.preferences,
        ...profileFields.preferences,
      },
    };
    return this.store.saveProfile(safeProfile);
  }
}

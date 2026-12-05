import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { IAuthUser } from '@storyforge/shared';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { CreateStorySchema, GenerateStorySchema } from '../common/zod-schemas.js';
import { StoriesService } from './stories.service.js';

@Controller('stories')
@UseGuards(AuthGuard)
export class StoriesController {
  constructor(@Inject(StoriesService) private readonly storiesService: StoriesService) {}

  @Get()
  listStories(@CurrentUser() user: IAuthUser, @Query('mine') mine?: string) {
    return this.storiesService.listStories(user.id, mine === 'true');
  }

  @Get(':id')
  getStory(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.storiesService.getStory(id, user.id);
  }

  @Post('generate')
  generateBlueprint(@CurrentUser() user: IAuthUser, @Body() body: unknown) {
    const parsed = GenerateStorySchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.storiesService.generateBlueprint(parsed.data.premisePrompt, user.id);
  }

  @Post()
  createDraft(@CurrentUser() user: IAuthUser, @Body() body: unknown) {
    const parsed = CreateStorySchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.storiesService.createDraft(parsed.data, user);
  }

  @Patch(':id')
  updateDraft(@CurrentUser() user: IAuthUser, @Param('id') id: string, @Body() body: unknown) {
    const parsed = CreateStorySchema.partial().safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    return this.storiesService.updateDraft(id, parsed.data, user.id, user.role === 'admin');
  }

  @Post(':id/publish')
  publishStory(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.storiesService.publishStory(id, user.id, user.role === 'admin');
  }

  @Delete(':id')
  deleteStory(@CurrentUser() user: IAuthUser, @Param('id') id: string) {
    return this.storiesService.deleteStory(id, user.id, user.role === 'admin');
  }
}

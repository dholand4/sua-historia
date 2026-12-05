import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { IAuthUser, ICreateStoryInput, IStory, IStoryBlueprint } from '@storyforge/shared';
import { DEFAULT_USER_ID, LocalStoreService } from '../database/local-store.service.js';
import { StoryBuilderService } from '../engine/story-builder.service.js';

@Injectable()
export class StoriesService {
  constructor(
    @Inject(LocalStoreService) private readonly store: LocalStoreService,
    @Inject(StoryBuilderService) private readonly storyBuilder: StoryBuilderService,
  ) {}

  async listStories(userId = DEFAULT_USER_ID, mineOnly = false): Promise<IStory[]> {
    const all = await this.store.listStories();
    if (mineOnly) {
      return all.filter((story) => (story.authorId ?? DEFAULT_USER_ID) === userId);
    }
    // Catálogo compartilhado: todas as histórias publicadas + rascunhos do próprio usuário
    return all.filter(
      (story) =>
        story.status === 'published' || (story.authorId ?? DEFAULT_USER_ID) === userId,
    );
  }

  async getStory(id: string, userId = DEFAULT_USER_ID): Promise<IStory> {
    const story = await this.store.getStory(id);
    if (!story) {
      throw new NotFoundException('História não encontrada.');
    }
    const isOwner = (story.authorId ?? DEFAULT_USER_ID) === userId;
    if (story.status !== 'published' && !isOwner) {
      throw new ForbiddenException('Você não tem permissão para acessar este rascunho.');
    }
    return story;
  }

  private assertOwnerOrAdmin(story: IStory, userId: string, isAdmin = false): void {
    const ownerId = story.authorId ?? DEFAULT_USER_ID;
    if (ownerId !== userId && !isAdmin) {
      throw new ForbiddenException('Você só pode editar ou excluir histórias criadas por você.');
    }
  }

  async generateBlueprint(premisePrompt: string, userId = DEFAULT_USER_ID): Promise<IStoryBlueprint> {
    const userApiKey = await this.store.getUserGeminiApiKey(userId);
    if (!userApiKey && !process.env.VITEST) {
      throw new BadRequestException(
        'Cadastre sua chave pessoal da API Gemini antes de gerar uma história com IA.',
      );
    }
    return this.storyBuilder.buildBlueprint(premisePrompt, userApiKey);
  }

  async createDraft(input: ICreateStoryInput, user?: IAuthUser): Promise<IStory> {
    const userId = user?.id ?? DEFAULT_USER_ID;
    const profile = await this.store.getProfile(userId, user?.displayName, user?.login);
    const now = new Date().toISOString();
    const story: IStory = {
      id: `story-${randomUUID()}`,
      title: input.title,
      subtitle: input.subtitle,
      coverImage: input.coverImage,
      authorId: userId,
      authorName: profile.displayName || user?.displayName || 'Autor',
      premisePrompt: input.premisePrompt,
      status: 'draft',
      version: 1,
      estimatedMinutes: 30,
      tags:
        input.tags.length > 0
          ? input.tags
          : input.blueprint.genre
            ? [input.blueprint.genre]
            : [],
      blueprint: input.blueprint,
      updatedAt: now,
    };
    return this.store.saveStory(story);
  }

  async updateDraft(
    id: string,
    input: Partial<ICreateStoryInput>,
    userId = DEFAULT_USER_ID,
    isAdmin = false,
  ): Promise<IStory> {
    const existing = await this.getStory(id, userId);
    this.assertOwnerOrAdmin(existing, userId, isAdmin);
    const updated: IStory = {
      ...existing,
      ...input,
      authorId: existing.authorId ?? userId,
      updatedAt: new Date().toISOString(),
    };
    return this.store.saveStory(updated);
  }

  async publishStory(id: string, userId = DEFAULT_USER_ID, isAdmin = false): Promise<IStory> {
    const existing = await this.getStory(id, userId);
    this.assertOwnerOrAdmin(existing, userId, isAdmin);
    const published: IStory = {
      ...existing,
      status: 'published',
      version: existing.status === 'published' ? existing.version + 1 : existing.version,
      updatedAt: new Date().toISOString(),
    };
    return this.store.saveStory(published);
  }

  async deleteStory(
    id: string,
    userId = DEFAULT_USER_ID,
    isAdmin = false,
  ): Promise<{ deleted: boolean }> {
    const existing = await this.store.getStory(id);
    if (!existing) {
      throw new NotFoundException('História não encontrada para exclusão.');
    }
    this.assertOwnerOrAdmin(existing, userId, isAdmin);
    await this.store.deleteStory(id);
    return { deleted: true };
  }
}

import { Module } from '@nestjs/common';
import { GeminiService } from './ai/gemini.service.js';
import { AuthController } from './auth/auth.controller.js';
import { AuthGuard } from './auth/auth.guard.js';
import { AuthService } from './auth/auth.service.js';
import { LocalStoreService } from './database/local-store.service.js';
import { ActionResolverService } from './engine/action-resolver.service.js';
import { ContextBuilderService } from './engine/context-builder.service.js';
import { RuleValidatorService } from './engine/rule-validator.service.js';
import { StoryBuilderService } from './engine/story-builder.service.js';
import { WorldSimulatorService } from './engine/world-simulator.service.js';
import { ProfileController } from './profile/profile.controller.js';
import { SessionsController } from './sessions/sessions.controller.js';
import { SessionsService } from './sessions/sessions.service.js';
import { StoriesController } from './stories/stories.controller.js';
import { StoriesService } from './stories/stories.service.js';

@Module({
  controllers: [AuthController, StoriesController, SessionsController, ProfileController],
  providers: [
    {
      provide: LocalStoreService,
      useFactory: () => new LocalStoreService(),
    },
    AuthService,
    AuthGuard,
    GeminiService,
    StoryBuilderService,
    ContextBuilderService,
    ActionResolverService,
    RuleValidatorService,
    WorldSimulatorService,
    StoriesService,
    SessionsService,
  ],
})
export class AppModule {}

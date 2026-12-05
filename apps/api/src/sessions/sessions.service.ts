import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type {
  IAuthUser,
  ICharacterState,
  IGameSession,
  IGameTurn,
  ISendActionInput,
  ISendActionResponse,
  ResponseTokenTier,
} from '@storyforge/shared';
import { resolveResponseTokenTier } from '../common/response-tokens.js';
import { DEFAULT_USER_ID, LocalStoreService } from '../database/local-store.service.js';
import {
  ActionResolverService,
  type IActionProgressEvent,
} from '../engine/action-resolver.service.js';
import { ContextBuilderService } from '../engine/context-builder.service.js';
import { RuleValidatorService } from '../engine/rule-validator.service.js';
import { WorldSimulatorService } from '../engine/world-simulator.service.js';

@Injectable()
export class SessionsService {
  private readonly sessionLocks = new Map<string, Promise<unknown>>();

  constructor(
    @Inject(LocalStoreService) private readonly store: LocalStoreService,
    @Inject(ContextBuilderService) private readonly contextBuilder: ContextBuilderService,
    @Inject(ActionResolverService) private readonly actionResolver: ActionResolverService,
    @Inject(RuleValidatorService) private readonly ruleValidator: RuleValidatorService,
    @Inject(WorldSimulatorService) private readonly worldSimulator: WorldSimulatorService,
  ) {}

  private withSessionLock<T>(sessionId: string, task: () => Promise<T>): Promise<T> {
    const previous = this.sessionLocks.get(sessionId) ?? Promise.resolve();
    const run = previous.catch(() => undefined).then(task);
    const tracked = run.finally(() => {
      if (this.sessionLocks.get(sessionId) === tracked) {
        this.sessionLocks.delete(sessionId);
      }
    });
    this.sessionLocks.set(sessionId, tracked);
    return run;
  }

  listSessions(userId = DEFAULT_USER_ID): Promise<IGameSession[]> {
    return this.store.listSessions(userId);
  }

  async getSession(id: string, userId = DEFAULT_USER_ID): Promise<IGameSession> {
    const session = await this.store.getSession(id);
    if (!session) {
      throw new NotFoundException('Sessão não encontrada.');
    }
    if ((session.userId ?? DEFAULT_USER_ID) !== userId) {
      throw new ForbiddenException('Você não tem permissão para acessar esta partida.');
    }
    return session;
  }

  async deleteSession(id: string, userId = DEFAULT_USER_ID): Promise<{ deleted: boolean }> {
    await this.getSession(id, userId);
    await this.store.deleteSession(id);
    return { deleted: true };
  }

  async listSessionEvents(id: string, userId = DEFAULT_USER_ID) {
    await this.getSession(id, userId);
    return this.store.listSessionEvents(id);
  }

  async createSession(
    input:
      | string
      | {
          storyId: string;
          protagonistName?: string;
          protagonistRole?: string;
          protagonistBio?: string;
          responseTokens?: ResponseTokenTier;
        },
    legacyRoleOrUser?: string | IAuthUser,
  ): Promise<IGameSession> {
    const user = typeof legacyRoleOrUser === 'object' ? legacyRoleOrUser : undefined;
    const legacyRole = typeof legacyRoleOrUser === 'string' ? legacyRoleOrUser : undefined;
    const userId = user?.id ?? DEFAULT_USER_ID;

    const storyId = typeof input === 'string' ? input : input.storyId;
    const story = await this.store.getStory(storyId);
    if (!story) {
      throw new NotFoundException('História não encontrada para iniciar sessão.');
    }

    const isStoryOwner = (story.authorId ?? DEFAULT_USER_ID) === userId;
    if (story.status !== 'published' && !isStoryOwner) {
      throw new ForbiddenException('Esta história ainda é um rascunho privado de outro autor.');
    }

    const now = new Date().toISOString();
    const firstLocation = story.blueprint.locations[0];
    const profile = await this.store.getProfile(userId, user?.displayName, user?.login);
    const activeChar = profile.characters.find((c) => c.id === profile.activeCharacterId);
    const userApiKey = await this.store.getUserGeminiApiKey(userId);
    if (!userApiKey && !process.env.VITEST) {
      throw new BadRequestException(
        'Cadastre sua chave pessoal da API Gemini antes de iniciar uma história.',
      );
    }

    const protagonistName =
      (typeof input === 'object' ? input.protagonistName : undefined) ??
      activeChar?.name ??
      profile.displayName;
    const protagonistRole =
      (typeof input === 'object' ? input.protagonistRole : legacyRole) ??
      activeChar?.role ??
      'Viajante';
    const protagonistBio =
      (typeof input === 'object' ? input.protagonistBio : undefined) ??
      (activeChar ? [activeChar.details, activeChar.bio].filter(Boolean).join(' · ') : undefined);

    const responseTokens = resolveResponseTokenTier(
      typeof input === 'object' ? input.responseTokens : undefined,
      profile.preferences.responseTokens,
      profile.preferences.narrativeDensity,
    );

    const opening = await this.actionResolver.generateOpeningScene(
      story,
      protagonistRole,
      protagonistName,
      profile.preferences.narrativeDensity,
      protagonistBio,
      responseTokens,
      userApiKey,
    );

    const initialCharacters: ICharacterState[] = story.blueprint.characters.map((char) => {
      const matched = opening.characterUpdates?.find((u) =>
        char.name.toLocaleLowerCase('pt-BR').includes(u.characterName.toLocaleLowerCase('pt-BR')),
      );
      const initialLoc = story.blueprint.locations.find((l) => l.id === char.initialLocationId);
      const homeRegion = initialLoc?.region || firstLocation?.region || 'Região Central';
      return {
        characterId: char.id,
        name: char.name,
        role: matched?.role ?? char.role,
        status: char.isAlive ? (matched?.status ?? 'healthy') : 'dead',
        trustLevel: matched?.trustDelta ?? 0,
        locationName:
          matched?.locationName ?? initialLoc?.name ?? firstLocation?.name ?? 'Ponto de Partida',
        homeRegion,
        mood: matched?.mood,
        internalThought: matched?.internalThought,
        knownFacts: [char.motivation, ...(matched?.newKnownFacts ?? [])].filter(Boolean),
      };
    });

    const initialLocation = opening.currentLocation ?? firstLocation?.name ?? 'Ponto de Partida';
    const initialRegion = this.worldSimulator.resolveRegionForLocation(
      initialLocation,
      story,
      firstLocation?.region ?? 'Região Central',
    );
    const initialRegions = this.worldSimulator.initializeRegions(story, initialCharacters);

    const session: IGameSession = {
      id: `session-${randomUUID()}`,
      userId,
      storyId: story.id,
      storyTitle: story.title,
      storyVersion: story.version,
      storySummary: {
        genre: story.blueprint.genre,
        tone: story.blueprint.tone,
        subtitle: story.subtitle || undefined,
        premisePrompt: story.premisePrompt || story.subtitle,
        openingHook: story.blueprint.openingHook || undefined,
        globalCrisis: story.blueprint.globalCrisis || undefined,
        politicalPlot: story.blueprint.politicalPlot || undefined,
        locations: story.blueprint.locations.map((l) => ({
          name: l.name,
          region: l.region,
          description: l.description,
        })),
        rules: story.blueprint.rules.map((r) => ({
          label: r.label,
          description: r.description,
        })),
        acts: story.blueprint.acts
          .filter((a) => a.title || a.summary)
          .map((a) => ({ roman: a.roman, title: a.title, summary: a.summary })),
      },
      protagonistName,
      protagonistRole,
      protagonistBio,
      status: 'active',
      turnCount: 1,
      updatedAt: now,
      worldState: {
        worldDay: 1,
        currentAct: 1,
        currentLocation: initialLocation,
        region: initialRegion,
        activeCrises: story.blueprint.globalCrisis ? [story.blueprint.globalCrisis] : [],
        upcomingAgenda: opening.agendaItems?.length ? opening.agendaItems : undefined,
        canonicalFacts: [`História iniciada na versão v${story.version}.`],
        playerKnownFacts: opening.newFact
          ? [story.blueprint.openingHook, opening.newFact].filter(Boolean)
          : [story.blueprint.openingHook].filter(Boolean),
        regions: initialRegions,
        worldRipples: [],
      },
      characters: initialCharacters,
      plotThreads: story.blueprint.acts.map((act, index) => ({
        id: `thread-act-${act.number}`,
        title: act.title,
        status: 'active',
        visibility: index === 0 ? 'known' : 'hidden',
      })),
      stats: story.blueprint.stats?.length
        ? story.blueprint.stats.map((s) => ({
            id: s.id,
            name: s.name,
            value: s.initialValue,
            minValue: s.minValue,
            maxValue: s.maxValue,
            description: s.description,
          }))
        : undefined,
      commands: story.blueprint.commands?.length
        ? story.blueprint.commands.map((c) => ({
            command: c.command,
            description: c.description,
            prompt: c.prompt,
          }))
        : undefined,
      suggestedActions: opening.suggestedActions,
      turns: [
        {
          id: `turn-sys-${randomUUID()}`,
          turnNumber: 1,
          speaker: 'system',
          text: `Sessão iniciada como ${protagonistRole} · Ato I — ${story.blueprint.acts[0]?.title ?? 'Início'}.`,
          timestamp: now,
        },
        {
          id: `turn-nar-${randomUUID()}`,
          turnNumber: 1,
          speaker: 'narrator',
          text: opening.narration,
          emittedEvents: opening.emittedEvents,
          timestamp: now,
        },
      ],
    };

    return this.store.saveSession(session);
  }

  async resetSession(sessionId: string, user?: IAuthUser): Promise<IGameSession> {
    const userId = user?.id ?? DEFAULT_USER_ID;
    return this.withSessionLock(sessionId, async () => {
      const current = await this.getSession(sessionId, userId);
      const storyId = current.storyId;
      const profile = await this.store.getProfile(userId, user?.displayName, user?.login);
      const activeChar = profile.characters.find((c) => c.id === profile.activeCharacterId);

      const fresh = await this.createSession(
        {
          storyId,
          protagonistName: activeChar?.name ?? current.protagonistName,
          protagonistRole: activeChar?.role ?? current.protagonistRole,
          protagonistBio: activeChar
            ? [activeChar.details, activeChar.bio].filter(Boolean).join(' · ')
            : current.protagonistBio,
        },
        user ?? { id: userId, login: profile.handle, displayName: profile.displayName },
      );

      await this.store.deleteSession(sessionId);
      return fresh;
    });
  }

  async undoLastTurn(sessionId: string, userId = DEFAULT_USER_ID): Promise<IGameSession> {
    return this.withSessionLock(sessionId, async () => {
      const current = await this.getSession(sessionId, userId);
      const snapshot = await this.store.getSessionSnapshot(sessionId);

      if (!snapshot) {
        throw new BadRequestException('Não há turno anterior salvo para desfazer nesta sessão.');
      }

      return this.store.runInTransaction(async () => {
        await this.store.deleteSessionEventsForTurn(sessionId, current.turnCount);
        await this.store.saveSession(snapshot);
        await this.store.clearSessionSnapshot(sessionId);
        return snapshot;
      });
    });
  }

  async sendAction(
    sessionId: string,
    payload: ISendActionInput,
    onProgress?: (event: IActionProgressEvent) => void,
    userId = DEFAULT_USER_ID,
  ): Promise<ISendActionResponse> {
    return this.withSessionLock(sessionId, async () => {
      const current = await this.getSession(sessionId, userId);

      if (await this.store.hasIdempotencyKey(sessionId, payload.idempotencyKey)) {
        const lastTurn = current.turns[current.turns.length - 1];
        return { session: current, newTurn: lastTurn };
      }

      const story = await this.store.getStory(current.storyId);
      const profile = await this.store.getProfile(userId);
      const userApiKey = await this.store.getUserGeminiApiKey(userId);
      if (!userApiKey && !process.env.VITEST) {
        throw new BadRequestException(
          'Cadastre sua chave pessoal da API Gemini antes de enviar ações.',
        );
      }
      const narrativeDensity = profile.preferences.narrativeDensity;
      const responseTokens = resolveResponseTokenTier(
        payload.responseTokens,
        profile.preferences.responseTokens,
        narrativeDensity,
      );
      const rawText = payload.actionText.trim();
      const matchedCmd = rawText.startsWith('/')
        ? (story?.blueprint.commands ?? []).find((c) => {
            const normalizedCmd = c.command.trim().toLocaleLowerCase('pt-BR');
            const token = normalizedCmd.startsWith('/') ? normalizedCmd : `/${normalizedCmd}`;
            return rawText.toLocaleLowerCase('pt-BR').startsWith(token);
          })
        : undefined;

      const actionForResolver = matchedCmd
        ? `${rawText}\n\n[Comando especial ${matchedCmd.command}: ${matchedCmd.prompt || matchedCmd.description}]`
        : rawText;

      const contextSummary = this.contextBuilder.buildTurnContext(
        current,
        story,
        narrativeDensity,
        current.protagonistName ?? profile.displayName,
        rawText,
        responseTokens,
      );
      const rawOutcome = await this.actionResolver.resolveAction(
        actionForResolver,
        contextSummary,
        current,
        narrativeDensity,
        responseTokens,
        onProgress,
        userApiKey,
      );
      const outcome = this.ruleValidator.validateOutcome(rawOutcome, current, story);

      const now = new Date().toISOString();
      const nextTurnNumber = current.turnCount + 1;

      const playerTurn: IGameTurn = {
        id: `turn-p-${payload.idempotencyKey}`,
        turnNumber: nextTurnNumber,
        speaker: 'player',
        text: rawText,
        timestamp: now,
      };

      const narratorTurn: IGameTurn = {
        id: `turn-n-${randomUUID()}`,
        turnNumber: nextTurnNumber,
        speaker: 'narrator',
        text: outcome.narration,
        intent: outcome.intent,
        resolution: outcome.resolution,
        emittedEvents: outcome.emittedEvents,
        timestamp: now,
      };

      const updatedCharacters: ICharacterState[] = current.characters.map((char, idx) => {
        const matchedUpdate = outcome.characterUpdates?.find((u) => {
          const target = u.characterName.toLocaleLowerCase('pt-BR');
          const full = char.name.toLocaleLowerCase('pt-BR');
          return full === target || full.includes(target) || target.includes(full);
        });

        if (matchedUpdate) {
          const nextFacts = matchedUpdate.newKnownFacts?.length
            ? Array.from(new Set([...char.knownFacts, ...matchedUpdate.newKnownFacts]))
            : char.knownFacts;
          return {
            ...char,
            status: matchedUpdate.status ?? char.status,
            role: matchedUpdate.role ?? char.role,
            trustLevel: Math.max(-100, Math.min(100, char.trustLevel + matchedUpdate.trustDelta)),
            mood: matchedUpdate.mood ?? char.mood,
            internalThought: matchedUpdate.internalThought ?? char.internalThought,
            locationName: matchedUpdate.locationName ?? char.locationName,
            knownFacts: nextFacts,
          };
        }

        if (idx === 0 && outcome.trustDelta && char.status !== 'dead') {
          return {
            ...char,
            trustLevel: Math.max(-100, Math.min(100, char.trustLevel + outcome.trustDelta)),
          };
        }

        return char;
      });

      for (const newcomer of outcome.newCharacters ?? []) {
        const exists = updatedCharacters.some(
          (c) => c.name.toLocaleLowerCase('pt-BR') === newcomer.name.toLocaleLowerCase('pt-BR'),
        );
        if (!exists) {
          updatedCharacters.push({
            characterId: `char-dyn-${randomUUID()}`,
            name: newcomer.name,
            role: newcomer.role,
            status: 'healthy',
            trustLevel: newcomer.trustLevel ?? 0,
            locationName:
              newcomer.locationName ??
              outcome.currentLocation ??
              current.worldState.currentLocation,
            homeRegion: newcomer.homeRegion ?? current.worldState.region,
            mood: newcomer.mood,
            knownFacts: newcomer.motivation ? [newcomer.motivation] : [],
          });
        }
      }

      const updatedFacts = outcome.newFact
        ? Array.from(new Set([...current.worldState.playerKnownFacts, outcome.newFact]))
        : current.worldState.playerKnownFacts;

      const existingAgenda = current.worldState.upcomingAgenda ?? [];
      const updatedAgenda = outcome.agendaItems?.length
        ? Array.from(new Set([...existingAgenda, ...outcome.agendaItems])).slice(-6)
        : existingAgenda;

      const updatedStats = current.stats?.map((stat) => {
        const change = outcome.statChanges?.find((s) => {
          const target = s.statName.toLocaleLowerCase('pt-BR');
          const currentName = stat.name.toLocaleLowerCase('pt-BR');
          return (
            currentName === target || currentName.includes(target) || target.includes(currentName)
          );
        });
        if (!change) return stat;
        return {
          ...stat,
          value: Math.max(stat.minValue, Math.min(stat.maxValue, stat.value + change.delta)),
        };
      });

      const sessionWithAction: IGameSession = {
        ...current,
        userId,
        turnCount: nextTurnNumber,
        updatedAt: now,
        worldState: {
          ...current.worldState,
          currentLocation: outcome.currentLocation ?? current.worldState.currentLocation,
          upcomingAgenda: updatedAgenda.length > 0 ? updatedAgenda : undefined,
          playerKnownFacts: updatedFacts,
        },
        characters: updatedCharacters,
        stats: updatedStats,
        suggestedActions: outcome.suggestedActions,
        turns: [...current.turns, playerTurn, narratorTurn],
      };

      const simulated = this.worldSimulator.advanceWorld(
        sessionWithAction,
        story,
        outcome.dayAdvance,
        {
          previousCharacters: current.characters,
          outcome,
        },
      );

      await this.store.runInTransaction(async () => {
        await this.store.saveSessionSnapshot(current);
        await this.store.saveSession(simulated);
        await this.store.recordIdempotencyKey(sessionId, payload.idempotencyKey, narratorTurn.id);

        for (const eventType of outcome.emittedEvents) {
          await this.store.appendSessionEvent({
            id: `evt-${randomUUID()}`,
            sessionId,
            turnNumber: nextTurnNumber,
            eventType,
            payloadJson: JSON.stringify({
              intent: outcome.intent,
              resolution: outcome.resolution,
            }),
            createdAt: now,
          });
        }
      });

      return { session: simulated, newTurn: narratorTurn };
    });
  }
}

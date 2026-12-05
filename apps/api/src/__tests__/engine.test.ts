import { BadRequestException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { GeminiService } from '../ai/gemini.service.js';
import { AuthService } from '../auth/auth.service.js';
import { LocalStoreService } from '../database/local-store.service.js';
import { ActionResolverService } from '../engine/action-resolver.service.js';
import { ContextBuilderService } from '../engine/context-builder.service.js';
import { RuleValidatorService } from '../engine/rule-validator.service.js';
import { StoryBuilderService } from '../engine/story-builder.service.js';
import { WorldSimulatorService } from '../engine/world-simulator.service.js';
import { ProfileController } from '../profile/profile.controller.js';
import { SessionsService } from '../sessions/sessions.service.js';
import { StoriesService } from '../stories/stories.service.js';

function createTestServices() {
  const store = new LocalStoreService(':memory:', true);
  const gemini = new GeminiService();
  const storyBuilder = new StoryBuilderService(gemini);
  const storiesService = new StoriesService(store, storyBuilder);
  const sessionsService = new SessionsService(
    store,
    new ContextBuilderService(),
    new ActionResolverService(gemini),
    new RuleValidatorService(),
    new WorldSimulatorService(),
  );

  return { store, storiesService, sessionsService };
}

describe('Narrative Engine & API Services', () => {
  it('seeds stories and demo session in SQLite memory', async () => {
    const { storiesService, sessionsService } = createTestServices();
    expect((await storiesService.listStories()).length).toBeGreaterThanOrEqual(1);
    expect((await sessionsService.getSession('session-demo-trono')).turnCount).toBe(7);
  });

  it('guarantees idempotency on duplicate action requests', async () => {
    const { sessionsService } = createTestServices();

    const first = await sessionsService.sendAction('session-demo-trono', {
      actionText: 'Quero solicitar uma audiência com o rei.',
      idempotencyKey: 'key-123',
    });

    const second = await sessionsService.sendAction('session-demo-trono', {
      actionText: 'Quero solicitar uma audiência com o rei.',
      idempotencyKey: 'key-123',
    });

    expect(first.session.turnCount).toBe(8);
    expect(first.newTurn.text.trim().endsWith('?')).toBe(true);
    expect(second.session.turnCount).toBe(8);
    expect((await sessionsService.listSessionEvents('session-demo-trono')).length).toBe(2);
  });

  it('activates regional world events without leaking knowledge to distant players', async () => {
    const { sessionsService } = createTestServices();

    // Avança dias com ações de viagem (+2 dias por ação) até passar do Dia 76
    await sessionsService.sendAction('session-demo-trono', {
      actionText: 'Quero partir de viagem.',
      idempotencyKey: 'trip-1',
    });
    const afterTrip2 = await sessionsService.sendAction('session-demo-trono', {
      actionText: 'Quero viajar mais um trecho pela estrada.',
      idempotencyKey: 'trip-2',
    });

    expect(afterTrip2.session.worldState.worldDay).toBe(76);
    expect(
      afterTrip2.session.worldState.activeCrises.some((c) => c.includes('Sono Pálido')),
    ).toBe(true);
    // Protagonista está em Valen e o evento em Arthen é discoveryMode=contextual: não vaza!
    expect(
      afterTrip2.session.worldState.playerKnownFacts.some((f) => f.includes('Notícia recebida')),
    ).toBe(false);
  });

  it('builds a blueprint from free text and publishes story version', async () => {
    const { storiesService } = createTestServices();
    const blueprint = await storiesService.generateBlueprint(
      'Uma estação espacial sofre uma falha de oxigênio em órbita.',
    );

    expect(blueprint.genre).toBe('Ficção científica');

    const draft = await storiesService.createDraft({
      title: 'Órbita Zero',
      subtitle: 'Sobrevivência no vácuo',
      premisePrompt: 'Uma estação espacial sofre uma falha de oxigênio em órbita.',
      tags: ['Sci-Fi'],
      blueprint,
    });

    const published = await storiesService.publishStory(draft.id);
    expect(published.status).toBe('published');
    expect(published.version).toBe(1);
  });

  it('generates an interactive opening scene with closing question on turn 1', async () => {
    const { storiesService, sessionsService } = createTestServices();
    const stories = await storiesService.listStories();
    const session = await sessionsService.createSession(stories[0].id, 'Conde de Valen');
    const openingTurn = session.turns[1];
    expect(openingTurn.speaker).toBe('narrator');
    expect(openingTurn.text.trim().endsWith('?')).toBe(true);
  });

  it('deletes a story and removes its sessions', async () => {
    const { storiesService, sessionsService } = createTestServices();
    const storyId = (await storiesService.listStories())[0].id;
    const result = await storiesService.deleteStory(storyId);
    expect(result.deleted).toBe(true);
    expect((await storiesService.listStories()).some((s) => s.id === storyId)).toBe(false);
    expect((await sessionsService.listSessions()).some((s) => s.storyId === storyId)).toBe(false);
  });

  it('resets an existing session back to turn 1', async () => {
    const { sessionsService } = createTestServices();
    await sessionsService.sendAction('session-demo-trono', {
      actionText: 'Quero conversar com Elena.',
      idempotencyKey: 'reset-pre-1',
    });

    const reset = await sessionsService.resetSession('session-demo-trono');
    expect(reset.id).not.toBe('session-demo-trono');
    expect(reset.turnCount).toBe(1);
    expect(reset.worldState.worldDay).toBe(1);
    expect((await sessionsService.listSessions()).some((s) => s.id === 'session-demo-trono')).toBe(
      false,
    );
  });

  it('persists coverImage, stats, keywordBook and commands and injects matching lore', async () => {
    const { storiesService, sessionsService } = createTestServices();
    const draft = await storiesService.createDraft({
      title: 'Campus Seul',
      subtitle: 'Drama universitário',
      coverImage: 'data:image/png;base64,abc',
      premisePrompt: 'Universidade em Seul.',
      tags: ['Drama'],
      blueprint: {
        genre: 'Drama',
        tone: 'Realista',
        openingHook: 'Fila do refeitório.',
        globalCrisis: 'Corte de verbas.',
        politicalPlot: 'Disputa estudantil.',
        rules: [],
        characters: [
          {
            id: 'c1',
            name: 'Seo Ji-yeon',
            role: 'Caloura',
            motivation: 'Reservada',
            initialLocationId: 'loc-caf',
            isAlive: true,
          },
        ],
        locations: [
          {
            id: 'loc-caf',
            name: 'Refeitório 2º Andar',
            region: 'Seul',
            description: 'Máquina de tíquetes.',
          },
        ],
        acts: [{ number: 1, roman: 'I', title: 'Início', summary: 'Primeiro encontro' }],
        events: [],
        stats: [
          {
            id: 'st-1',
            name: 'Reputação',
            initialValue: 40,
            minValue: 0,
            maxValue: 100,
            description: 'Prestígio no campus.',
          },
        ],
        keywordBook: [
          {
            id: 'kw-1',
            title: 'CampusTalk',
            keywords: ['campustalk', 'boato'],
            content: 'Aplicativo anônimo popular entre alunos de Hanbit.',
          },
        ],
        commands: [
          {
            id: 'cmd-1',
            command: '/relacoes',
            description: 'Resume vínculos atuais',
            prompt: 'Descreva como cada personagem vê o protagonista agora.',
          },
        ],
      },
    });

    const published = await storiesService.publishStory(draft.id);
    expect(published.coverImage).toBe('data:image/png;base64,abc');

    const session = await sessionsService.createSession(published.id);
    expect(session.characters[0]?.locationName).toBe('Refeitório 2º Andar');
    expect(session.stats?.[0]).toMatchObject({ name: 'Reputação', value: 40 });
    expect(session.commands?.[0]?.command).toBe('/relacoes');

    const context = new ContextBuilderService().buildTurnContext(
      session,
      published,
      'balanced',
      'Min-su',
      'Abro o CampusTalk para checar boatos',
      2400,
    );
    expect(context).toContain('Livro-Chave ativado nesta cena');
    expect(context).toContain('Aplicativo anônimo popular');
    expect(context).toContain('Reputação: 40');
    expect(context).toContain('2400 tokens');
    expect(context).toContain('7200 caracteres');
  });

  it('expands short AI narration via plain-text continuations when user picks 5x (4000 tokens)', async () => {
    const gemini = new GeminiService();
    vi.spyOn(gemini, 'hasApiKey').mockReturnValue(true);

    const shortFirstBeat = 'Cena inicial intensa no refeitório. '.repeat(90); // ~3.240 chars
    const extraBeat = 'As reações ao redor se espalham rapidamente entre as mesas. '.repeat(60); // ~3.480 chars

    vi.spyOn(gemini, 'generateStructuredJson').mockResolvedValue({
      intent: 'confronto',
      resolution: 'partial',
      narration: shortFirstBeat,
      emittedEvents: ['TENSION_RISES'],
      suggestedActions: ['Observar', 'Responder', 'Recuar'],
      dayAdvance: 0,
    });
    const textSpy = vi.spyOn(gemini, 'generateText').mockResolvedValue(`${extraBeat}?`);

    const resolver = new ActionResolverService(gemini);
    const { sessionsService } = createTestServices();
    const session = await sessionsService.getSession('session-demo-trono');

    const result1x = await resolver.resolveAction('Falo baixo.', 'ctx', session, 'balanced', 800);
    expect(textSpy).not.toHaveBeenCalled();
    expect(result1x.narration.length).toBeGreaterThanOrEqual(2000);

    const result5x = await resolver.resolveAction('Falo alto.', 'ctx', session, 'detailed', 4000);
    expect(textSpy).toHaveBeenCalledTimes(2);
    expect(result5x.narration.length).toBeGreaterThanOrEqual(9660);
    expect(result5x.narration.trim().endsWith('?')).toBe(true);
  });

  it('propagates a cross-region king assassination to his home state and crowns a new ruler', async () => {
    const { store, storiesService, sessionsService } = createTestServices();
    const story = await storiesService.createDraft({
      title: 'Coroas Divididas',
      subtitle: 'Reinos vizinhos em tensão',
      premisePrompt: 'O Rei Aldric de Valen viaja em missão diplomática para o estado de Arthen.',
      tags: ['Fantasia', 'Política'],
      blueprint: {
        genre: 'Fantasia medieval',
        tone: 'Político',
        openingHook: 'Banquete diplomático em Arthen com presença do Rei Aldric.',
        globalCrisis: 'Tensão na fronteira.',
        politicalPlot: 'Disputa pela sucessão.',
        rules: [
          {
            id: 'r1',
            label: 'Mortes permanentes',
            description: 'Personagens mortos não retornam.',
          },
        ],
        locations: [
          {
            id: 'loc-arthen',
            name: 'Palácio de Arthen',
            region: 'Arthen',
            description: 'Sede diplomática estrangeira.',
          },
          {
            id: 'loc-valen',
            name: 'Cidadela de Valen',
            region: 'Valen',
            description: 'Capital do reino de Valen.',
          },
        ],
        characters: [
          {
            id: 'char-rei',
            name: 'Rei Aldric III',
            role: 'Rei de Valen',
            motivation: 'Firmar aliança comercial.',
            initialLocationId: 'loc-valen',
            isAlive: true,
          },
          {
            id: 'char-conselheiro',
            name: 'Conselheiro Marek',
            role: 'Conselheiro Real',
            motivation: 'Manter a estabilidade de Valen.',
            initialLocationId: 'loc-valen',
            isAlive: true,
          },
        ],
        acts: [{ number: 1, roman: 'I', title: 'Banquete', summary: 'Encontro diplomático.' }],
        events: [],
      },
    });

    const session = await sessionsService.createSession(story.id);
    // Jogador está em Arthen, enquanto Rei Aldric é o governante de Valen
    expect(session.worldState.region).toBe('Arthen');
    const valenBefore = session.worldState.regions?.find((r) => r.name === 'Valen');
    expect(valenBefore?.rulerName).toBe('Rei Aldric III');
    expect(valenBefore?.rulerStatus).toBe('stable');

    // Turno 2 (Dia 2 em Arthen): jogador mata o Rei Aldric fora de Valen
    const afterKill = await sessionsService.sendAction(session.id, {
      actionText: 'Decido matar o Rei Aldric no salão diplomático.',
      idempotencyKey: 'kill-king-1',
    });

    const deadKing = afterKill.session.characters.find((c) => c.characterId === 'char-rei');
    expect(deadKing?.status).toBe('dead');

    // A notícia ainda está em trânsito para Valen (chega em +2 dias = Dia 4)
    const deathRipple = afterKill.session.worldState.worldRipples?.find((r) =>
      r.title.includes('Rei Aldric III'),
    );
    expect(deathRipple).toBeDefined();
    expect(deathRipple?.status).toBe('in_transit');
    expect(deathRipple?.arrivalDay).toBe(4);
    expect(
      afterKill.session.worldState.regions?.find((r) => r.name === 'Valen')?.rulerStatus,
    ).toBe('stable');

    // Turno 3 (Dia 4): viagem (+2 dias) faz a notícia chegar a Valen -> trono vago + sucessão agendada
    const afterNewsArrives = await sessionsService.sendAction(session.id, {
      actionText: 'Vou partir pela estrada rumo ao norte.',
      idempotencyKey: 'travel-days-1',
    });

    const valenVacant = afterNewsArrives.session.worldState.regions?.find(
      (r) => r.name === 'Valen',
    );
    expect(valenVacant?.rulerStatus).toBe('vacant');
    expect(valenVacant?.stability).toBeLessThan(75);
    const marekAfterNews = afterNewsArrives.session.characters.find(
      (c) => c.characterId === 'char-conselheiro',
    );
    expect(marekAfterNews?.knownFacts.some((f) => f.includes('Rei Aldric III'))).toBe(true);

    // Turno 4 (Dia 6): mais +2 dias -> sucessão se consolida e novo governante assume em Valen!
    const afterSuccession = await sessionsService.sendAction(session.id, {
      actionText: 'Continuo a viajar pela fronteira distante.',
      idempotencyKey: 'travel-days-2',
    });

    const valenNewRuler = afterSuccession.session.worldState.regions?.find(
      (r) => r.name === 'Valen',
    );
    expect(valenNewRuler?.rulerStatus).toBe('new_ruler');
    expect(valenNewRuler?.rulerName).toBe('Conselheiro Marek');
    expect(
      afterSuccession.session.characters.find((c) => c.characterId === 'char-conselheiro')?.role,
    ).toContain('Governante Regente de Valen');

    // RuleValidator bloqueia qualquer tentativa de alterar/ressuscitar o rei já morto
    const validated = new RuleValidatorService().validateOutcome(
      {
        intent: 'dialogo',
        resolution: 'success',
        narration: 'Teste',
        emittedEvents: [],
        suggestedActions: ['Seguir'],
        dayAdvance: 0,
        characterUpdates: [
          { characterName: 'Rei Aldric III', trustDelta: 20, status: 'healthy', mood: 'Alegre' },
        ],
      },
      afterSuccession.session,
      await store.getStory(story.id),
    );
    expect(validated.characterUpdates).toBeUndefined();
  });

  it('serializes concurrent actions with per-session lock, supports undo and validates profile', async () => {
    const { store, sessionsService } = createTestServices();

    const [a, b] = await Promise.all([
      sessionsService.sendAction('session-demo-trono', {
        actionText: 'Observo os guardas no corredor.',
        idempotencyKey: 'concurrent-1',
      }),
      sessionsService.sendAction('session-demo-trono', {
        actionText: 'Converso com Elena em voz baixa.',
        idempotencyKey: 'concurrent-2',
      }),
    ]);

    expect(a.session.turnCount).toBe(8);
    expect(b.session.turnCount).toBe(9);

    const undone = await sessionsService.undoLastTurn('session-demo-trono');
    expect(undone.turnCount).toBe(8);

    const deleted = await sessionsService.deleteSession('session-demo-trono');
    expect(deleted.deleted).toBe(true);

    const profileController = new ProfileController(store);
    await expect(profileController.updateProfile({ displayName: '' })).rejects.toThrow(
      BadRequestException,
    );

    const updated = await profileController.updateProfile({
      id: 'tentativa-de-trocar-id',
      displayName: 'Daniel Atualizado',
      handle: '@daniel',
      bio: 'Bio',
      favoriteGenre: 'Fantasia',
      characters: [],
      preferences: {
        narrativeDensity: 'balanced',
        responseTokens: 1200,
        showSuggestedActions: true,
        showEngineEvents: false,
        showNpcThoughts: true,
      },
    });
    expect(updated.id).toBe('user-local-1');
    expect(updated.displayName).toBe('Daniel Atualizado');
  });

  it('supports DB-backed users, admin account, self-registration, shared published stories and personal-only Gemini tokens', async () => {
    const { store, storiesService, sessionsService } = createTestServices();
    const authService = new AuthService(store);

    // Admin bootstrap login em SQLite local
    const login1 = await authService.login('danielholanda55@gmail.com', '123456');
    expect(login1.user.id).toBe('user-local-1');
    expect(login1.user.role).toBe('admin');
    expect(login1.user.hasGeminiApiKey).toBe(false);

    // Novo usuário criado no banco via cadastro (ocupa a 2ª vaga do limite padrão = 2)
    const reg2 = await authService.register({
      login: 'jogador2@exemplo.com',
      password: 'senha-forte-2',
      displayName: 'Jogador 2',
    });
    expect(reg2.waitlisted).toBe(false);
    if (reg2.waitlisted) throw new Error('Esperava cadastro liberado');
    const login2 = reg2;
    expect(login2.user.role).toBe('user');
    expect((await authService.verifyToken(login2.token)).id).toBe(login2.user.id);
    await expect(authService.login('danielholanda55@gmail.com', 'senha-errada')).rejects.toThrow(
      UnauthorizedException,
    );

    // 3º usuário ao tentar se cadastrar entra automaticamente na fila de espera
    const reg3Wait = await authService.register({
      login: 'jogador3@exemplo.com',
      password: 'senha-forte-3',
      displayName: 'Jogador 3',
    });
    expect(reg3Wait.waitlisted).toBe(true);
    if (!reg3Wait.waitlisted) throw new Error('Esperava fila de espera');
    expect(reg3Wait.position).toBe(1);
    expect(await authService.listWaitlistForAdmin(login1.user)).toHaveLength(1);

    // Admin aumenta o limite para 3 e o 3º usuário consegue concluir o cadastro saindo da fila
    const updatedSettings = await authService.updateAdminSettings(login1.user, 3);
    expect(updatedSettings.maxUsers).toBe(3);
    const reg3Ok = await authService.register({
      login: 'jogador3@exemplo.com',
      password: 'senha-forte-3',
      displayName: 'Jogador 3',
    });
    expect(reg3Ok.waitlisted).toBe(false);
    expect(await authService.listWaitlistForAdmin(login1.user)).toHaveLength(0);
    if (!reg3Ok.waitlisted) {
      await authService.deleteUserAsAdmin(login1.user, reg3Ok.user.id);
    }
    await authService.updateAdminSettings(login1.user, 2);

    // Admin lista e gerencia usuários; usuário comum não tem acesso
    const usersAsAdmin = await authService.listUsersForAdmin(login1.user);
    expect(usersAsAdmin).toHaveLength(2);
    await expect(authService.listUsersForAdmin(login2.user)).rejects.toThrow(ForbiddenException);

    // GeminiService NUNCA usa chave pública de servidor (process.env.GEMINI_API_KEY)
    const prevEnvKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'AIzaPublicShouldBeIgnored';
    try {
      const gemini = new GeminiService();
      expect(gemini.isConfigured).toBe(false);
      expect(gemini.hasApiKey()).toBe(false);
      expect(gemini.hasApiKey('AIzaPersonalUserKey')).toBe(true);
    } finally {
      if (prevEnvKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevEnvKey;
    }

    // User 1 cria e publica uma história
    const draft = await storiesService.createDraft(
      {
        title: 'História Compartilhada',
        subtitle: 'Visível aos usuários cadastrados',
        premisePrompt: 'Um reino dividido.',
        tags: ['Fantasia'],
        blueprint: {
          genre: 'Fantasia',
          tone: 'Sério',
          openingHook: 'Encontro no portão.',
          globalCrisis: 'Guerra fria.',
          politicalPlot: 'Traição.',
          rules: [],
          characters: [],
          locations: [{ id: 'l1', name: 'Portão', region: 'Centro', description: 'Entrada.' }],
          acts: [{ number: 1, roman: 'I', title: 'Início', summary: 'Começo.' }],
          events: [],
        },
      },
      login1.user,
    );

    // Enquanto rascunho, User 2 não vê nem no catálogo nem no Estúdio
    expect((await storiesService.listStories(login2.user.id)).some((s) => s.id === draft.id)).toBe(
      false,
    );

    // Após publicada, User 2 vê no catálogo, mas NÃO no seu Estúdio (mineOnly=true) e NÃO pode editar/excluir
    await storiesService.publishStory(draft.id, login1.user.id);
    expect((await storiesService.listStories(login2.user.id)).some((s) => s.id === draft.id)).toBe(
      true,
    );
    expect(
      (await storiesService.listStories(login2.user.id, true)).some((s) => s.id === draft.id),
    ).toBe(false);
    await expect(
      storiesService.updateDraft(draft.id, { title: 'Hack' }, login2.user.id),
    ).rejects.toThrow(ForbiddenException);
    await expect(storiesService.deleteStory(draft.id, login2.user.id)).rejects.toThrow(
      ForbiddenException,
    );

    // Cada usuário joga a mesma história com progresso totalmente individual
    const sessionUser1 = await sessionsService.createSession({ storyId: draft.id }, login1.user);
    const sessionUser2 = await sessionsService.createSession({ storyId: draft.id }, login2.user);

    await sessionsService.sendAction(
      sessionUser1.id,
      { actionText: 'Avanço pelo portão.', idempotencyKey: 'u1-turn-1' },
      undefined,
      login1.user.id,
    );

    expect((await sessionsService.getSession(sessionUser1.id, login1.user.id)).turnCount).toBe(2);
    expect((await sessionsService.getSession(sessionUser2.id, login2.user.id)).turnCount).toBe(1);
    expect(
      (await sessionsService.listSessions(login2.user.id)).every(
        (s) => s.userId === login2.user.id,
      ),
    ).toBe(true);
    await expect(sessionsService.getSession(sessionUser1.id, login2.user.id)).rejects.toThrow(
      ForbiddenException,
    );

    // Token Gemini pessoal isolado por usuário (nunca exposto em texto puro no GET/PUT profile)
    const profileController = new ProfileController(store);
    const savedProfile2 = await profileController.updateProfile(
      {
        displayName: 'Jogador Dois',
        handle: '@j2',
        bio: '',
        favoriteGenre: 'Fantasia',
        characters: [],
        preferences: {
          narrativeDensity: 'balanced',
          responseTokens: 800,
          showSuggestedActions: true,
          showEngineEvents: false,
        },
        geminiApiKey: 'AIzaSyFakePersonalTokenUser2',
      },
      login2.user,
    );
    expect(savedProfile2.hasGeminiApiKey).toBe(true);
    expect(savedProfile2.geminiApiKeyMasked).toBe('AIza••••ser2');
    expect(savedProfile2.geminiApiKey).toBeUndefined();
    expect(await store.getUserGeminiApiKey(login2.user.id)).toBe('AIzaSyFakePersonalTokenUser2');
    expect(await store.getUserGeminiApiKey(login1.user.id)).toBeUndefined();

    // Admin pode remover conta de outro usuário
    const deletedUser = await authService.deleteUserAsAdmin(login1.user, login2.user.id);
    expect(deletedUser.deleted).toBe(true);
    expect((await authService.listUsersForAdmin(login1.user))).toHaveLength(1);
  });
});

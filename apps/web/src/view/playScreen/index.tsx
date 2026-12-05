import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ResponseTokenTier } from '@storyforge/shared';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { CardGlobal } from '@/components/cardGlobal';
import { GeminiSparkleGlobal } from '@/components/geminiSparkleGlobal';
import { IconGlobal } from '@/components/iconGlobal';
import { ModalGlobal } from '@/components/modalGlobal';
import { TagGlobal } from '@/components/tagGlobal';
import { RESPONSE_TOKEN_OPTIONS } from '@/constants/responseTokens';
import { useGameSession } from '@/hooks/useGameSession';
import { useProfile } from '@/hooks/useProfile';
import { buildPath } from '@/utils/buildPath';
import { parseNarrativeText, type INarrativeSegment } from '@/utils/parseNarrativeText';
import { WorldDrawerPanel } from './WorldDrawerPanel';
import {
  ActionTextarea,
  CenteredStateBox,
  ChatFeed,
  ChoiceArrowCircle,
  ChoiceEditBtn,
  ChoiceRow,
  ChoiceSendBtn,
  CommandItemBtn,
  CommandList,
  ComposerDock,
  ComposerForm,
  ComposerInner,
  ComposerToolbar,
  DialogueParagraph,
  DialoguePipe,
  EndingBanner,
  EpisodeDivider,
  ErrorAlert,
  EventTags,
  FeedWrapper,
  HeaderAccent,
  HeaderActions,
  HeaderBackBtn,
  HeaderLeft,
  HeaderMeta,
  HeaderSubline,
  HeaderTitle,
  IconCloseBtn,
  MainColumn,
  NarrationParagraph,
  NarrativeInner,
  NarratorArticle,
  PhysicalAction,
  PlayerAvatarBadge,
  PlayerBubble,
  PlayerNameLabel,
  PlayerRow,
  PlayerText,
  PopoverCard,
  PopoverHeader,
  PrologueBody,
  PrologueCard,
  PrologueHeader,
  PrologueSubBlock,
  PrologueTagList,
  PrologueTitle,
  PrologueToggle,
  ResetConfirmText,
  ResetModalActions,
  RpGuideGrid,
  RpGuideItem,
  ScrollDownBtn,
  SendPrimaryBtn,
  ShimmerBar,
  SkeletonLine,
  SliderHeaderRow,
  SliderStopBtn,
  SliderStops,
  SpeakerStrong,
  SpokenQuote,
  StageHeader,
  StageViewport,
  StoryThumbBadge,
  StreamingBlock,
  SuggestionsBlock,
  SuggestionsToggleRow,
  SystemNotice,
  TextLinkBtn,
  ThinkingRow,
  TokenSelect,
  ToolChipBtn,
  ToolbarGroup,
  TopActionBtn,
  TurnActionBtn,
  TurnActionRow,
} from './style';

const THINKING_STEPS = [
  'Analisando sua ação e consequências...',
  'Consultando personagens e memória do mundo...',
  'Gerando novos passos da narrativa...',
];

const TOKEN_STOPS: ResponseTokenTier[] = [800, 1200, 2400, 4000];

function renderSegments(segments: INarrativeSegment[], keyPrefix: string) {
  return segments.map((seg, sIdx) => {
    if (seg.type === 'action') {
      return <PhysicalAction key={`${keyPrefix}-${sIdx}`}>{seg.value}</PhysicalAction>;
    }
    if (seg.type === 'speech') {
      return <SpokenQuote key={`${keyPrefix}-${sIdx}`}>“{seg.value}”</SpokenQuote>;
    }
    return <span key={`${keyPrefix}-${sIdx}`}>{seg.value}</span>;
  });
}

export function PlayScreen() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const {
    session,
    loading,
    sending,
    undoing,
    resetting,
    error,
    clearError,
    pendingActionText,
    streamPhase,
    partialNarration,
    sendAction,
    undoLastTurn,
    regenerateLastTurn,
    resetSession,
  } = useGameSession(sessionId);
  const { profile, updateProfile } = useProfile();

  const [actionText, setActionText] = useState('');
  const [overrideTokens, setOverrideTokens] = useState<ResponseTokenTier | null>(null);
  const [worldOpen, setWorldOpen] = useState(false);
  const [showAiSettings, setShowAiSettings] = useState(false);
  const [ideasOpen, setIdeasOpen] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
    return !window.matchMedia('(max-width: 560px)').matches;
  });
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [showRpGuide, setShowRpGuide] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const selectedTokens: ResponseTokenTier =
    overrideTokens ?? profile?.preferences.responseTokens ?? 800;
  const showSuggestions = profile?.preferences.showSuggestedActions ?? true;
  const showEngineEvents = profile?.preferences.showEngineEvents ?? false;
  const showNpcThoughts = Boolean(profile?.preferences.showNpcThoughts);
  const storyCommands = session?.commands ?? [];
  const showCommandsDrawer =
    storyCommands.length > 0 && (commandsOpen || actionText.trimStart().startsWith('/'));

  const knownSpeakers = useMemo(
    () => (session?.characters ?? []).map((c) => c.name),
    [session?.characters],
  );

  useEffect(() => {
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'F2') {
        event.preventDefault();
        setWorldOpen((prev) => !prev);
      } else if (event.key === 'F1') {
        event.preventDefault();
        setShowRpGuide((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [session?.turns.length, sending, pendingActionText, partialNarration]);

  useEffect(() => {
    if (!sending) return undefined;
    const timer = window.setInterval(() => {
      setThinkingStep((prev) => (prev + 1) % THINKING_STEPS.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [sending]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    if (!actionText) {
      el.style.height = '';
      return;
    }
    el.style.height = 'auto';
    const isMobile =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 560px)').matches;
    const maxHeight = isMobile ? 140 : 240;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [actionText]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const handleViewportResize = () => {
      const keyboardOpen = vv.height < window.innerHeight - 90;
      setViewportHeight(keyboardOpen ? Math.round(vv.height) : null);
      if (keyboardOpen) {
        window.requestAnimationFrame(() => {
          feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        });
      }
    };
    vv.addEventListener('resize', handleViewportResize);
    return () => vv.removeEventListener('resize', handleViewportResize);
  }, []);

  const handleFeedScroll = () => {
    const el = feedRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distance > 110);
  };

  const insertWrappedToken = (wrapper: '*' | "'") => {
    const el = inputRef.current;
    if (!el) {
      setActionText((prev) => `${prev}${wrapper}${wrapper}`);
      return;
    }
    const start = el.selectionStart ?? actionText.length;
    const end = el.selectionEnd ?? actionText.length;
    const selected = actionText.slice(start, end);
    const prefix = start > 0 && actionText[start - 1] !== ' ' ? ' ' : '';
    const inserted = `${prefix}${wrapper}${selected}${wrapper}`;
    const next = actionText.slice(0, start) + inserted + actionText.slice(end);
    setActionText(next);

    const cursorPos = selected ? start + inserted.length : start + prefix.length + 1;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const submitAction = async (directText?: string) => {
    const text = directText ?? actionText;
    if (!text.trim() || sending) return;
    if (!directText) {
      setActionText('');
    }
    setCommandsOpen(false);
    setShowAiSettings(false);
    setThinkingStep(0);
    const result = await sendAction(text, selectedTokens);
    if (!result && !directText) {
      setActionText(text);
    }
  };

  const handleChangeResponseTokens = (nextTokens: ResponseTokenTier) => {
    setOverrideTokens(nextTokens);
    if (profile) {
      void updateProfile({
        ...profile,
        preferences: {
          ...profile.preferences,
          responseTokens: nextTokens,
          narrativeDensity: nextTokens >= 1200 ? 'detailed' : 'balanced',
        },
      });
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitAction();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void submitAction();
    }
  };

  if (loading) {
    return (
      <StageViewport>
        <MainColumn>
          <StageHeader>
            <HeaderLeft>
              <HeaderBackBtn type="button" onClick={() => navigate(buildPath('home'))}>
                ← Voltar
              </HeaderBackBtn>
              <HeaderTitle>Carregando...</HeaderTitle>
            </HeaderLeft>
          </StageHeader>
          <CenteredStateBox>
            <CardGlobal>
              <ThinkingRow>
                <GeminiSparkleGlobal size={18} animate />
                <span>Preparando cena...</span>
              </ThinkingRow>
            </CardGlobal>
          </CenteredStateBox>
        </MainColumn>
      </StageViewport>
    );
  }

  if (!session) {
    return (
      <StageViewport>
        <MainColumn>
          <StageHeader>
            <HeaderLeft>
              <HeaderBackBtn type="button" onClick={() => navigate(buildPath('home'))}>
                ← Voltar
              </HeaderBackBtn>
              <HeaderTitle>Sessão não encontrada</HeaderTitle>
            </HeaderLeft>
          </StageHeader>
          <CenteredStateBox>
            <CardGlobal>
              <p>Essa partida ainda não existe ou foi limpa.</p>
              <ButtonGlobal
                label="Ir para Histórias"
                variant="primary"
                onClick={() => navigate(buildPath('home'))}
              />
            </CardGlobal>
          </CenteredStateBox>
        </MainColumn>
      </StageViewport>
    );
  }

  const handleReset = async () => {
    if (resetting || sending) return;
    const fresh = await resetSession();
    setConfirmReset(false);
    if (fresh) {
      setActionText('');
      setCommandsOpen(false);
      setSummaryExpanded(false);
      navigate(buildPath('play', { sessionId: fresh.id }), { replace: true });
    }
  };

  const personaLabel = session.protagonistName || session.protagonistRole || 'Você';
  const activeRipplesCount = (session.worldState.worldRipples ?? []).length;
  const lastPlayerTurn = [...session.turns].reverse().find((t) => t.speaker === 'player');
  const lastNarratorTurnId =
    session.turnCount > 1 && lastPlayerTurn
      ? [...session.turns].reverse().find((t) => t.speaker === 'narrator')?.id
      : undefined;

  const handleRegenerate = async () => {
    if (sending || resetting || undoing || !lastPlayerTurn) return;
    setCommandsOpen(false);
    setShowAiSettings(false);
    setThinkingStep(0);
    await regenerateLastTurn(selectedTokens);
  };

  const handleEditLastAction = async () => {
    if (sending || resetting || undoing || !lastPlayerTurn) return;
    const previousText = lastPlayerTurn.text;
    const restored = await undoLastTurn();
    if (restored) {
      setActionText(previousText);
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  };
  const tokenIndex = Math.max(0, TOKEN_STOPS.indexOf(selectedTokens));
  const tokenFillPct = `${(tokenIndex / 3) * 100}%`;
  const currentTokenMeta =
    RESPONSE_TOKEN_OPTIONS.find((opt) => opt.tokens === selectedTokens) ??
    RESPONSE_TOKEN_OPTIONS[0];

  const renderNarratorParagraphs = (text: string, keyPrefix: string) =>
    parseNarrativeText(text, knownSpeakers).map((paragraph, pIdx) =>
      paragraph.speaker ? (
        <DialogueParagraph key={`${keyPrefix}-p-${pIdx}`}>
          <SpeakerStrong>{paragraph.speaker}</SpeakerStrong>
          <DialoguePipe aria-hidden="true">|</DialoguePipe>
          <span>「{renderSegments(paragraph.segments, `${keyPrefix}-${pIdx}`)}」</span>
        </DialogueParagraph>
      ) : (
        <NarrationParagraph key={`${keyPrefix}-p-${pIdx}`}>
          {renderSegments(paragraph.segments, `${keyPrefix}-${pIdx}`)}
        </NarrationParagraph>
      ),
    );

  return (
    <StageViewport $viewportHeight={viewportHeight}>
      <MainColumn>
        <StageHeader>
          <HeaderLeft>
            <HeaderBackBtn type="button" onClick={() => navigate(buildPath('home'))}>
              ← Voltar
            </HeaderBackBtn>
            <StoryThumbBadge>
              <GeminiSparkleGlobal size={16} />
            </StoryThumbBadge>
            <HeaderMeta>
              <HeaderTitle>{session.storyTitle}</HeaderTitle>
              <HeaderSubline>
                <span>{session.worldState.currentLocation}</span>
                <span aria-hidden="true">·</span>
                <span>Dia {session.worldState.worldDay}</span>
                <span aria-hidden="true">·</span>
                <HeaderAccent>Turno {session.turnCount}</HeaderAccent>
              </HeaderSubline>
            </HeaderMeta>
          </HeaderLeft>

          <HeaderActions>
            <TopActionBtn
              type="button"
              $active={showAiSettings}
              onClick={() => setShowAiSettings((prev) => !prev)}
            >
              <IconGlobal name="sliders" size={14} />
              Ajustes
            </TopActionBtn>

            <TopActionBtn
              type="button"
              disabled={sending || resetting || undoing || session.turnCount <= 1}
              onClick={() => void undoLastTurn()}
            >
              <IconGlobal name="undo" size={14} />
              {undoing ? 'Desfazendo...' : 'Desfazer'}
            </TopActionBtn>

            <TopActionBtn
              type="button"
              disabled={sending || resetting || undoing}
              onClick={() => setConfirmReset(true)}
            >
              <IconGlobal name="rotateCcw" size={14} />
              Resetar
            </TopActionBtn>

            <TopActionBtn
              type="button"
              $active={worldOpen}
              onClick={() => setWorldOpen((prev) => !prev)}
            >
              <IconGlobal name={worldOpen ? 'panelRightClose' : 'panelRightOpen'} size={14} />
              {activeRipplesCount > 0 ? `Mundo vivo (${activeRipplesCount})` : 'Mundo vivo'}
            </TopActionBtn>
          </HeaderActions>
        </StageHeader>

        <FeedWrapper>
          <ChatFeed ref={feedRef} onScroll={handleFeedScroll} aria-live="polite">
            <NarrativeInner>
              {session.storySummary ? (
                <PrologueCard aria-label="Sumário da história">
                  <PrologueHeader>
                    <PrologueTitle>
                      <GeminiSparkleGlobal size={14} />
                      Prólogo ·{' '}
                      {[session.storySummary.genre, session.storySummary.tone]
                        .filter(Boolean)
                        .join(' · ') || 'O que está acontecendo agora'}
                    </PrologueTitle>
                    <PrologueToggle
                      type="button"
                      onClick={() => setSummaryExpanded((prev) => !prev)}
                    >
                      {summaryExpanded ? 'Recolher' : 'Ler introdução'}
                      <IconGlobal name={summaryExpanded ? 'chevronUp' : 'chevronDown'} size={14} />
                    </PrologueToggle>
                  </PrologueHeader>

                  {session.storySummary.subtitle || summaryExpanded ? (
                    <PrologueBody>
                      {session.storySummary.subtitle ? (
                        <p>{session.storySummary.subtitle}</p>
                      ) : null}

                      {summaryExpanded ? (
                        <>
                          {session.storySummary.premisePrompt ? (
                            <p>{session.storySummary.premisePrompt}</p>
                          ) : null}

                          {session.storySummary.openingHook ||
                          session.storySummary.globalCrisis ||
                          session.storySummary.politicalPlot ? (
                            <PrologueSubBlock>
                              {session.storySummary.openingHook ? (
                                <div>
                                  <strong>Gatilho inicial:</strong> {session.storySummary.openingHook}
                                </div>
                              ) : null}
                              {session.storySummary.globalCrisis ? (
                                <div>
                                  <strong>Crise no mundo:</strong> {session.storySummary.globalCrisis}
                                </div>
                              ) : null}
                              {session.storySummary.politicalPlot ? (
                                <div>
                                  <strong>Trama central:</strong> {session.storySummary.politicalPlot}
                                </div>
                              ) : null}
                            </PrologueSubBlock>
                          ) : null}

                          {session.storySummary.acts.length > 0 ? (
                            <PrologueSubBlock>
                              <strong>Etapas da história:</strong>
                              {session.storySummary.acts.map((a) => (
                                <div key={a.roman}>
                                  • <strong>Ato {a.roman} — {a.title}:</strong> {a.summary}
                                </div>
                              ))}
                            </PrologueSubBlock>
                          ) : null}

                          {session.storySummary.rules.length > 0 ? (
                            <PrologueTagList>
                              {session.storySummary.rules.map((rule) => {
                                const label = typeof rule === 'string' ? rule : rule.label;
                                const desc = typeof rule === 'string' ? undefined : rule.description;
                                return (
                                  <TagGlobal key={label}>
                                    {desc ? `${label}: ${desc}` : label}
                                  </TagGlobal>
                                );
                              })}
                            </PrologueTagList>
                          ) : null}
                        </>
                      ) : null}
                    </PrologueBody>
                  ) : null}
                </PrologueCard>
              ) : null}

              <EpisodeDivider>
                <span>
                  Ato {session.worldState.currentAct} · {session.worldState.currentLocation}
                </span>
              </EpisodeDivider>

              {session.turns.map((turn) => {
                if (turn.speaker === 'system') {
                  return (
                    <SystemNotice key={turn.id}>
                      <span>{turn.text}</span>
                    </SystemNotice>
                  );
                }

                if (turn.speaker === 'player') {
                  return (
                    <PlayerRow key={turn.id}>
                      <PlayerBubble>
                        <PlayerNameLabel>{personaLabel}</PlayerNameLabel>
                        <PlayerText>
                          {parseNarrativeText(turn.text, knownSpeakers).map((p, pIdx) => (
                            <div key={`${turn.id}-p-${pIdx}`}>
                              {renderSegments(p.segments, `${turn.id}-${pIdx}`)}
                            </div>
                          ))}
                        </PlayerText>
                      </PlayerBubble>
                      <PlayerAvatarBadge>
                        {(personaLabel.trim()[0] || 'V').toUpperCase()}
                      </PlayerAvatarBadge>
                    </PlayerRow>
                  );
                }

                return (
                  <NarratorArticle key={turn.id}>
                    {renderNarratorParagraphs(turn.text, turn.id)}

                    {showEngineEvents && turn.emittedEvents && turn.emittedEvents.length > 0 ? (
                      <EventTags>
                        {turn.intent ? <TagGlobal tone="purple">{turn.intent}</TagGlobal> : null}
                        {turn.emittedEvents.map((evt) => (
                          <TagGlobal key={evt}>{evt}</TagGlobal>
                        ))}
                      </EventTags>
                    ) : null}

                    {turn.id === lastNarratorTurnId && !sending ? (
                      <TurnActionRow>
                        <TurnActionBtn
                          type="button"
                          disabled={sending || resetting || undoing}
                          onClick={() => void handleRegenerate()}
                        >
                          <IconGlobal name="rotateCcw" size={12} />
                          Regenerar resposta
                        </TurnActionBtn>
                        <TurnActionBtn
                          type="button"
                          disabled={sending || resetting || undoing}
                          onClick={() => void handleEditLastAction()}
                        >
                          <IconGlobal name="pencil" size={12} />
                          Editar última ação
                        </TurnActionBtn>
                      </TurnActionRow>
                    ) : null}
                  </NarratorArticle>
                );
              })}

              {pendingActionText ? (
                <PlayerRow>
                  <PlayerBubble>
                    <PlayerNameLabel>{personaLabel}</PlayerNameLabel>
                    <PlayerText>
                      {parseNarrativeText(pendingActionText, knownSpeakers).map((p, pIdx) => (
                        <div key={`pending-${pIdx}`}>
                          {renderSegments(p.segments, `pending-${pIdx}`)}
                        </div>
                      ))}
                    </PlayerText>
                  </PlayerBubble>
                  <PlayerAvatarBadge>
                    {(personaLabel.trim()[0] || 'V').toUpperCase()}
                  </PlayerAvatarBadge>
                </PlayerRow>
              ) : null}

              {sending ? (
                <StreamingBlock>
                  <ShimmerBar />
                  {partialNarration ? (
                    <NarratorArticle>
                      {renderNarratorParagraphs(partialNarration, 'stream')}
                    </NarratorArticle>
                  ) : (
                    <>
                      <SkeletonLine $width="75%" />
                      <SkeletonLine $width="52%" />
                    </>
                  )}
                  <ThinkingRow role="status" aria-live="polite">
                    <GeminiSparkleGlobal size={16} animate />
                    <span>{streamPhase ?? THINKING_STEPS[thinkingStep]}</span>
                  </ThinkingRow>
                </StreamingBlock>
              ) : null}

              {error ? (
                <ErrorAlert role="alert">
                  <span>{error}</span>
                  <ButtonGlobal label="Fechar" onClick={clearError} />
                </ErrorAlert>
              ) : null}

              {session.status === 'completed' ? (
                <EndingBanner>✦ FIM — História concluída com base nas suas escolhas.</EndingBanner>
              ) : null}

              <div ref={feedEndRef} />
            </NarrativeInner>
          </ChatFeed>

          {showScrollDown ? (
            <ScrollDownBtn
              type="button"
              onClick={() => feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })}
            >
              <IconGlobal name="arrowDown" size={14} />
              Ir para o final
            </ScrollDownBtn>
          ) : null}
        </FeedWrapper>

        <ComposerDock>
          <ComposerInner>
            {showAiSettings ? (
              <PopoverCard>
                <PopoverHeader>
                  <div>
                    <GeminiSparkleGlobal size={16} />
                    Gemini · Tamanho da Resposta
                  </div>
                  <IconCloseBtn
                    type="button"
                    aria-label="Fechar ajustes"
                    onClick={() => setShowAiSettings(false)}
                  >
                    <IconGlobal name="x" size={15} />
                  </IconCloseBtn>
                </PopoverHeader>

                <div>
                  <SliderHeaderRow>
                    <strong>{currentTokenMeta.fullLabel}</strong>
                    <span>{currentTokenMeta.compactLabel}</span>
                  </SliderHeaderRow>
                </div>

                <input
                  type="range"
                  min={0}
                  max={3}
                  step={1}
                  value={tokenIndex}
                  aria-label="Ajustar tamanho da resposta"
                  style={{ '--slider-fill': tokenFillPct } as CSSProperties}
                  onChange={(e) => {
                    const stop = TOKEN_STOPS[Number(e.target.value)] ?? 800;
                    handleChangeResponseTokens(stop);
                  }}
                  className="ooc-slider"
                />

                <SliderStops>
                  {RESPONSE_TOKEN_OPTIONS.map((opt) => (
                    <SliderStopBtn
                      key={opt.tokens}
                      type="button"
                      $active={selectedTokens === opt.tokens}
                      onClick={() => handleChangeResponseTokens(opt.tokens)}
                    >
                      {opt.compactLabel}
                    </SliderStopBtn>
                  ))}
                </SliderStops>
              </PopoverCard>
            ) : null}

            {showSuggestions && session.suggestedActions.length > 0 ? (
              <SuggestionsBlock>
                <SuggestionsToggleRow>
                  <TextLinkBtn
                    type="button"
                    $expanded={ideasOpen}
                    aria-expanded={ideasOpen}
                    onClick={() => setIdeasOpen((prev) => !prev)}
                  >
                    {!ideasOpen ? <IconGlobal name="sparkles" size={12} /> : null}
                    {ideasOpen
                      ? 'Ocultar sugestões'
                      : `Sugestões (${session.suggestedActions.length})`}
                    <IconGlobal name={ideasOpen ? 'chevronDown' : 'chevronUp'} size={12} />
                  </TextLinkBtn>
                </SuggestionsToggleRow>

                {ideasOpen
                  ? session.suggestedActions.map((suggestion, idx) => (
                      <ChoiceRow key={`${suggestion}-${idx}`}>
                        <ChoiceEditBtn
                          type="button"
                          disabled={sending}
                          aria-label="Editar sugestão antes de enviar"
                          title="Editar sugestão na caixa de texto"
                          onClick={() => {
                            setActionText(suggestion);
                            inputRef.current?.focus();
                          }}
                        >
                          <IconGlobal name="pencil" size={14} />
                        </ChoiceEditBtn>

                        <ChoiceSendBtn
                          type="button"
                          disabled={sending}
                          onClick={() => void submitAction(suggestion)}
                        >
                          <span>
                            {renderSegments(
                              parseNarrativeText(suggestion, knownSpeakers)[0]?.segments ?? [
                                { type: 'text', value: suggestion },
                              ],
                              `idea-${idx}`,
                            )}
                          </span>
                          <ChoiceArrowCircle aria-hidden="true">
                            <IconGlobal name="arrowUp" size={14} />
                          </ChoiceArrowCircle>
                        </ChoiceSendBtn>
                      </ChoiceRow>
                    ))
                  : null}
              </SuggestionsBlock>
            ) : null}

            {showCommandsDrawer ? (
              <PopoverCard aria-label="Comandos da história">
                <PopoverHeader>
                  <div>Comandos Rápidos</div>
                  <IconCloseBtn type="button" onClick={() => setCommandsOpen(false)}>
                    <IconGlobal name="x" size={14} />
                  </IconCloseBtn>
                </PopoverHeader>
                <CommandList>
                  {storyCommands.map((cmd) => (
                    <CommandItemBtn
                      key={cmd.command}
                      type="button"
                      onClick={() => {
                        setActionText(cmd.command);
                        setCommandsOpen(false);
                        inputRef.current?.focus();
                      }}
                    >
                      <strong>{cmd.command}</strong>
                      {cmd.description ? <span>{cmd.description}</span> : null}
                    </CommandItemBtn>
                  ))}
                </CommandList>
              </PopoverCard>
            ) : null}

            {showRpGuide ? (
              <PopoverCard>
                <PopoverHeader>
                  <div>Símbolos de Interpretação (RP)</div>
                  <IconCloseBtn
                    type="button"
                    aria-label="Fechar guia RP"
                    onClick={() => setShowRpGuide(false)}
                  >
                    <IconGlobal name="x" size={14} />
                  </IconCloseBtn>
                </PopoverHeader>
                <RpGuideGrid>
                  <RpGuideItem>
                    <code>*ação*</code> — Gesto físico ou movimento
                  </RpGuideItem>
                  <RpGuideItem>
                    <code>&apos;fala&apos;</code> — Fala direta em voz alta
                  </RpGuideItem>
                  <RpGuideItem>
                    <code>Ctrl+Enter</code> — Envia a ação imediatamente
                  </RpGuideItem>
                  <RpGuideItem>
                    <code>Enter</code> — Quebra linha no texto · <code>F2</code> Painel OOC
                  </RpGuideItem>
                </RpGuideGrid>
              </PopoverCard>
            ) : null}

            <ComposerForm onSubmit={handleSubmit}>
              <ActionTextarea
                ref={inputRef}
                id="freeActionInput"
                aria-label="O que você faz?"
                rows={2}
                value={actionText}
                onChange={(e) => setActionText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={sending}
                placeholder="Fale direto ou use *ação* e 'fala' (Enter quebra linha · Ctrl+Enter envia)"
              />

              <ComposerToolbar>
                <ToolbarGroup>
                  <TokenSelect
                    aria-label="Tamanho da resposta"
                    title="Orçamento de tokens e média de caracteres por resposta"
                    value={selectedTokens}
                    onChange={(e) =>
                      handleChangeResponseTokens(Number(e.target.value) as ResponseTokenTier)
                    }
                  >
                    {RESPONSE_TOKEN_OPTIONS.map((opt) => (
                      <option key={opt.tokens} value={opt.tokens}>
                        {opt.compactLabel}
                      </option>
                    ))}
                  </TokenSelect>

                  {storyCommands.length > 0 ? (
                    <ToolChipBtn
                      type="button"
                      $active={showCommandsDrawer}
                      $accent="purple"
                      aria-label="Mostrar comandos da história"
                      title="Comandos rápidos (/)"
                      onClick={() => {
                        setCommandsOpen((prev) => !prev);
                      }}
                    >
                      <IconGlobal name="slash" size={12} />
                      Comandos
                    </ToolChipBtn>
                  ) : null}

                  <ToolChipBtn
                    type="button"
                    aria-label="Inserir ação física"
                    title="Inserir *ação física*"
                    onClick={() => insertWrappedToken('*')}
                  >
                    *ação*
                  </ToolChipBtn>

                  <ToolChipBtn
                    type="button"
                    $accent="cyan"
                    aria-label="Inserir fala"
                    title="Inserir 'fala'"
                    onClick={() => insertWrappedToken("'")}
                  >
                    &apos;fala&apos;
                  </ToolChipBtn>

                  <ToolChipBtn
                    type="button"
                    $active={showRpGuide}
                    aria-label="Ver guia de símbolos RP"
                    title="Guia rápido de escrita (F1)"
                    onClick={() => setShowRpGuide((prev) => !prev)}
                  >
                    <IconGlobal name="helpCircle" size={14} />
                  </ToolChipBtn>
                </ToolbarGroup>

                <SendPrimaryBtn
                  type="submit"
                  aria-label="Enviar ação"
                  disabled={sending || !actionText.trim()}
                >
                  <IconGlobal name="send" size={14} />
                  Enviar
                </SendPrimaryBtn>
              </ComposerToolbar>
            </ComposerForm>
          </ComposerInner>
        </ComposerDock>
      </MainColumn>

      <WorldDrawerPanel
        open={worldOpen}
        session={session}
        showNpcThoughts={showNpcThoughts}
        onClose={() => setWorldOpen(false)}
      />

      <ModalGlobal
        open={confirmReset}
        size="compact"
        title="Resetar história?"
        subtitle={`Reiniciar "${session.storyTitle}" do início`}
        onClose={() => {
          if (!resetting) setConfirmReset(false);
        }}
        footer={
          <ResetModalActions>
            <ButtonGlobal
              label="Cancelar"
              disabled={resetting}
              onClick={() => setConfirmReset(false)}
            />
            <ButtonGlobal
              label={resetting ? 'Resetando...' : 'Confirmar reset'}
              variant="primary"
              disabled={resetting}
              onClick={() => void handleReset()}
            />
          </ResetModalActions>
        }
      >
        <ResetConfirmText>
          Tem certeza que deseja resetar esta história? Todas as mensagens, avanços de dias e
          mudanças nas relações desta partida serão reiniciados para o Turno 1.
        </ResetConfirmText>
      </ModalGlobal>
    </StageViewport>
  );
}

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { IStory } from '@storyforge/shared';
import { AppShellGlobal } from '@/components/appShellGlobal';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { GeminiSparkleGlobal } from '@/components/geminiSparkleGlobal';
import { IconGlobal } from '@/components/iconGlobal';
import { ModalGlobal } from '@/components/modalGlobal';
import { useGameSession } from '@/hooks/useGameSession';
import { useProfile } from '@/hooks/useProfile';
import { useStories } from '@/hooks/useStories';
import { buildPath } from '@/utils/buildPath';
import {
  AuthorSpan,
  CardFooter,
  CardFooterBtns,
  CardPlayBtn,
  CastChip,
  CastInitial,
  CastMeta,
  CastStrip,
  DetailBody,
  DetailCastCard,
  DetailCastGrid,
  DetailCover,
  DetailHero,
  DetailSectionTitle,
  DetailSummary,
  EmptyState,
  ErrorAlert,
  FilterPill,
  FooterMiniBtn,
  Grid,
  HeaderSearchRow,
  HeroActions,
  HeroArrowBtn,
  HeroArrows,
  HeroBackdropImg,
  HeroContent,
  HeroGradientH,
  HeroGradientV,
  HeroInfo,
  HeroMainLeft,
  HeroPoster,
  HeroPrimaryBtn,
  HeroSecondaryBtn,
  HeroSection,
  HeroStage,
  HeroSynopsis,
  HeroTagLine,
  HeroTitle,
  PageStack,
  PersonaPill,
  PosterArea,
  PosterFallback,
  PosterImg,
  PosterMetaTags,
  PosterOverlay,
  PosterScrim,
  PosterTopBtn,
  SearchClearBtn,
  SearchIconBox,
  SearchInput,
  SearchWrap,
  ShelfHeader,
  ShelfSection,
  StoryCard,
  StorySubtitle,
  StoryTitle,
  TagFilterBar,
} from './style';

function formatTag(tag: string): string {
  const clean = tag.trim().replace(/^#+/, '');
  return clean ? `#${clean}` : '';
}

function getStoryDisplayTags(story: IStory): string[] {
  const raw = [
    ...(story.tags ?? []),
    ...story.blueprint.genre.split(/[·,/]/).map((s) => s.trim()),
  ].filter(Boolean);
  return Array.from(new Set(raw));
}

export function HomeScreen() {
  const navigate = useNavigate();
  const { stories, loading } = useStories();
  const { sessions, createSession } = useGameSession();
  const { profile } = useProfile();

  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('Para Você');
  const [heroIndex, setHeroIndex] = useState(0);
  const [previewStory, setPreviewStory] = useState<IStory | null>(null);
  const [openingStoryId, setOpeningStoryId] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  const activeCharacter = useMemo(
    () => profile?.characters.find((c) => c.id === profile.activeCharacterId),
    [profile],
  );

  const allPublished = useMemo(
    () => stories.filter((story) => story.status === 'published'),
    [stories],
  );

  const filterTags = useMemo(() => {
    const tagSet = new Set<string>(['Para Você']);
    for (const story of allPublished) {
      for (const tag of getStoryDisplayTags(story)) {
        tagSet.add(tag);
      }
    }
    return Array.from(tagSet);
  }, [allPublished]);

  const publishedStories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-BR').replace(/^#+/, '');
    return allPublished.filter((story) => {
      const storyTags = getStoryDisplayTags(story);
      if (
        activeTag !== 'Para Você' &&
        !storyTags.some((t) => t.toLocaleLowerCase('pt-BR') === activeTag.toLocaleLowerCase('pt-BR'))
      ) {
        return false;
      }
      if (!query) return true;
      return (
        story.title.toLocaleLowerCase('pt-BR').includes(query) ||
        story.subtitle.toLocaleLowerCase('pt-BR').includes(query) ||
        story.authorName.toLocaleLowerCase('pt-BR').includes(query) ||
        storyTags.some((t) => t.toLocaleLowerCase('pt-BR').includes(query)) ||
        story.blueprint.characters.some((c) => c.name.toLocaleLowerCase('pt-BR').includes(query))
      );
    });
  }, [allPublished, activeTag, search]);

  const featuredPool = useMemo(
    () => allPublished.slice(0, Math.min(4, allPublished.length)),
    [allPublished],
  );
  const safeHeroIndex = featuredPool.length > 0 ? heroIndex % featuredPool.length : 0;
  const featuredStory = featuredPool[safeHeroIndex];

  const startFreshSession = async (story: IStory) => {
    if (openingStoryId) return;
    setOpenError(null);
    setOpeningStoryId(story.id);
    try {
      const created = await createSession(
        story,
        activeCharacter
          ? {
              name: activeCharacter.name,
              role: activeCharacter.role,
              bio: [activeCharacter.details, activeCharacter.bio].filter(Boolean).join(' · '),
              responseTokens: profile?.preferences.responseTokens,
            }
          : { responseTokens: profile?.preferences.responseTokens },
      );
      navigate(buildPath('play', { sessionId: created.id }));
    } catch (err) {
      setOpenError(err instanceof Error ? err.message : 'Erro ao abrir história.');
    } finally {
      setOpeningStoryId(null);
    }
  };

  const handleOpenStoryChat = async (story: IStory) => {
    if (openingStoryId) return;
    const existingSession = sessions.find((s) => s.storyId === story.id);
    if (existingSession) {
      navigate(buildPath('play', { sessionId: existingSession.id }));
      return;
    }
    await startFreshSession(story);
  };

  const headerExtra = (
    <>
      <HeaderSearchRow>
        <SearchWrap>
          <SearchIconBox>
            <IconGlobal name="search" size={16} />
          </SearchIconBox>
          <SearchInput
            type="search"
            aria-label="Buscar histórias"
            placeholder="Buscar história interativa, tema ou personagem..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search ? (
            <SearchClearBtn
              type="button"
              aria-label="Limpar busca"
              onClick={() => setSearch('')}
            >
              <IconGlobal name="x" size={14} />
            </SearchClearBtn>
          ) : null}
        </SearchWrap>

        <PersonaPill type="button" onClick={() => navigate(buildPath('profile'))}>
          <IconGlobal name="user" size={14} />
          {activeCharacter ? (
            <span>
              Avatar: <strong>{activeCharacter.name}</strong>
            </span>
          ) : (
            <span>Configurar Avatar</span>
          )}
        </PersonaPill>
      </HeaderSearchRow>

      <TagFilterBar role="region" aria-label="Filtros por categoria">
        {filterTags.map((tag) => {
          const isActive = activeTag === tag;
          const label = tag === 'Para Você' ? tag : formatTag(tag);
          return (
            <FilterPill
              key={tag}
              type="button"
              $active={isActive}
              onClick={() => setActiveTag(isActive && tag !== 'Para Você' ? 'Para Você' : tag)}
            >
              {label}
            </FilterPill>
          );
        })}
      </TagFilterBar>
    </>
  );

  const featuredSession = featuredStory
    ? sessions.find((s) => s.storyId === featuredStory.id)
    : undefined;

  return (
    <AppShellGlobal
      title="Descobrir"
      eyebrow="Catálogo de Histórias"
      headerExtra={headerExtra}
      recentSessions={sessions}
    >
      <PageStack>
        {openError ? (
          <ErrorAlert role="alert">
            <span>{openError}</span>
            <ButtonGlobal label="Fechar" onClick={() => setOpenError(null)} />
          </ErrorAlert>
        ) : null}

        {featuredStory && activeTag === 'Para Você' && !search.trim() ? (
          <HeroSection aria-label="História em destaque">
            <HeroStage>
              {featuredStory.coverImage ? (
                <HeroBackdropImg src={featuredStory.coverImage} alt="" aria-hidden="true" />
              ) : null}
              <HeroGradientV />
              <HeroGradientH />

              {featuredPool.length > 1 ? (
                <HeroArrows>
                  <HeroArrowBtn
                    type="button"
                    aria-label="Destaque anterior"
                    onClick={() =>
                      setHeroIndex((i) => (i - 1 + featuredPool.length) % featuredPool.length)
                    }
                  >
                    <IconGlobal name="chevronLeft" size={16} />
                  </HeroArrowBtn>
                  <HeroArrowBtn
                    type="button"
                    aria-label="Próximo destaque"
                    onClick={() => setHeroIndex((i) => (i + 1) % featuredPool.length)}
                  >
                    <IconGlobal name="chevronRight" size={16} />
                  </HeroArrowBtn>
                </HeroArrows>
              ) : null}

              <HeroContent>
                <HeroMainLeft>
                  {featuredStory.coverImage ? (
                    <HeroPoster onClick={() => setPreviewStory(featuredStory)}>
                      <img src={featuredStory.coverImage} alt={`Capa de ${featuredStory.title}`} />
                    </HeroPoster>
                  ) : null}

                  <HeroInfo>
                    <HeroTagLine>
                      <GeminiSparkleGlobal size={14} />
                      {getStoryDisplayTags(featuredStory)
                        .slice(0, 4)
                        .map((tag) => (
                          <span key={tag}>{formatTag(tag)}</span>
                        ))}
                    </HeroTagLine>

                    <HeroTitle>{featuredStory.title}</HeroTitle>

                    <HeroSynopsis>
                      {featuredStory.premisePrompt || featuredStory.subtitle}
                    </HeroSynopsis>

                    <HeroActions>
                      <HeroPrimaryBtn
                        type="button"
                        disabled={Boolean(openingStoryId)}
                        onClick={() => void handleOpenStoryChat(featuredStory)}
                      >
                        <IconGlobal name="play" size={14} />
                        {openingStoryId === featuredStory.id
                          ? 'Abrindo...'
                          : featuredSession
                            ? `Continuar (Turno ${featuredSession.turnCount})`
                            : 'Entrar na Cena'}
                      </HeroPrimaryBtn>

                      <HeroSecondaryBtn
                        type="button"
                        onClick={() => setPreviewStory(featuredStory)}
                      >
                        Ver Sinopse e Elenco
                      </HeroSecondaryBtn>
                    </HeroActions>
                  </HeroInfo>
                </HeroMainLeft>

                {featuredStory.blueprint.characters.length > 0 ? (
                  <CastStrip>
                    {featuredStory.blueprint.characters.slice(0, 3).map((char) => (
                      <CastChip key={char.id}>
                        <CastInitial>{(char.name.trim()[0] || '?').toUpperCase()}</CastInitial>
                        <CastMeta>
                          <strong>{char.name}</strong>
                          <small>{char.role}</small>
                        </CastMeta>
                      </CastChip>
                    ))}
                  </CastStrip>
                ) : null}
              </HeroContent>
            </HeroStage>
          </HeroSection>
        ) : null}

        <ShelfSection>
          <ShelfHeader>
            <h2>
              {search.trim()
                ? `Resultados para "${search.trim()}"`
                : activeTag === 'Para Você'
                  ? 'Histórias Jogáveis'
                  : formatTag(activeTag)}
            </h2>
            <span>
              {publishedStories.length} {publishedStories.length === 1 ? 'título' : 'títulos'}
            </span>
          </ShelfHeader>

          {loading ? (
            <EmptyState>
              <GeminiSparkleGlobal size={28} animate />
              <h3>Carregando catálogo...</h3>
            </EmptyState>
          ) : publishedStories.length === 0 ? (
            <EmptyState>
              <IconGlobal name="bookOpen" size={32} />
              <h3>
                {allPublished.length === 0
                  ? 'Nenhuma história publicada ainda'
                  : 'Nenhum título encontrado'}
              </h3>
              <p>
                {allPublished.length === 0
                  ? 'Crie sua própria história com elenco, abertura e regras no Estúdio.'
                  : 'Tente outra busca ou crie sua própria história personalizada no Estúdio.'}
              </p>
              <ButtonGlobal
                label="Criar Novo Título"
                variant="primary"
                onClick={() => navigate(buildPath('studio'))}
              />
            </EmptyState>
          ) : (
            <Grid>
              {publishedStories.map((story) => {
                const activeSession = sessions.find((s) => s.storyId === story.id);
                const isOpening = openingStoryId === story.id;
                const displayTags = getStoryDisplayTags(story);

                return (
                  <StoryCard key={story.id}>
                    <PosterArea
                      role="button"
                      tabIndex={0}
                      onClick={() => void handleOpenStoryChat(story)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          void handleOpenStoryChat(story);
                        }
                      }}
                    >
                      {story.coverImage ? (
                        <PosterImg src={story.coverImage} alt={`Capa de ${story.title}`} />
                      ) : (
                        <PosterFallback>
                          <GeminiSparkleGlobal size={48} />
                        </PosterFallback>
                      )}
                      <PosterScrim />

                      <PosterTopBtn
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewStory(story);
                        }}
                      >
                        Sinopse
                      </PosterTopBtn>

                      <PosterOverlay>
                        <PosterMetaTags>
                          {displayTags
                            .slice(0, 3)
                            .map((t) => formatTag(t))
                            .join('  ')}
                          {activeSession ? <span>· Turno {activeSession.turnCount}</span> : null}
                        </PosterMetaTags>
                        <StoryTitle>{story.title}</StoryTitle>
                        <StorySubtitle>{story.subtitle || story.blueprint.openingHook}</StorySubtitle>
                      </PosterOverlay>
                    </PosterArea>

                    <CardFooter>
                      <AuthorSpan>
                        <IconGlobal name="user" size={12} />
                        <span>por {story.authorName}</span>
                      </AuthorSpan>

                      <CardFooterBtns>
                        {activeSession ? (
                          <FooterMiniBtn
                            type="button"
                            disabled={Boolean(openingStoryId)}
                            onClick={() => void startFreshSession(story)}
                          >
                            Nova
                          </FooterMiniBtn>
                        ) : null}

                        <CardPlayBtn
                          type="button"
                          disabled={Boolean(openingStoryId)}
                          onClick={() => void handleOpenStoryChat(story)}
                        >
                          <IconGlobal name="play" size={12} />
                          {isOpening ? 'Abrindo...' : activeSession ? 'Continuar' : 'Jogar'}
                        </CardPlayBtn>
                      </CardFooterBtns>
                    </CardFooter>
                  </StoryCard>
                );
              })}
            </Grid>
          )}
        </ShelfSection>
      </PageStack>

      <ModalGlobal
        open={Boolean(previewStory)}
        title={previewStory?.title ?? ''}
        subtitle={
          previewStory
            ? `por ${previewStory.authorName} · ${getStoryDisplayTags(previewStory)
                .map((t) => formatTag(t))
                .join(' ')}`
            : undefined
        }
        onClose={() => setPreviewStory(null)}
        footer={
          previewStory ? (
            <>
              <ButtonGlobal label="Fechar" onClick={() => setPreviewStory(null)} />
              <ButtonGlobal
                label={
                  sessions.find((s) => s.storyId === previewStory.id)
                    ? `Continuar (Turno ${sessions.find((s) => s.storyId === previewStory.id)?.turnCount})`
                    : 'Começar História'
                }
                variant="primary"
                onClick={() => {
                  const target = previewStory;
                  setPreviewStory(null);
                  void handleOpenStoryChat(target);
                }}
              />
            </>
          ) : null
        }
      >
        {previewStory ? (
          <DetailBody>
            <DetailHero>
              {previewStory.coverImage ? (
                <DetailCover src={previewStory.coverImage} alt={`Capa de ${previewStory.title}`} />
              ) : null}
              <DetailSummary>
                <DetailSectionTitle>Descrição da História</DetailSectionTitle>
                <p>{previewStory.premisePrompt || previewStory.subtitle}</p>
              </DetailSummary>
            </DetailHero>

            {previewStory.blueprint.characters.length > 0 ? (
              <div>
                <DetailSectionTitle>Personagens da História</DetailSectionTitle>
                <DetailCastGrid>
                  {previewStory.blueprint.characters.map((char) => (
                    <DetailCastCard key={char.id}>
                      <CastInitial>{(char.name.trim()[0] || '?').toUpperCase()}</CastInitial>
                      <div>
                        <strong>{char.name}</strong>
                        <em>{char.role}</em>
                        <p>{char.motivation}</p>
                      </div>
                    </DetailCastCard>
                  ))}
                </DetailCastGrid>
              </div>
            ) : null}
          </DetailBody>
        ) : null}
      </ModalGlobal>
    </AppShellGlobal>
  );
}

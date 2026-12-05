import { useEffect, useRef, useState, type TouchEvent } from 'react';
import type { IGameSession, RulerStatus } from '@storyforge/shared';
import { ButtonGlobal } from '@/components/buttonGlobal';
import { GeminiSparkleGlobal } from '@/components/geminiSparkleGlobal';
import { TagGlobal } from '@/components/tagGlobal';
import {
  CharacterCard,
  CharacterInfo,
  CharacterNameRow,
  CharacterPortraitBox,
  CharacterRoleText,
  CharacterTop,
  DrawerBackdrop,
  DrawerBody,
  DrawerDragZone,
  DrawerSheetHandle,
  DrawerTabBtn,
  DrawerTabGrid,
  DrawerTopBar,
  InfoBox,
  MemoryItem,
  NoteQuote,
  PanelHeading,
  PanelSection,
  ProgressBlock,
  ProgressFill,
  ProgressLabelRow,
  ProgressTrack,
  RegionTop,
  StatCard,
  WorldDrawer,
} from './style';

export interface IWorldDrawerPanelProps {
  open: boolean;
  session: IGameSession;
  showNpcThoughts: boolean;
  onClose: () => void;
}

type InspectorTab = 'all' | 'relations' | 'world' | 'memory';

const RULER_STATUS_LABEL: Record<
  RulerStatus,
  { text: string; tone: 'teal' | 'gold' | 'red' | 'purple' }
> = {
  stable: { text: 'Estável', tone: 'teal' },
  contested: { text: 'Disputado', tone: 'gold' },
  vacant: { text: 'Trono vago', tone: 'red' },
  new_ruler: { text: 'Novo governante', tone: 'purple' },
};

const CHAR_STATUS_LABEL: Record<string, string> = {
  dead: 'Morto(a)',
  injured: 'Ferido(a)',
  missing: 'Desaparecido(a)',
};

function getTrustStatusLabel(value: number): string {
  if (value >= 60) return 'Aliado(a)';
  if (value >= 25) return 'Amigável';
  if (value > -20) return 'Neutro(a)';
  if (value > -55) return 'Desconfiado(a)';
  return 'Hostil';
}

export function WorldDrawerPanel({
  open,
  session,
  showNpcThoughts,
  onClose,
}: IWorldDrawerPanelProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('all');
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const touchStartYRef = useRef<number | null>(null);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const firstTouch = event.touches[0];
    if (!firstTouch) return;
    touchStartYRef.current = firstTouch.clientY;
    setDragOffsetY(0);
  };

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null) return;
    const currentTouch = event.touches[0];
    if (!currentTouch) return;
    const delta = currentTouch.clientY - touchStartYRef.current;
    setDragOffsetY(delta > 0 ? Math.min(delta, 280) : 0);
  };

  const handleTouchEnd = () => {
    if (dragOffsetY > 70) {
      setDragOffsetY(0);
      touchStartYRef.current = null;
      onClose();
      return;
    }
    setDragOffsetY(0);
    touchStartYRef.current = null;
  };

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const regions = session.worldState.regions ?? [];
  const ripples = session.worldState.worldRipples ?? [];
  const agenda = session.worldState.upcomingAgenda ?? [];
  const commands = session.commands ?? [];
  const activeThreads = session.plotThreads.filter((t) => t.visibility !== 'hidden');

  const showRelations = activeTab === 'all' || activeTab === 'relations';
  const showWorld = activeTab === 'all' || activeTab === 'world';
  const showMemory = activeTab === 'all' || activeTab === 'memory';

  return (
    <>
      <DrawerBackdrop $open={open} onClick={onClose} />
      <WorldDrawer
        $open={open}
        $dragOffset={open ? dragOffsetY : 0}
        aria-label="Estado do mundo vivo"
        aria-hidden={!open}
      >
        {open ? (
          <>
            <DrawerDragZone
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <DrawerSheetHandle aria-hidden="true" />
              <DrawerTopBar>
                <h2>
                  <GeminiSparkleGlobal size={15} />
                  Painel OOC
                </h2>
                <ButtonGlobal label="Fechar" onClick={onClose} />
              </DrawerTopBar>
            </DrawerDragZone>

        <DrawerTabGrid role="tablist" aria-label="Abas do painel do mundo">
          {(
            [
              { id: 'all', label: 'Geral' },
              { id: 'relations', label: 'Relações' },
              { id: 'world', label: 'Mundo' },
              { id: 'memory', label: 'Memória' },
            ] as Array<{ id: InspectorTab; label: string }>
          ).map((tab) => (
            <DrawerTabBtn
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              $active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </DrawerTabBtn>
          ))}
        </DrawerTabGrid>

        <DrawerBody>
          {showWorld ? (
            <PanelSection>
              <PanelHeading>Estado da Cena</PanelHeading>
              <InfoBox>
                <div>
                  <strong>Local:</strong> {session.worldState.currentLocation} (
                  {session.worldState.region})
                </div>
                <div>
                  <strong>Momento:</strong> Dia {session.worldState.worldDay} · Ato{' '}
                  {session.worldState.currentAct} · Turno {session.turnCount}
                </div>
                <div>
                  <strong>Protagonista:</strong>{' '}
                  {session.protagonistName || session.protagonistRole}
                  {session.protagonistName && session.protagonistRole
                    ? ` (${session.protagonistRole})`
                    : ''}
                </div>
                {agenda.length > 0 ? (
                  <div>
                    <strong>Agenda:</strong> {agenda.join('; ')}
                  </div>
                ) : null}
              </InfoBox>
            </PanelSection>
          ) : null}

          {showRelations ? (
            <PanelSection>
              <PanelHeading>Relações &amp; Elenco</PanelHeading>
              {session.characters.length === 0 ? (
                <InfoBox>Nenhum personagem registrado ainda.</InfoBox>
              ) : (
                session.characters.map((char) => {
                  const trustPercent = Math.round(((char.trustLevel + 100) / 200) * 100);
                  const sign = char.trustLevel > 0 ? '+' : '';
                  const statusTag = CHAR_STATUS_LABEL[char.status];
                  const moodLabel =
                    statusTag || (char.mood && char.status !== 'dead' ? char.mood : getTrustStatusLabel(char.trustLevel));

                  return (
                    <CharacterCard key={char.characterId}>
                      <CharacterTop>
                        <CharacterPortraitBox>
                          {(char.name.trim()[0] || '?').toUpperCase()}
                        </CharacterPortraitBox>
                        <CharacterInfo>
                          <CharacterNameRow>
                            <strong>{char.name}</strong>
                            <span>{moodLabel}</span>
                          </CharacterNameRow>
                          <CharacterRoleText>
                            {char.role} · {char.locationName}
                            {char.homeRegion ? ` (${char.homeRegion})` : ''}
                          </CharacterRoleText>
                        </CharacterInfo>
                      </CharacterTop>

                      <ProgressBlock>
                        <ProgressLabelRow>
                          <span>Confiança</span>
                          <strong>
                            {sign}
                            {char.trustLevel} · {getTrustStatusLabel(char.trustLevel)}
                          </strong>
                        </ProgressLabelRow>
                        <ProgressTrack>
                          <ProgressFill $percent={trustPercent} $variant="gradient" />
                        </ProgressTrack>
                      </ProgressBlock>

                      {showNpcThoughts && char.internalThought ? (
                        <NoteQuote>💬 {char.internalThought}</NoteQuote>
                      ) : null}
                    </CharacterCard>
                  );
                })
              )}
            </PanelSection>
          ) : null}

          {showRelations && session.stats && session.stats.length > 0 ? (
            <PanelSection>
              <PanelHeading>Atributos da História</PanelHeading>
              {session.stats.map((stat) => {
                const span = Math.max(1, stat.maxValue - stat.minValue);
                const pct = Math.round(
                  Math.max(0, Math.min(1, (stat.value - stat.minValue) / span)) * 100,
                );

                return (
                  <StatCard key={stat.id}>
                    <ProgressLabelRow>
                      <span>{stat.name}</span>
                      <strong>
                        {stat.value} / {stat.maxValue}
                      </strong>
                    </ProgressLabelRow>
                    <ProgressTrack>
                      <ProgressFill $percent={pct} $variant="cyan" />
                    </ProgressTrack>
                    {stat.description ? <small>{stat.description}</small> : null}
                  </StatCard>
                );
              })}
            </PanelSection>
          ) : null}

          {showWorld && regions.length > 0 ? (
            <PanelSection>
              <PanelHeading>Estados &amp; Regiões</PanelHeading>
              {regions.map((region) => {
                const badge = RULER_STATUS_LABEL[region.rulerStatus];
                return (
                  <InfoBox key={region.name}>
                    <RegionTop>
                      <strong>{region.name}</strong>
                      <TagGlobal tone={badge.tone}>{badge.text}</TagGlobal>
                    </RegionTop>
                    <div>
                      {region.rulerName
                        ? `Governante: ${region.rulerName}${region.rulerRole ? ` (${region.rulerRole})` : ''}`
                        : 'Sem governante definido'}{' '}
                      · Estabilidade: {region.stability}%
                    </div>
                    {region.recentNews.length > 0 ? (
                      <div>{region.recentNews[region.recentNews.length - 1]}</div>
                    ) : null}
                  </InfoBox>
                );
              })}
            </PanelSection>
          ) : null}

          {showWorld && ripples.length > 0 ? (
            <PanelSection>
              <PanelHeading>Repercussões no Mundo</PanelHeading>
              {ripples.slice(-5).map((ripple) => (
                <InfoBox key={ripple.id}>
                  <RegionTop>
                    <strong>{ripple.title}</strong>
                    <TagGlobal tone={ripple.status === 'in_transit' ? 'gold' : 'purple'}>
                      {ripple.status === 'in_transit' ? `Dia ${ripple.arrivalDay}` : 'Confirmada'}
                    </TagGlobal>
                  </RegionTop>
                  <div>{ripple.consequenceSummary ?? ripple.description}</div>
                  <div>
                    {ripple.originRegion} → {ripple.targetRegions.join(', ')}
                  </div>
                </InfoBox>
              ))}
            </PanelSection>
          ) : null}

          {showMemory ? (
            <PanelSection>
              <PanelHeading>Memória da História</PanelHeading>
              {session.worldState.playerKnownFacts.length > 0 ? (
                session.worldState.playerKnownFacts.map((fact) => (
                  <MemoryItem key={fact}>{fact}</MemoryItem>
                ))
              ) : (
                <InfoBox>Nenhum fato registrado ainda.</InfoBox>
              )}
            </PanelSection>
          ) : null}

          {showMemory ? (
            <PanelSection>
              <PanelHeading>Andamento</PanelHeading>
              <InfoBox>
                {session.status === 'completed'
                  ? '✦ Campanha encerrada'
                  : activeThreads.length > 0
                    ? `${activeThreads.length} trama(s) ativa(s) · Ato ${session.worldState.currentAct}`
                    : `Ato ${session.worldState.currentAct} em andamento`}
              </InfoBox>
            </PanelSection>
          ) : null}

          {showMemory && commands.length > 0 ? (
            <PanelSection>
              <PanelHeading>Comandos Rápidos</PanelHeading>
              {commands.map((cmd) => (
                <InfoBox key={cmd.command}>
                  <strong>{cmd.command}</strong>
                  {cmd.description ? <div>{cmd.description}</div> : null}
                </InfoBox>
              ))}
            </PanelSection>
          ) : null}
            </DrawerBody>
          </>
        ) : null}
      </WorldDrawer>
    </>
  );
}

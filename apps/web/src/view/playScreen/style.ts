import styled, { css, keyframes } from 'styled-components';

const geminiShimmer = keyframes`
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 200% 50%;
  }
`;

export const StageViewport = styled.div<{ $viewportHeight?: number | null }>`
  display: flex;
  flex-direction: row;
  height: ${({ $viewportHeight }) => ($viewportHeight ? `${$viewportHeight}px` : '100dvh')};
  width: 100%;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  overflow: hidden;

  ${({ theme }) => theme.media.laptop} {
    flex-direction: column;
  }
`;

export const MainColumn = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.background};
`;

/* ── Slim Gemini Top Bar (AniStage PlayStage) ── */
export const StageHeader = styled.header`
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel};
  padding: 10px 20px;

  ${({ theme }) => theme.media.mobile} {
    padding: calc(8px + env(safe-area-inset-top, 0px)) 12px 8px;
    gap: 8px;
  }
`;

export const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
`;

export const HeaderBackBtn = styled.button`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.text};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px 10px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  white-space: nowrap;
  flex-shrink: 0;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.secondaryHover};
    color: ${({ theme }) => theme.colors.textWhite};
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 36px;
    padding: 6px 10px;
  }
`;

export const StoryThumbBadge = styled.span`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel3};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  ${({ theme }) => theme.media.mobile} {
    display: none;
  }
`;

export const HeaderMeta = styled.div`
  min-width: 0;
`;

export const HeaderTitle = styled.h1`
  margin: 0;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15.5px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.25;
`;

export const HeaderSubline = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.muted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const HeaderAccent = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  color: ${({ theme }) => theme.colors.primary};
`;

export const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    padding-bottom: 1px;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const TopActionBtn = styled.button<{ $active?: boolean }>`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border: 1px solid
    ${({ $active, theme }) => ($active ? 'rgba(168, 199, 250, 0.45)' : theme.colors.border)};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainer : theme.colors.panel3};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainerText : theme.colors.text};
  padding: 6px 11px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ $active, theme }) =>
      $active ? theme.colors.tonalContainer : theme.colors.secondaryHover};
    color: ${({ theme }) => theme.colors.textWhite};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 34px;
    padding: 6px 12px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
  }
`;

/* ── Full-Height OOC Narrative Chat Stream ── */
export const FeedWrapper = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

export const ChatFeed = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-y: contain;
  padding: 28px 32px;

  ${({ theme }) => theme.media.mobile} {
    padding: 14px 14px 20px;
  }
`;

export const NarrativeInner = styled.div`
  width: 100%;
  max-width: ${({ theme }) => theme.layout.chatMaxWidth}px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${({ theme }) => theme.media.mobile} {
    gap: 18px;
  }
`;

/* ── Prólogo / Sumário Card (AniStage) ── */
export const PrologueCard = styled.section`
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  overflow: hidden;
`;

export const PrologueHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  padding: 10px 16px;
`;

export const PrologueTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text};
`;

export const PrologueToggle = styled.button`
  appearance: none;
  border: 0;
  background: transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.muted};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const PrologueBody = styled.div`
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  line-height: 1.65;
  color: ${({ theme }) => theme.colors.textSoft};

  p {
    margin: 0;
  }
`;

export const PrologueSubBlock = styled.div`
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: ${({ theme }) => theme.colors.muted};

  strong {
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const PrologueTagList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 4px;
`;

export const EpisodeDivider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.subtle};

  &::before,
  &::after {
    content: '';
    height: 1px;
    flex: 1;
    background: ${({ theme }) => theme.colors.border};
  }
`;

export const SystemNotice = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.subtle};
  text-align: center;

  &::before,
  &::after {
    content: '';
    height: 1px;
    flex: 1;
    background: ${({ theme }) => theme.colors.border};
  }
`;

/* ── Player Message Bubble (AniStage right-aligned rounded-2xl) ── */
export const PlayerRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 6px;
`;

export const PlayerBubble = styled.article`
  max-width: 82%;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border-bottom-right-radius: 6px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  ${({ theme }) => theme.media.mobile} {
    max-width: 92%;
    padding: 10px 14px;
  }
`;

export const PlayerNameLabel = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.primary};
`;

export const PlayerText = styled.div`
  font-size: 15px;
  line-height: 1.65;
  color: #f5f5f7;
  white-space: pre-wrap;
`;

export const PlayerAvatarBadge = styled.span`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  flex-shrink: 0;

  ${({ theme }) => theme.media.mobile} {
    display: none;
  }
`;

/* ── Narrator Prose (AniStage clean OOC stream) ── */
export const NarratorArticle = styled.article`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const NarrationParagraph = styled.p`
  margin: 0;
  font-size: 15px;
  line-height: 1.78;
  color: #9a9aa0;
  white-space: pre-line;
`;

export const DialogueParagraph = styled.p`
  margin: 0;
  font-size: 15.5px;
  line-height: 1.78;
  color: #ededef;
`;

export const SpeakerStrong = styled.strong`
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textWhite};
`;

export const DialoguePipe = styled.span`
  margin: 0 7px;
  color: rgba(255, 255, 255, 0.35);
`;

export const PhysicalAction = styled.em`
  font-style: italic;
  color: ${({ theme }) => theme.colors.prose};
`;

export const SpokenQuote = styled.span`
  color: #f5f5f7;
`;

export const EventTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 2px;
`;

export const TurnActionRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 2px;
`;

export const TurnActionBtn = styled.button`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background: rgba(30, 31, 32, 0.72);
  color: ${({ theme }) => theme.colors.muted};
  padding: 5px 11px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  transition:
    background ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.panel3};
    border-color: rgba(168, 199, 250, 0.45);
    color: ${({ theme }) => theme.colors.textWhite};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 34px;
    padding: 6px 12px;
  }
`;

export const EndingBanner = styled.div`
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid rgba(168, 199, 250, 0.35);
  background: rgba(0, 74, 119, 0.22);
  color: ${({ theme }) => theme.colors.primaryLight};
  padding: 14px 18px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-align: center;
`;

/* ── Gemini Streaming & Shimmer Loading Indicator ── */
export const StreamingBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 4px;
`;

export const ShimmerBar = styled.div`
  height: 4px;
  width: 100%;
  border-radius: 9999px;
  background: ${({ theme }) => theme.gradients.shimmer};
  background-size: 200% 100%;
  animation: ${geminiShimmer} 1.8s linear infinite;
`;

export const ThinkingRow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.textSoft};
`;

export const SkeletonLine = styled.div<{ $width: string }>`
  height: 12px;
  width: ${({ $width }) => $width};
  border-radius: 9999px;
  background: ${({ theme }) => theme.colors.panel3};
`;

export const ErrorAlert = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid rgba(242, 139, 130, 0.4);
  background: rgba(242, 139, 130, 0.1);
  padding: 14px 16px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  color: ${({ theme }) => theme.colors.red};

  span {
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const ScrollDownBtn = styled.button`
  appearance: none;
  position: absolute;
  bottom: 12px;
  right: 24px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: rgba(30, 31, 32, 0.95);
  backdrop-filter: blur(8px);
  color: ${({ theme }) => theme.colors.text};
  padding: 7px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  box-shadow: ${({ theme }) => theme.shadows.card};

  &:hover {
    border-color: rgba(168, 199, 250, 0.6);
  }

  ${({ theme }) => theme.media.mobile} {
    right: 14px;
    bottom: 10px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
    padding: 8px 14px;
  }
`;

/* ── Bottom Gemini Composer Dock (AniStage PlayStage) ── */
export const ComposerDock = styled.div`
  flex-shrink: 0;
  background: ${({ theme }) => theme.colors.background};
  padding: 8px 32px 16px;

  ${({ theme }) => theme.media.mobile} {
    padding: 6px 10px calc(10px + env(safe-area-inset-bottom, 0px));
  }
`;

export const ComposerInner = styled.div`
  width: 100%;
  max-width: ${({ theme }) => theme.layout.chatMaxWidth}px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;

  ${({ theme }) => theme.media.mobile} {
    gap: 8px;
  }
`;

export const PopoverCard = styled.div`
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: ${({ theme }) => theme.shadows.card};
`;

export const PopoverHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  div {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: ${({ theme }) => theme.fontSizes.base}px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const IconCloseBtn = styled.button`
  appearance: none;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.prose};
  padding: 4px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  display: inline-flex;

  &:hover {
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const SliderHeaderRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;

  strong {
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    font-weight: ${({ theme }) => theme.fontWeights.medium};
    color: ${({ theme }) => theme.colors.text};
  }

  span {
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.prose};
  }
`;

export const SliderStops = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
`;

export const SliderStopBtn = styled.button<{ $active: boolean }>`
  appearance: none;
  border: 0;
  background: transparent;
  padding: 2px 0;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ $active, theme }) =>
    $active ? theme.fontWeights.semibold : theme.fontWeights.regular};
  color: ${({ $active, theme }) => ($active ? theme.colors.textWhite : theme.colors.prose)};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

/* ── OOC Suggestions Stack ── */
export const SuggestionsBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;

  ${({ theme }) => theme.media.mobile} {
    gap: 6px;
    max-height: 148px;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
`;

export const SuggestionsToggleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const TextLinkBtn = styled.button<{ $expanded?: boolean }>`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid
    ${({ $expanded, theme }) => ($expanded ? 'transparent' : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background: ${({ $expanded, theme }) => ($expanded ? 'transparent' : theme.colors.panel2)};
  padding: ${({ $expanded }) => ($expanded ? '2px 4px' : '5px 12px')};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ $expanded, theme }) =>
    $expanded ? theme.colors.prose : theme.colors.primary};
  transition:
    background ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.textWhite};
    border-color: ${({ $expanded }) =>
      $expanded ? 'transparent' : 'rgba(168, 199, 250, 0.45)'};
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: ${({ $expanded }) => ($expanded ? '28px' : '32px')};
  }
`;

export const ChoiceRow = styled.div`
  display: flex;
  align-items: stretch;
  gap: 8px;
`;

export const ChoiceEditBtn = styled.button`
  appearance: none;
  width: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel};
  color: ${({ theme }) => theme.colors.subtle};
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    border-color: rgba(168, 199, 250, 0.5);
    background: ${({ theme }) => theme.colors.panel3};
    color: ${({ theme }) => theme.colors.text};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  ${({ theme }) => theme.media.mobile} {
    width: 38px;
  }
`;

export const ChoiceSendBtn = styled.button`
  appearance: none;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel};
  padding: 10px 14px;
  text-align: left;
  font-size: ${({ theme }) => theme.fontSizes.md}px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.text};
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    border-color: rgba(168, 199, 250, 0.5);
    background: #242629;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  ${({ theme }) => theme.media.mobile} {
    padding: 8px 12px;
    font-size: 13.5px;
    line-height: 1.45;
    gap: 8px;
  }
`;

export const ChoiceArrowCircle = styled.span`
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.muted};
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  ${ChoiceSendBtn}:hover & {
    background: ${({ theme }) => theme.colors.secondaryHover};
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

/* ── Slash Commands & RP Guide Popups ── */
export const CommandList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const CommandItemBtn = styled.button`
  appearance: none;
  border: 0;
  background: transparent;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  text-align: left;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;

  strong {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.purple};
    flex-shrink: 0;
  }

  span {
    color: ${({ theme }) => theme.colors.muted};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
  }
`;

export const RpGuideGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

export const RpGuideItem = styled.p`
  margin: 0;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  padding: 7px 10px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.textSoft};

  code {
    font-family: ${({ theme }) => theme.fonts.mono};
    color: ${({ theme }) => theme.colors.primary};
  }
`;

/* ── Rounded-2xl Gemini Composer Form ── */
export const ComposerForm = styled.form`
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  &:focus-within {
    border-color: rgba(168, 199, 250, 0.6);
    box-shadow: ${({ theme }) => theme.shadows.composer};
  }

  ${({ theme }) => theme.media.mobile} {
    border-radius: ${({ theme }) => theme.radii.xl}px;
    padding: 10px 12px;
    gap: 8px;
  }
`;

export const ActionTextarea = styled.textarea`
  width: 100%;
  min-height: 52px;
  max-height: 260px;
  resize: none;
  border: 0;
  background: transparent;
  padding: 2px 4px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.text};
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.subtle};
  }

  &:disabled {
    opacity: 0.5;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 44px;
    max-height: 140px;
    font-size: 16px;
    line-height: 1.5;
  }
`;

export const ComposerToolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  ${({ theme }) => theme.media.mobile} {
    flex-wrap: nowrap;
    padding-top: 8px;
  }
`;

export const ToolbarGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;

  ${({ theme }) => theme.media.mobile} {
    flex: 1;
    min-width: 0;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const ToolChipBtn = styled.button<{ $active?: boolean; $accent?: 'purple' | 'cyan' }>`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border: 1px solid
    ${({ $active, $accent, theme }) =>
      $active
        ? $accent === 'purple'
          ? 'rgba(197, 138, 249, 0.45)'
          : 'rgba(168, 199, 250, 0.45)'
        : theme.colors.border};
  background: ${({ $active, $accent, theme }) =>
    $active
      ? $accent === 'purple'
        ? 'rgba(197, 138, 249, 0.15)'
        : theme.colors.tonalContainer
      : theme.colors.background};
  color: ${({ $active, $accent, theme }) =>
    $active
      ? $accent === 'purple'
        ? theme.colors.purple
        : theme.colors.tonalContainerText
      : $accent === 'cyan'
        ? theme.colors.teal
        : theme.colors.muted};
  padding: 5px 10px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ $active, theme }) =>
      $active ? theme.colors.tonalContainer : theme.colors.panel3};
    color: ${({ theme }) => theme.colors.text};
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 34px;
    padding: 6px 10px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
  }
`;

export const TokenSelect = styled.select`
  height: 28px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  padding: 0 8px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  outline: none;
  cursor: pointer;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  ${({ theme }) => theme.media.mobile} {
    height: 34px;
    font-size: 16px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
    padding: 0 10px;
    flex-shrink: 0;
  }
`;

export const SendPrimaryBtn = styled.button`
  appearance: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.primaryContrast};
  padding: 7px 16px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.primaryLight};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 38px;
    padding: 8px 16px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
  }
`;

/* ── Collapsible Right Gemini OOC Inspector Drawer (390px, #1E1F20) ── */
export const DrawerBackdrop = styled.div<{ $open: boolean }>`
  display: none;

  ${({ theme }) => theme.media.laptop} {
    display: ${({ $open }) => ($open ? 'block' : 'none')};
    position: fixed;
    inset: 0;
    background: ${({ theme }) => theme.colors.overlay};
    backdrop-filter: blur(4px);
    z-index: 40;
  }
`;

export const WorldDrawer = styled.aside<{ $open: boolean; $dragOffset?: number }>`
  width: ${({ $open }) => ($open ? '390px' : '0px')};
  flex-shrink: 0;
  border-left: ${({ $open, theme }) => ($open ? `1px solid ${theme.colors.border}` : '0')};
  background: ${({ theme }) => theme.colors.panel2};
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  transition: width 180ms ease;

  ${({ theme }) => theme.media.laptop} {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 380px;
    max-width: 92vw;
    border-left: 1px solid ${({ theme }) => theme.colors.border};
    z-index: 41;
    transform: translateX(${({ $open }) => ($open ? '0' : '104%')});
    transition: transform 200ms ease;
    box-shadow: ${({ theme }) => theme.shadows.drawer};
  }

  ${({ theme }) => theme.media.mobile} {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    max-width: 100%;
    height: 86dvh;
    max-height: 86dvh;
    border-left: 0;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radii.xl}px ${({ theme }) => theme.radii.xl}px 0 0;
    transform: ${({ $open, $dragOffset = 0 }) =>
      $open ? `translateY(${$dragOffset}px)` : 'translateY(104%)'};
    transition: ${({ $dragOffset = 0 }) =>
      $dragOffset > 0 ? 'none' : 'transform 220ms ease'};
  }
`;

export const DrawerDragZone = styled.div`
  flex-shrink: 0;
  touch-action: none;
`;

export const DrawerSheetHandle = styled.div`
  display: none;

  ${({ theme }) => theme.media.mobile} {
    display: block;
    width: 38px;
    height: 4px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
    background: rgba(255, 255, 255, 0.22);
    margin: 8px auto 2px;
    flex-shrink: 0;
  }
`;

export const DrawerTopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel};
  flex-shrink: 0;

  h2 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: ${({ theme }) => theme.fontSizes.base}px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.text};
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
`;

export const DrawerTabGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  padding: 6px;
  flex-shrink: 0;
`;

export const DrawerTabBtn = styled.button<{ $active: boolean }>`
  appearance: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 7px 4px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ $active, theme }) =>
    $active ? theme.fontWeights.semibold : theme.fontWeights.medium};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainer : 'transparent'};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainerText : theme.colors.muted};
  white-space: nowrap;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ $active, theme }) =>
      $active ? theme.colors.tonalContainerText : theme.colors.text};
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 38px;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
  }
`;

export const DrawerBody = styled.div`
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  ${({ theme }) => theme.media.mobile} {
    padding: 14px 14px calc(22px + env(safe-area-inset-bottom, 0px));
    gap: 16px;
  }
`;

export const PanelSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const PanelHeading = styled.h3`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.muted};
`;

export const InfoBox = styled.div`
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.textSoft};
  line-height: 1.55;
`;

export const CharacterCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding-top: 14px;

  &:first-of-type {
    border-top: 0;
    padding-top: 0;
  }
`;

export const CharacterTop = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const CharacterPortraitBox = styled.div`
  width: 44px;
  height: 56px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 16px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  flex-shrink: 0;
`;

export const CharacterInfo = styled.div`
  min-width: 0;
  flex: 1;
`;

export const CharacterNameRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  strong {
    font-size: ${({ theme }) => theme.fontSizes.base}px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.text};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    font-weight: ${({ theme }) => theme.fontWeights.medium};
    color: ${({ theme }) => theme.colors.primary};
    flex-shrink: 0;
  }
`;

export const CharacterRoleText = styled.p`
  margin: 2px 0 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.teal};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const ProgressBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const ProgressLabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;

  span {
    color: ${({ theme }) => theme.colors.muted};
  }

  strong {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-variant-numeric: tabular-nums;
    font-weight: ${({ theme }) => theme.fontWeights.medium};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const ProgressTrack = styled.div`
  height: 6px;
  width: 100%;
  overflow: hidden;
  border-radius: 9999px;
  background: ${({ theme }) => theme.colors.panel3};
`;

export const ProgressFill = styled.div<{ $percent: number; $variant?: 'gradient' | 'cyan' }>`
  height: 100%;
  width: ${({ $percent }) => `${Math.max(0, Math.min(100, $percent))}%`};
  border-radius: 9999px;
  transition: width 300ms ease;
  ${({ $variant, theme }) =>
    $variant === 'cyan'
      ? css`
          background: ${theme.colors.teal};
        `
      : css`
          background: ${theme.gradients.affinityBar};
        `}
`;

export const NoteQuote = styled.p`
  margin: 0;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  padding: 8px 12px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSoft};
`;

export const StatCard = styled.div`
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  small {
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.subtle};
    line-height: 1.45;
  }
`;

export const MemoryItem = styled.div`
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  padding: 10px 12px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.textSoft};
  line-height: 1.55;
`;

export const RegionTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;

  strong {
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const ResetConfirmText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  line-height: 1.65;
  color: ${({ theme }) => theme.colors.textSoft};
`;

export const ResetModalActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  width: 100%;
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    > button {
      flex: 1 1 0;
    }
  }
`;

export const CenteredStateBox = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

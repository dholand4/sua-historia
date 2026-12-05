import styled from 'styled-components';

export const StudioStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${({ theme }) => theme.media.mobile} {
    gap: 18px;
  }
`;

export const StudioSummaryBand = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  padding-bottom: 20px;

  ${({ theme }) => theme.media.mobile} {
    gap: 12px;
    padding-bottom: 14px;
  }
`;

export const StudioIntro = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 620px;

  h2 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 24px;
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    letter-spacing: -0.02em;
    color: ${({ theme }) => theme.colors.textWhite};
  }

  p {
    margin: 0;
    font-size: ${({ theme }) => theme.fontSizes.base}px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export const StudioEyebrowRow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.primary};
`;

export const StudioStatsStrip = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  flex-shrink: 0;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    justify-content: space-between;
    gap: 12px;
  }
`;

export const StatCounter = styled.div<{ $accent?: 'primary' | 'purple' }>`
  span {
    display: block;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.muted};
  }

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 18px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    font-variant-numeric: tabular-nums;
    color: ${({ $accent, theme }) =>
      $accent === 'primary'
        ? theme.colors.primary
        : $accent === 'purple'
          ? theme.colors.purple
          : theme.colors.textWhite};
  }
`;

export const StatDivider = styled.div`
  width: 1px;
  height: 32px;
  background: ${({ theme }) => theme.colors.border};
`;

export const StudioToolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

export const FilterGroup = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  padding: 4px;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const FilterTabBtn = styled.button<{ $active: boolean }>`
  appearance: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ $active, theme }) =>
    $active ? theme.fontWeights.semibold : theme.fontWeights.medium};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainer : 'transparent'};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainerText : theme.colors.textSoft};
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ $active, theme }) =>
      $active ? theme.colors.tonalContainerText : theme.colors.textWhite};
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 36px;
  }
`;

export const StudioSearchInput = styled.input`
  width: 280px;
  max-width: 100%;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  color: ${({ theme }) => theme.colors.text};
  padding: 8px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.subtle};
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.panel3};
  }

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    font-size: 16px;
    min-height: 42px;
  }
`;

export const StoriesGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

export const StudioStoryCard = styled.article`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  padding: 18px 20px;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.borderStrong};
  }

  ${({ theme }) => theme.media.tablet} {
    flex-direction: column;
    align-items: stretch;
  }

  ${({ theme }) => theme.media.mobile} {
    padding: 14px;
    gap: 14px;
  }
`;

export const StoryRowLeft = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
  min-width: 0;
  flex: 1;
`;

export const StudioCardCover = styled.img`
  width: 78px;
  height: 108px;
  object-fit: cover;
  object-position: top;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  flex-shrink: 0;
`;

export const StudioCoverFallback = styled.div`
  width: 78px;
  height: 108px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.gradients.coverFallback};
  color: ${({ theme }) => theme.colors.teal};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const StudioCardInfo = styled.div`
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;

  h2 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 18px;
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.textWhite};
    line-height: 1.3;
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.colors.muted};
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    line-height: 1.55;
  }
`;

export const StudioCardTop = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

export const StudioCardActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  flex-shrink: 0;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;

    > button {
      flex: 1 1 auto;
    }
  }
`;

export const EmptyStudio = styled.div`
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  padding: 56px 24px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: rgba(30, 31, 32, 0.7);
  text-align: center;
  display: grid;
  gap: 12px;
  justify-items: center;
`;

/* ── Editor Stepper & Form Controls (AniStage TitleCreator) ── */
export const StepperNav = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  margin-bottom: 20px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  max-width: 100%;

  &::-webkit-scrollbar {
    display: none;
  }

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    margin-bottom: 14px;
  }
`;

export const StepPill = styled.button<{ $active: boolean }>`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 7px 12px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ $active, theme }) =>
    $active ? theme.fontWeights.semibold : theme.fontWeights.medium};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainer : 'transparent'};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainerText : theme.colors.textSoft};
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};
  flex-shrink: 0;

  &:hover {
    color: ${({ $active, theme }) =>
      $active ? theme.colors.tonalContainerText : theme.colors.textWhite};
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 36px;
  }
`;

export const StepChevron = styled.span`
  color: ${({ theme }) => theme.colors.subtle};
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  flex-shrink: 0;
  user-select: none;
`;

export const RequiredMark = styled.span`
  color: ${({ theme }) => theme.colors.red};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
`;

export const EditorCanvas = styled.div`
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  display: grid;
  gap: 22px;
`;

export const FieldBlock = styled.div`
  display: grid;
  gap: 8px;
`;

export const FieldTitle = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.text};
`;

export const FieldHeading = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text};
`;

export const FieldHelp = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.muted};
  line-height: 1.5;
`;

export const InputShell = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 0 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ theme }) => theme.colors.inputBg};
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const BigInput = styled.input`
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  padding: 10px 0;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.dim};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 16px;
  }
`;

export const StandaloneInput = styled.input`
  width: 100%;
  min-height: 42px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 9px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  outline: none;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.dim};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 16px;
    min-height: 44px;
  }
`;

export const StandaloneSelect = styled.select`
  width: 100%;
  min-height: 42px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 9px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 16px;
    min-height: 44px;
  }
`;

export const TextareaShell = styled.div`
  display: grid;
  gap: 8px;
  padding: 12px 16px 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ theme }) => theme.colors.inputBg};
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const BigTextarea = styled.textarea<{ $minHeight?: number }>`
  width: 100%;
  min-height: ${({ $minHeight }) => $minHeight ?? 110}px;
  resize: vertical;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  line-height: 1.65;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.dim};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 16px;
  }
`;

export const CardTextarea = styled.textarea<{ $minHeight?: number }>`
  width: 100%;
  min-height: ${({ $minHeight }) => $minHeight ?? 96}px;
  resize: vertical;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 10px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  line-height: 1.6;
  outline: none;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.dim};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 16px;
  }
`;

export const TextareaFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.subtle};
`;

export const CharCounter = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.subtle};
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
`;

export const CoverUploadRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.md}px;
  flex-wrap: wrap;
`;

export const CoverPreviewBox = styled.img`
  width: 112px;
  height: 152px;
  object-fit: cover;
  object-position: top;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
`;

export const CoverActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs}px;
  flex-wrap: wrap;
`;

export const HiddenFileInput = styled.input`
  display: none;
`;

export const QuickChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const QuickChip = styled.button<{ $active: boolean }>`
  appearance: none;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px 12px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ $active, theme }) =>
    $active ? theme.fontWeights.semibold : theme.fontWeights.medium};
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.primary : theme.colors.border)};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainer : theme.colors.background};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainerText : theme.colors.textSoft};
  transition:
    background ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: rgba(168, 199, 250, 0.55);
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const SectionTopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  flex-wrap: wrap;
`;

export const ItemCard = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ theme }) => theme.colors.panel};
  padding: 18px;
  display: grid;
  gap: 14px;
`;

export const ItemCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  flex-wrap: wrap;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 15px;
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const GridTwo = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.sm}px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

export const GridThree = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.sm}px;

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const StatsNumberGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.sm}px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

export const SmallLabel = styled.label`
  display: grid;
  gap: 6px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.text};
`;

export const AddInlineRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.4fr auto;
  gap: ${({ theme }) => theme.spacing.xs}px;
  align-items: center;

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const RuleList = styled.div`
  display: grid;
  gap: 10px;
`;

export const RuleRowCard = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  gap: ${({ theme }) => theme.spacing.xs}px;
  align-items: center;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel};

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const EmptySectionBox = styled.div`
  padding: 24px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: rgba(19, 19, 20, 0.5);
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  text-align: center;
`;

export const FooterStatus = styled.div`
  flex: 1;
  min-width: 180px;
`;

export const FooterNavButtons = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs}px;
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    justify-content: space-between;
  }
`;

export const Feedback = styled.p<{ $error?: boolean }>`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ $error, theme }) => ($error ? theme.colors.red : theme.colors.primary)};
`;

export const LegalHint = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.subtle};
`;

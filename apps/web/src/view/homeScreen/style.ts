import styled from 'styled-components';

export const HeaderSearchRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    flex-wrap: nowrap;
    gap: 8px;
  }
`;

export const SearchWrap = styled.div`
  position: relative;
  flex: 1;
  min-width: 220px;
  max-width: 560px;

  ${({ theme }) => theme.media.mobile} {
    min-width: 0;
    max-width: none;
  }
`;

export const SearchIconBox = styled.span`
  pointer-events: none;
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.subtle};
  display: inline-flex;
`;

export const SearchInput = styled.input`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.panel2};
  color: ${({ theme }) => theme.colors.text};
  padding: 10px 36px 10px 40px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  outline: none;
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background ${({ theme }) => theme.transitions.fast};

  &::placeholder {
    color: ${({ theme }) => theme.colors.subtle};
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.panel3};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 16px;
    min-height: 40px;
    padding: 8px 34px 8px 38px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
  }
`;

export const SearchClearBtn = styled.button`
  appearance: none;
  border: 0;
  background: transparent;
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.muted};
  padding: 4px;
  display: inline-flex;

  &:hover {
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const PersonaPill = styled.button`
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.panel2};
  color: ${({ theme }) => theme.colors.textSoft};
  padding: 8px 12px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};

  strong {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
  }

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
    border-color: ${({ theme }) => theme.colors.primary}66;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 40px;
    padding: 8px 11px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
    max-width: 132px;
    flex-shrink: 0;

    span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
`;

export const TagFilterBar = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  padding-bottom: 2px;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const FilterPill = styled.button<{ $active: boolean }>`
  appearance: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px 12px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ $active, theme }) =>
    $active ? theme.fontWeights.semibold : theme.fontWeights.medium};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainer : theme.colors.panel2};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.tonalContainerText : theme.colors.textSoft};
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ $active, theme }) =>
      $active ? theme.colors.tonalContainer : theme.colors.panel3};
    color: ${({ $active, theme }) =>
      $active ? theme.colors.tonalContainerText : theme.colors.textWhite};
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 34px;
    padding: 6px 13px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
  }
`;

export const PageStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;

  ${({ theme }) => theme.media.mobile} {
    gap: 22px;
  }
`;

export const ErrorAlert = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid rgba(242, 139, 130, 0.4);
  background: rgba(242, 139, 130, 0.12);
  color: ${({ theme }) => theme.colors.red};
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
`;

/* ── Gemini Spotlight Hero Carousel (AniStage) ── */
export const HeroSection = styled.section`
  position: relative;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
`;

export const HeroStage = styled.div`
  position: relative;
  min-height: 320px;
  display: flex;
  align-items: flex-end;
  background: ${({ theme }) => theme.gradients.coverFallback};

  ${({ theme }) => theme.media.mobile} {
    min-height: 230px;
  }
`;

export const HeroBackdropImg = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  filter: blur(28px);
  transform: scale(1.1);
  opacity: 0.35;
`;

export const HeroGradientV = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    ${({ theme }) => theme.colors.background} 0%,
    rgba(19, 19, 20, 0.8) 55%,
    rgba(19, 19, 20, 0.4) 100%
  );
`;

export const HeroGradientH = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to right,
    rgba(19, 19, 20, 0.92) 0%,
    rgba(19, 19, 20, 0.55) 55%,
    transparent 100%
  );
`;

export const HeroArrows = styled.div`
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const HeroArrowBtn = styled.button`
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  color: ${({ theme }) => theme.colors.text};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 6px;
  display: inline-flex;

  &:hover {
    background: rgba(0, 0, 0, 0.85);
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const HeroContent = styled.div`
  position: relative;
  z-index: 10;
  width: 100%;
  padding: 28px 32px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;

  ${({ theme }) => theme.media.tablet} {
    flex-direction: column;
    align-items: flex-start;
    padding: 22px 20px;
  }

  ${({ theme }) => theme.media.mobile} {
    padding: 16px;
    gap: 14px;
  }
`;

export const HeroMainLeft = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 20px;
  min-width: 0;
  flex: 1;

  ${({ theme }) => theme.media.mobile} {
    align-items: flex-start;
    gap: 12px;
    width: 100%;
  }
`;

export const HeroPoster = styled.div`
  width: 152px;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: ${({ theme }) => theme.colors.background};
  box-shadow: ${({ theme }) => theme.shadows.card};
  flex-shrink: 0;
  cursor: pointer;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top;
  }

  ${({ theme }) => theme.media.mobile} {
    width: 84px;
    border-radius: ${({ theme }) => theme.radii.md}px;
  }
`;

export const HeroInfo = styled.div`
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  flex: 1;

  ${({ theme }) => theme.media.mobile} {
    gap: 8px;
  }
`;

export const HeroTagLine = styled.p`
  margin: 0;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.teal};

  ${({ theme }) => theme.media.mobile} {
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    gap: 6px;
  }
`;

export const HeroTitle = styled.h2`
  margin: 0;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: clamp(24px, 3vw, 36px);
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: ${({ theme }) => theme.colors.textWhite};

  ${({ theme }) => theme.media.mobile} {
    font-size: 20px;
  }
`;

export const HeroSynopsis = styled.p`
  margin: 0;
  font-size: 14.5px;
  line-height: 1.65;
  color: ${({ theme }) => theme.colors.textSoft};
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;

  ${({ theme }) => theme.media.mobile} {
    font-size: 13px;
    line-height: 1.5;
    -webkit-line-clamp: 2;
  }
`;

export const HeroActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding-top: 4px;

  ${({ theme }) => theme.media.mobile} {
    gap: 8px;
  }
`;

export const HeroPrimaryBtn = styled.button`
  appearance: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.primaryContrast};
  padding: 10px 20px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.primaryLight};
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 38px;
    padding: 8px 14px;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
  }
`;

export const HeroSecondaryBtn = styled.button`
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: rgba(30, 31, 32, 0.8);
  backdrop-filter: blur(12px);
  color: ${({ theme }) => theme.colors.text};
  padding: 10px 16px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  white-space: nowrap;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 38px;
    padding: 8px 13px;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
  }
`;

export const CastStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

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

export const CastChip = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  padding: 6px 10px;
`;

export const CastInitial = styled.span`
  width: 28px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  flex-shrink: 0;
`;

export const CastMeta = styled.div`
  max-width: 110px;

  strong {
    display: block;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.textWhite};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  small {
    display: block;
    font-size: 10px;
    color: ${({ theme }) => theme.colors.prose};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

/* ── Shelf Section & 4-Column Poster Cards (AniStage) ── */
export const ShelfSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const ShelfHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  h2 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: ${({ theme }) => theme.fontSizes.xl}px;
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.textWhite};
  }

  span {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.colors.prose};
  }
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;

  ${({ theme }) => theme.media.laptop} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
`;

export const StoryCard = styled.article`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: rgba(168, 199, 250, 0.45);
  }
`;

export const PosterArea = styled.div`
  position: relative;
  aspect-ratio: 4 / 5;
  width: 100%;
  overflow: hidden;
  background: ${({ theme }) => theme.gradients.coverFallback};
  cursor: pointer;

  &:hover img {
    transform: scale(1.03);
  }
`;

export const PosterImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  transition: transform 300ms ease;
`;

export const PosterFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 72px;
  opacity: 0.35;
`;

export const PosterScrim = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    ${({ theme }) => theme.colors.panel2} 0%,
    rgba(30, 31, 32, 0.45) 45%,
    rgba(0, 0, 0, 0.15) 100%
  );
`;

export const PosterTopBtn = styled.button`
  appearance: none;
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(19, 19, 20, 0.65);
  backdrop-filter: blur(8px);
  color: ${({ theme }) => theme.colors.text};
  padding: 7px 10px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.panel3};
    color: ${({ theme }) => theme.colors.textWhite};
  }

  ${({ theme }) => theme.media.mobile} {
    top: 8px;
    right: 8px;
    padding: 5px 9px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
  }
`;

export const PosterOverlay = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  ${({ theme }) => theme.media.mobile} {
    padding: 10px;
    gap: 4px;
  }
`;

export const PosterMetaTags = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.teal};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  span {
    margin-left: 6px;
    font-family: ${({ theme }) => theme.fonts.mono};
    color: ${({ theme }) => theme.colors.primary};
  }
`;

export const StoryTitle = styled.h3`
  margin: 0;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg}px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.textWhite};
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color ${({ theme }) => theme.transitions.fast};

  ${StoryCard}:hover & {
    color: ${({ theme }) => theme.colors.primary};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 14px;
    line-height: 1.25;
  }
`;

export const StorySubtitle = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.muted};
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  ${({ theme }) => theme.media.mobile} {
    display: none;
  }
`;

export const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel};
  padding: 12px 14px;

  ${({ theme }) => theme.media.mobile} {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    padding: 8px 10px;
  }
`;

export const AuthorSpan = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.muted};

  span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const CardFooterBtns = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;

    > button:last-child {
      flex: 1;
      justify-content: center;
    }
  }
`;

export const FooterMiniBtn = styled.button`
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.textSoft};
  padding: 6px 9px;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.secondaryHover};
    color: ${({ theme }) => theme.colors.textWhite};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 34px;
    padding: 6px 10px;
  }
`;

export const CardPlayBtn = styled.button`
  appearance: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.primaryContrast};
  padding: 6px 12px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.primaryLight};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 34px;
    padding: 6px 10px;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
  }
`;

export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 10px;
  padding: 56px 24px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  background: rgba(30, 31, 32, 0.7);
  color: ${({ theme }) => theme.colors.muted};

  h3 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 18px;
    color: ${({ theme }) => theme.colors.textWhite};
  }

  p {
    margin: 0;
    max-width: 440px;
    font-size: ${({ theme }) => theme.fontSizes.base}px;
  }
`;

/* ── Story Detail Preview Modal (AniStage) ── */
export const DetailBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const DetailHero = styled.div`
  display: flex;
  gap: 18px;
  align-items: flex-end;

  ${({ theme }) => theme.media.mobile} {
    flex-direction: column;
    align-items: flex-start;
  }
`;

export const DetailCover = styled.img`
  width: 120px;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  object-position: top;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  flex-shrink: 0;
`;

export const DetailSummary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  flex: 1;

  p {
    margin: 0;
    font-size: ${({ theme }) => theme.fontSizes.base}px;
    color: ${({ theme }) => theme.colors.textSoft};
    line-height: 1.65;
  }
`;

export const DetailSectionTitle = styled.h3`
  margin: 0 0 8px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.prose};
`;

export const DetailCastGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: 1fr;
  }
`;

export const DetailCastCard = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  padding: 12px;

  strong {
    display: block;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.textWhite};
  }

  em {
    display: block;
    font-style: normal;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.teal};
  }

  p {
    margin: 4px 0 0;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
    color: ${({ theme }) => theme.colors.muted};
    line-height: 1.5;
  }
`;

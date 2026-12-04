// Design tokens 100% alinhados ao visual Material 3 Dark × Gemini Spectrum do AniStage
export const breakpoints = {
  mobile: 560,
  tablet: 820,
  laptop: 1100,
  desktop: 1280,
} as const;

const media = {
  mobile: `@media (max-width: ${breakpoints.mobile}px)`,
  tablet: `@media (max-width: ${breakpoints.tablet}px)`,
  laptop: `@media (max-width: ${breakpoints.laptop}px)`,
  desktop: `@media (min-width: ${breakpoints.desktop}px)`,
} as const;

const SANS_STACK = "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, sans-serif";
const DISPLAY_STACK = "'Outfit', ui-sans-serif, system-ui, -apple-system, sans-serif";
const MONO_STACK = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

export const theme = {
  colors: {
    // Superfícies Material 3 Dark (AniStage)
    background: '#131314',
    sidebar: '#1E1F20',
    panel: '#1B1C1D',
    panel2: '#1E1F20',
    panel3: '#282A2C',
    inputBg: '#131314',

    // Bordas e divisores
    line: '#333537',
    border: '#333537',
    borderStrong: '#444746',
    inputBorder: '#333537',
    keyBg: '#282A2C',

    // Tipografia
    text: '#E3E3E3',
    textWhite: '#FFFFFF',
    textSoft: '#C4C7C5',
    muted: '#9AA0A6',
    subtle: '#8E918F',
    dim: '#68686D',
    prose: '#8E8E93',

    // Gemini Spectrum & Material 3 Tonal Primary
    primary: '#A8C7FA',
    primaryLight: '#C2E7FF',
    primaryContrast: '#062E6F',
    tonalContainer: '#004A77',
    tonalContainerText: '#C2E7FF',
    geminiBlue: '#4C8BF5',
    label: '#A8C7FA',

    // Secundários e estados
    secondary: '#282A2C',
    secondaryHover: '#333537',

    // Acentos semânticos (AniStage Gemini Spectrum)
    teal: '#7FCFFF',
    cyan: '#7FCFFF',
    purple: '#C58AF9',
    gold: '#FCD34D',
    goldLine: '#FCD34D55',
    red: '#F28B82',
    green: '#7FCFFF',
    overlay: 'rgba(0, 0, 0, 0.75)',
  },
  gradients: {
    ambientBackdrop:
      'radial-gradient(60% 45% at 15% 0%, rgba(76, 139, 245, 0.08) 0%, transparent 70%), radial-gradient(50% 40% at 85% 0%, rgba(155, 114, 203, 0.07) 0%, transparent 72%)',
    shimmer:
      'linear-gradient(90deg, #4C8BF5 0%, #9B72CB 33%, #D96570 66%, #4C8BF5 100%)',
    textSpectrum: 'linear-gradient(90deg, #A8C7FA 0%, #C58AF9 52%, #F28B82 100%)',
    coverFallback: 'linear-gradient(135deg, #1B1C1D 0%, rgba(0, 74, 119, 0.35) 55%, #131314 100%)',
    affinityBar: 'linear-gradient(90deg, #4C8BF5 0%, #C58AF9 100%)',
  },
  fonts: {
    body: SANS_STACK,
    heading: DISPLAY_STACK,
    mono: MONO_STACK,
  },
  fontSizes: {
    xs: 11,
    sm: 12,
    md: 13,
    base: 14,
    lg: 16,
    xl: 20,
    xxl: 32,
  },
  fontWeights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    heavy: 700,
  },
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 44,
  },
  radii: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    pill: 9999,
  },
  shadows: {
    card: '0 20px 50px rgba(0, 0, 0, 0.55)',
    drawer: '0 16px 48px rgba(0, 0, 0, 0.65)',
    cta: '0 1px 10px rgba(168, 199, 250, 0.16)',
    composer: '0 0 0 1px rgba(168, 199, 250, 0.22), 0 10px 28px rgba(76, 139, 245, 0.12)',
  },
  transitions: {
    fast: '150ms cubic-bezier(0.16, 1, 0.3, 1)',
  },
  layout: {
    sidebarWidth: 252,
    sidebarCollapsedWidth: 68,
    containerMaxWidth: 1280,
    chatMaxWidth: 740,
  },
  breakpoints,
  media,
} as const;

export type ThemeType = typeof theme;

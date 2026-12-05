import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html {
    scroll-behavior: smooth;
    -webkit-text-size-adjust: 100%;
    -webkit-tap-highlight-color: transparent;
    overscroll-behavior-y: none;
    color-scheme: dark;
    background-color: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.fonts.body};
  }

  body {
    margin: 0;
    min-height: 100dvh;
    overscroll-behavior-y: none;
    overflow-x: clip;
    background-color: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: ${({ theme }) => theme.fontSizes.base}px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1, h2, h3 {
    font-family: ${({ theme }) => theme.fonts.heading};
  }

  button, input, textarea, select {
    font: inherit;
    touch-action: manipulation;
  }
  a {
    touch-action: manipulation;
  }
  button { cursor: pointer; }
  img, svg { display: block; max-width: 100%; }

  a {
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: none;
  }

  ::selection {
    background: rgba(168, 199, 250, 0.25);
    color: ${({ theme }) => theme.colors.textWhite};
  }

  /* Subtle Gemini-tinted scrollbar (AniStage) */
  * {
    scrollbar-width: thin;
    scrollbar-color: rgba(168, 199, 250, 0.16) transparent;
  }

  *::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  *::-webkit-scrollbar-track {
    background: transparent;
  }

  *::-webkit-scrollbar-thumb {
    background: rgba(168, 199, 250, 0.16);
    border-radius: 9999px;
  }

  *::-webkit-scrollbar-thumb:hover {
    background: rgba(168, 199, 250, 0.34);
  }

  /* Material 3 Gemini Slider Track + Tonal Thumb */
  input[type="range"].ooc-slider {
    -webkit-appearance: none;
    appearance: none;
    height: 6px;
    border-radius: 9999px;
    background: linear-gradient(
      to right,
      ${({ theme }) => theme.colors.geminiBlue} 0%,
      ${({ theme }) => theme.colors.primary} var(--slider-fill, 50%),
      ${({ theme }) => theme.colors.border} var(--slider-fill, 50%),
      ${({ theme }) => theme.colors.border} 100%
    );
    outline: none;
    cursor: pointer;
  }

  input[type="range"].ooc-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 9999px;
    background: ${({ theme }) => theme.colors.primaryLight};
    border: 2px solid ${({ theme }) => theme.colors.primaryContrast};
    box-shadow: 0 1px 6px rgba(76, 139, 245, 0.45);
    transition: transform ${({ theme }) => theme.transitions.fast};
    cursor: pointer;
  }

  input[type="range"].ooc-slider::-webkit-slider-thumb:hover {
    transform: scale(1.12);
  }

  input[type="range"].ooc-slider::-moz-range-thumb {
    width: 18px;
    height: 18px;
    border: 2px solid ${({ theme }) => theme.colors.primaryContrast};
    border-radius: 9999px;
    background: ${({ theme }) => theme.colors.primaryLight};
    box-shadow: 0 1px 6px rgba(76, 139, 245, 0.45);
    cursor: pointer;
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

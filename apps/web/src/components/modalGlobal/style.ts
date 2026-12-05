import styled, { css } from 'styled-components';

export const Backdrop = styled.div<{ $size?: 'compact' | 'default' | 'wide' }>`
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.colors.overlay};
  backdrop-filter: blur(6px);
  z-index: 50;
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.spacing.md}px;

  ${({ theme }) => theme.media.mobile} {
    padding: 0;
    align-items: ${({ $size }) => ($size === 'wide' ? 'stretch' : 'end')};
  }
`;

export const Dialog = styled.section<{ $size?: 'compact' | 'default' | 'wide' }>`
  width: 100%;
  max-width: ${({ $size }) =>
    $size === 'compact' ? '500px' : $size === 'wide' ? '1080px' : '720px'};
  height: ${({ $size }) => ($size === 'wide' ? 'min(90vh, 880px)' : 'auto')};
  max-height: 92vh;
  background: ${({ theme }) => theme.colors.panel2};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  box-shadow: ${({ theme }) => theme.shadows.card};
  display: flex;
  flex-direction: column;
  overflow: hidden;

  ${({ theme }) => theme.media.mobile} {
    ${({ $size, theme }) =>
      $size === 'wide'
        ? css`
            height: 100dvh;
            max-height: 100dvh;
            border-radius: 0;
            border: 0;
          `
        : css`
            height: auto;
            max-height: 90dvh;
            border-radius: ${theme.radii.xl}px ${theme.radii.xl}px 0 0;
            border-left: 0;
            border-right: 0;
            border-bottom: 0;
          `}
  }
`;

export const SheetHandle = styled.div`
  display: none;

  ${({ theme }) => theme.media.mobile} {
    display: block;
    width: 38px;
    height: 4px;
    border-radius: ${({ theme }) => theme.radii.pill}px;
    background: rgba(255, 255, 255, 0.22);
    margin: 8px auto 0;
    flex-shrink: 0;
  }
`;

export const Header = styled.header<{ $wide?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.lg}px;
  background: ${({ theme }) => theme.colors.panel};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    padding: ${({ $wide }) =>
        $wide ? 'calc(12px + env(safe-area-inset-top, 0px))' : '12px'}
      16px 12px;
  }
`;

export const TitleGroup = styled.div`
  min-width: 0;
  flex: 1;

  h2 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: ${({ theme }) => theme.fontSizes.lg}px;
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    color: ${({ theme }) => theme.colors.textWhite};
  }

  p {
    margin: 2px 0 0;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs}px;
  flex-wrap: wrap;
`;

export const Body = styled.div`
  padding: ${({ theme }) => theme.spacing.lg}px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  flex: 1;

  ${({ theme }) => theme.media.mobile} {
    padding: ${({ theme }) => theme.spacing.md}px;
  }
`;

export const Footer = styled.footer`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.sm + 2}px ${({ theme }) => theme.spacing.lg}px;
  background: ${({ theme }) => theme.colors.panel};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px));
    gap: 8px;

    > button {
      flex: 1 1 0;
    }
  }
`;

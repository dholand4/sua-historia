import styled from 'styled-components';

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.colors.overlay};
  backdrop-filter: blur(6px);
  z-index: 50;
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.spacing.md}px;

  ${({ theme }) => theme.media.mobile} {
    padding: ${({ theme }) => theme.spacing.xs}px;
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
    height: auto;
    max-height: 95vh;
    border-radius: ${({ theme }) => theme.radii.md}px;
  }
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.lg}px;
  background: ${({ theme }) => theme.colors.panel};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  flex-wrap: wrap;
`;

export const TitleGroup = styled.div`
  min-width: 0;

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
    padding: ${({ theme }) => theme.spacing.sm}px ${({ theme }) => theme.spacing.md}px;
  }
`;

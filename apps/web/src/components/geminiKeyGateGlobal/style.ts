import styled from 'styled-components';

export const GateViewport = styled.main`
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: calc(${({ theme }) => theme.spacing.md}px + env(safe-area-inset-top, 0px))
    ${({ theme }) => theme.spacing.md}px
    calc(${({ theme }) => theme.spacing.md}px + env(safe-area-inset-bottom, 0px));
  background-color: ${({ theme }) => theme.colors.background};
  background-image: ${({ theme }) => theme.gradients.ambientBackdrop};
`;

export const GateCard = styled.section`
  width: 100%;
  max-width: 480px;
  background: ${({ theme }) => theme.colors.panel2};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  box-shadow: ${({ theme }) => theme.shadows.card};
  overflow: hidden;
`;

export const GateHeader = styled.header`
  padding: 22px 24px;
  background: ${({ theme }) => theme.colors.panel};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  gap: 14px;
`;

export const GateIconBox = styled.span`
  width: 44px;
  height: 44px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid rgba(168, 199, 250, 0.35);
  background: ${({ theme }) => theme.colors.tonalContainer};
  color: ${({ theme }) => theme.colors.tonalContainerText};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const GateHeaderText = styled.div`
  display: grid;
  gap: 3px;

  h1 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 19px;
    color: ${({ theme }) => theme.colors.textWhite};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
  }

  p {
    margin: 0;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export const GateForm = styled.form`
  padding: 24px;
  display: grid;
  gap: 16px;
`;

export const GateInfoBox = styled.div`
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.textSoft};
  line-height: 1.55;
  display: grid;
  gap: 8px;
`;

export const GateExternalLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.primary};

  &:hover {
    color: ${({ theme }) => theme.colors.primaryLight};
    text-decoration: underline;
  }
`;

export const GateField = styled.div`
  display: grid;
  gap: 6px;
`;

export const GateLabel = styled.label`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text};
`;

export const GateInput = styled.input`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 11px 14px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  outline: none;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &::placeholder {
    color: ${({ theme }) => theme.colors.dim};
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 16px;
    min-height: 46px;
  }
`;

export const GateError = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.red};
  padding: 10px 14px;
  border: 1px solid rgba(242, 139, 130, 0.45);
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: rgba(242, 139, 130, 0.12);
`;

export const GateActions = styled.div`
  display: grid;
  gap: 10px;
`;

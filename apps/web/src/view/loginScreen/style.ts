import styled from 'styled-components';

export const LoginViewport = styled.main`
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: calc(${({ theme }) => theme.spacing.md}px + env(safe-area-inset-top, 0px))
    ${({ theme }) => theme.spacing.md}px
    calc(${({ theme }) => theme.spacing.md}px + env(safe-area-inset-bottom, 0px));
  background-color: ${({ theme }) => theme.colors.background};
  background-image: ${({ theme }) => theme.gradients.ambientBackdrop};
`;

export const LoginCard = styled.section`
  width: 100%;
  max-width: 440px;
  background: ${({ theme }) => theme.colors.panel2};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  box-shadow: ${({ theme }) => theme.shadows.card};
  overflow: hidden;
`;

export const LoginHeader = styled.header`
  padding: 22px 24px;
  background: ${({ theme }) => theme.colors.panel};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  gap: 14px;
`;

export const LoginBrandImg = styled.img`
  width: 42px;
  height: 42px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  object-fit: cover;
  flex-shrink: 0;
`;

export const LoginHeaderText = styled.div`
  display: grid;
  gap: 3px;

  h1 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 20px;
    color: ${({ theme }) => theme.colors.textWhite};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
    letter-spacing: -0.02em;
  }

  p {
    margin: 0;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export const LoginForm = styled.form`
  padding: 20px 24px 24px;
  display: grid;
  gap: 16px;
`;

export const ModeTabRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  margin: 16px 24px 0;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
`;

export const ModeTabBtn = styled.button<{ $active: boolean }>`
  appearance: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 8px 12px;
  min-height: 38px;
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

  &:hover {
    color: ${({ $active, theme }) =>
      $active ? theme.colors.tonalContainerText : theme.colors.textWhite};
  }
`;

export const Field = styled.div`
  display: grid;
  gap: 6px;
`;

export const Label = styled.label`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.text};
`;

export const Input = styled.input`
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

export const ErrorText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.red};
  padding: 10px 14px;
  border: 1px solid rgba(242, 139, 130, 0.45);
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: rgba(242, 139, 130, 0.12);
`;

export const StatusBanner = styled.div<{ $full?: boolean }>`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  line-height: 1.5;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid
    ${({ $full }) => ($full ? 'rgba(197, 138, 249, 0.45)' : 'rgba(168, 199, 250, 0.4)')};
  background: ${({ $full }) =>
    $full ? 'rgba(197, 138, 249, 0.12)' : 'rgba(0, 74, 119, 0.28)'};
  color: ${({ $full, theme }) => ($full ? theme.colors.purple : theme.colors.primaryLight)};
`;

export const WaitlistNotice = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  line-height: 1.55;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid rgba(127, 207, 255, 0.45);
  background: rgba(0, 74, 119, 0.35);
  color: ${({ theme }) => theme.colors.primaryLight};
  display: grid;
  gap: 4px;

  strong {
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const HintText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  color: ${({ theme }) => theme.colors.subtle};
  line-height: 1.55;
`;

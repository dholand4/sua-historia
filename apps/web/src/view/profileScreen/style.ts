import styled from 'styled-components';

export const ProfileStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${({ theme }) => theme.media.mobile} {
    gap: 16px;
  }
`;

export const ProfileHeroCard = styled.section`
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.panel2};
  padding: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  ${({ theme }) => theme.media.mobile} {
    padding: 14px;
    gap: 12px;
  }
`;

export const ProfileHeroActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    justify-content: space-between;
  }
`;

export const ProfileSignOutBtn = styled.button`
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid rgba(242, 139, 130, 0.35);
  background: rgba(242, 139, 130, 0.08);
  color: ${({ theme }) => theme.colors.red};
  padding: 8px 12px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: rgba(242, 139, 130, 0.16);
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 38px;
  }
`;

export const ProfileIdentity = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
`;

export const ProfileAvatar = styled.span`
  width: 50px;
  height: 50px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background: ${({ theme }) => theme.colors.panel3};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const ProfileIdentityText = styled.div`
  min-width: 0;

  h2 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 18px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    color: ${({ theme }) => theme.colors.textWhite};
  }

  p {
    margin: 2px 0 0;
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export const EngineBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  padding: 8px 14px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  color: ${({ theme }) => theme.colors.text};

  svg {
    color: ${({ theme }) => theme.colors.teal};
  }
`;

export const TabBar = styled.div`
  display: inline-flex;
  align-self: flex-start;
  gap: 4px;
  padding: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.panel2};
  flex-wrap: wrap;

  ${({ theme }) => theme.media.mobile} {
    width: 100%;
    display: flex;

    > button {
      flex: 1 1 0;
    }
  }
`;

export const TabButton = styled.button<{ $active: boolean }>`
  appearance: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 8px 16px;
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

  ${({ theme }) => theme.media.mobile} {
    min-height: 40px;
    padding: 8px 10px;
    font-size: ${({ theme }) => theme.fontSizes.xs}px;
  }
`;

export const ProfileGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 20px;
  align-items: start;

  ${({ theme }) => theme.media.tablet} {
    grid-template-columns: 1fr;
  }
`;

export const Form = styled.form`
  display: grid;
  gap: 16px;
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
  padding: 10px 14px;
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
    min-height: 44px;
  }
`;

export const Textarea = styled.textarea`
  width: 100%;
  min-height: 96px;
  resize: vertical;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 12px 14px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  line-height: 1.6;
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
  }
`;

export const Select = styled.select`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.text};
  padding: 10px 14px;
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  ${({ theme }) => theme.media.mobile} {
    font-size: 16px;
    min-height: 44px;
  }
`;

export const ToggleList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const CheckboxRow = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;

  input[type='checkbox'] {
    width: 18px;
    height: 18px;
    accent-color: ${({ theme }) => theme.colors.primary};
    cursor: pointer;
    flex-shrink: 0;
  }

  ${({ theme }) => theme.media.mobile} {
    min-height: 48px;
    padding: 12px;
  }
`;

export const SectionHeading = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 18px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  color: ${({ theme }) => theme.colors.textWhite};
  margin: 0 0 16px;
`;

export const CharacterList = styled.div`
  display: grid;
  gap: 12px;
`;

export const CharacterCard = styled.article<{ $active: boolean }>`
  border: 1px solid
    ${({ $active, theme }) => ($active ? 'rgba(168, 199, 250, 0.55)' : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ $active, theme }) =>
    $active ? 'rgba(0, 74, 119, 0.25)' : theme.colors.panel2};
  padding: 16px;
  display: grid;
  gap: 10px;
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background ${({ theme }) => theme.transitions.fast};
`;

export const CharacterTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 16px;
    color: ${({ theme }) => theme.colors.textWhite};
  }
`;

export const CharacterMeta = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.teal};
`;

export const CharacterBio = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  color: ${({ theme }) => theme.colors.muted};
  line-height: 1.6;
`;

export const CharacterActions = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

export const SavedMsg = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.primary};
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`;

export const ApiKeyBox = styled.div`
  display: grid;
  gap: 10px;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ theme }) => theme.colors.background};
`;

export const ApiKeyHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
`;

export const ApiKeyHint = styled.small`
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  line-height: 1.55;
`;

export const EmptyHint = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  padding: 36px 20px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: rgba(30, 31, 32, 0.7);
  text-align: center;
`;

export const AdminUserCard = styled.article`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background: ${({ theme }) => theme.colors.panel2};
  padding: 14px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

export const AdminUserInfo = styled.div`
  min-width: 0;
  display: grid;
  gap: 4px;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 15px;
    color: ${({ theme }) => theme.colors.textWhite};
  }

  span {
    font-size: ${({ theme }) => theme.fontSizes.sm}px;
    color: ${({ theme }) => theme.colors.muted};
    word-break: break-word;
  }
`;

export const AdminBadgesRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
`;

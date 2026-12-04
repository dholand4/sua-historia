import styled from 'styled-components';
import { Link } from 'react-router-dom';

export const Container = styled.main`
  min-height: 100vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 14px;
  text-align: center;
  padding: ${({ theme }) => theme.spacing.md}px;
  background-color: ${({ theme }) => theme.colors.background};
  background-image: ${({ theme }) => theme.gradients.ambientBackdrop};
`;

export const Code = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 64px;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  background: ${({ theme }) => theme.gradients.textSpectrum};
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  line-height: 1;
`;

export const Message = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.fontSizes.base}px;
  margin: 0;
`;

export const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.primaryContrast};
  padding: 10px 20px;
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.primaryLight};
  }
`;

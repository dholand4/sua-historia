import styled, { css } from 'styled-components';
import type { IStyledTagProps } from './types';

export const StyledTag = styled.span<IStyledTagProps>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: 3px 9px;
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.textSoft};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  max-width: 100%;
  white-space: normal;
  word-break: break-word;
  line-height: 1.35;

  ${({ $tone, theme }) =>
    $tone === 'gold' &&
    css`
      color: ${theme.colors.tonalContainerText};
      border-color: ${theme.colors.primary}55;
      background: ${theme.colors.tonalContainer};
    `}

  ${({ $tone, theme }) =>
    $tone === 'teal' &&
    css`
      color: ${theme.colors.teal};
      border-color: ${theme.colors.teal}40;
      background: rgba(127, 207, 255, 0.12);
    `}

  ${({ $tone, theme }) =>
    $tone === 'purple' &&
    css`
      color: ${theme.colors.purple};
      border-color: ${theme.colors.purple}45;
      background: rgba(197, 138, 249, 0.14);
    `}

  ${({ $tone, theme }) =>
    $tone === 'red' &&
    css`
      color: ${theme.colors.red};
      border-color: ${theme.colors.red}55;
      background: rgba(242, 139, 130, 0.14);
    `}
`;

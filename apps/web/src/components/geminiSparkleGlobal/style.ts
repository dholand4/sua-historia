import styled, { css, keyframes } from 'styled-components';

const sparkleSpin = keyframes`
  0% {
    transform: rotate(0deg) scale(1);
  }
  50% {
    transform: rotate(180deg) scale(1.08);
  }
  100% {
    transform: rotate(360deg) scale(1);
  }
`;

export const SparkleSvg = styled.svg<{ $size: number; $animate?: boolean }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  flex-shrink: 0;
  display: inline-block;

  ${({ $animate }) =>
    $animate &&
    css`
      animation: ${sparkleSpin} 2.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    `}
`;

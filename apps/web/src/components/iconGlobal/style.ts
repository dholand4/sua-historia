import styled from 'styled-components';

export const StyledIconSvg = styled.svg<{ $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  flex-shrink: 0;
  display: inline-block;
`;

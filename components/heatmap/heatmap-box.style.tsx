import React from 'react';
import styled, { keyframes } from 'styled-components';
import { Box, Card } from '@mantine/core';

import { COLOR_PALETTE } from '@/shared/constants';

const { lightGreen } = COLOR_PALETTE;

const initialHeatmapBoxAnimation = keyframes`
  from{
    transform: scale(0);
  }
  to{
    transform: scale(1);
  }
`;

export const StyledHeatmapBoxWrapper = styled.div<{ color: string }>`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  background: ${({ color }) => (color ? color : lightGreen)};
`;

export const StyledHeatmapCard = styled(Card)`
  animation: ${initialHeatmapBoxAnimation} 0.5s ease-in;
  cursor: pointer;
  padding: 0;
  height: 80px;
  width: 100%;
  border: 1px solid white;
  @media (max-width: 767px) {
    height: 50px;
  }
`;

export const StyledHeatmapCardInside = styled(Box)`
  @media (max-width: 767px) {
    transform: scale(0.7);
  }
  @media (max-width: 400px) {
    transform: scale(0.5);
  }
`;

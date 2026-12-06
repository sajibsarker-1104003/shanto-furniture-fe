import styled from 'styled-components';
import { Box, BoxProps } from '@mantine/core';
import { Scatter } from 'react-chartjs-2';

import { COLOR_PALETTE } from '@/shared/constants';
const { blue } = COLOR_PALETTE;

interface StyledScatterPlotProps extends BoxProps {
  colorScheme?: 'dark' | 'light' | undefined;
}

export const StyledScatterChart = styled(Scatter)`
  canvas {
    border: 1px solid #fff;
  }
`;

export const StyledVerticalLikelihoodWrapper = styled(Box)<StyledScatterPlotProps>`
  transform: rotate(-90deg);
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
  color: ${(props) => (props.colorScheme === 'dark' ? '#44bdeb' : blue)};
`;

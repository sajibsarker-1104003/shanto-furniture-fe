import styled from 'styled-components';
import { Box, BoxProps, Text } from '@mantine/core';

import { COLOR_PALETTE } from '@/shared/constants';

const { blue } = COLOR_PALETTE;

interface StyledHeatmapProps extends BoxProps {
  colorScheme?: 'dark' | 'light' | undefined;
}

export const StyledHeatmapFactorsText = styled.div<StyledHeatmapProps>`
  font-size: 14px;
  color: ${(props) => (props.colorScheme === 'dark' ? 'inherit' : 'dimgrey')};
  text-align: right;
  padding: 0;
  margin: 0;
`;

export const StyledHeatmapFactorsYWrapper = styled.div`
  display: flex;
  height: 100%;
  align-items: center;
  justify-content: flex-end;
  margin-right: 5px;
`;

export const StyledVerticalLikelihoodWrapper = styled(Box)<StyledHeatmapProps>`
  transform: rotate(-90deg);
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
  color: ${(props) => (props.colorScheme === 'dark' ? '#44bdeb' : blue)};
`;

export const StyledHorizontalConsequencesWrapper = styled.div<StyledHeatmapProps>`
  font-size: 17px;
  color: ${(props) => (props.colorScheme === 'dark' ? '#44bdeb' : blue)};
  padding-left: 110px;
`;

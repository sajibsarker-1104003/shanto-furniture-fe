import { Box, Card, Center, Text, Title } from '@mantine/core';
import {
  StyledHeatmapBoxWrapper,
  StyledHeatmapCard,
  StyledHeatmapCardInside
} from './heatmap-box.style';

export interface IHeatmapBoxProps {
  title: string;
  data: number;
  color: string;
}

export const HeatmapBox = ({ title, data, color }: IHeatmapBoxProps) => {
  return (
    <StyledHeatmapCard>
      <StyledHeatmapBoxWrapper color={color}>
        <StyledHeatmapCardInside>
          <Text size={18} c="black">
            {title}
          </Text>
          <Center>
            <Title order={4} c="black">
              {data}
            </Title>
          </Center>
        </StyledHeatmapCardInside>
      </StyledHeatmapBoxWrapper>
    </StyledHeatmapCard>
  );
};

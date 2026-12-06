import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ScatterDataPoint,
  ChartEvent,
  ActiveElement,
  Chart
} from 'chart.js';

import { Scatter } from 'react-chartjs-2';
import { useAppSelector } from '@/redux/hooks';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Box, Center, Flex, Grid, Text } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons';
import { StyledVerticalLikelihoodWrapper } from '@/components/charts/ScatterChart/ScaatterChart.styles';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ChartDataLabels);

export const CostScatterChart = ({
  datasets,
  verticalLabel,
  horizontalLabel,
  showLabels,
  filterFromScatterplot
}: {
  datasets: any[];
  verticalLabel: string;
  horizontalLabel: string;
  showLabels: boolean;
  filterFromScatterplot: any;
}) => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const updatedDatasets = datasets.map((dataset) => {
    const updatedData = dataset.data.map((dataPoint: any) => ({
      ...dataPoint,
      x: parseInt(dataPoint.potentialDamageCost),
      y: parseInt(dataPoint.mitigationCost)
    }));

    return { ...dataset, data: updatedData };
  });

  const data = { datasets: updatedDatasets };

  let highestValue = 0;

  updatedDatasets.forEach((dataset) => {
    dataset.data.forEach((dataPoint: any) => {
      if (!isNaN(dataPoint.x)) {
        highestValue = Math.max(highestValue, dataPoint.x);
      }
      if (!isNaN(dataPoint.y)) {
        highestValue = Math.max(highestValue, dataPoint.y);
      }
    });
  });

  return (
    <div>
      <Grid columns={35}>
        {showLabels && (
          <Grid.Col span={1}>
            <StyledVerticalLikelihoodWrapper colorScheme={colorScheme}>
              <Flex align="center">
                <Box sx={{ width: 200 }}>
                  <Text align="right">{verticalLabel}</Text>
                </Box>
                <IconArrowRight />
              </Flex>
            </StyledVerticalLikelihoodWrapper>
          </Grid.Col>
        )}
        <Grid.Col span={showLabels ? 34 : 35}>
          <Scatter
            options={{
              onClick: async (event: ChartEvent, elements: ActiveElement[], chart: Chart) => {
                if (elements.length) {
                  const clickedPoint = elements[0];

                  const datasetIndex = clickedPoint.datasetIndex;
                  const index = clickedPoint.index;
                  const dataset = data.datasets[datasetIndex];
                  const clickedDataPoint = dataset.data[index];

                  const filteredArray = data.datasets.reduce((acc, curr) => {
                    const filteredObjects = curr.data.filter(
                      (obj: any) => obj.x === clickedDataPoint.x && obj.y === clickedDataPoint.y
                    );
                    return acc.concat(filteredObjects);
                  }, []);

                  const ids = filteredArray.map(({ id }: any) => id);
                  filterFromScatterplot(ids);
                }
              },
              scales: {
                x: {
                  min: -highestValue,
                  max: highestValue > 0 ? highestValue + 2000 : 10000,
                  ticks: {
                    stepSize: 1000,
                    color: 'grey'
                  },
                  grid: {
                    color: colorScheme === 'dark' ? '#ebecef45' : '#cecece'
                  }
                },
                y: {
                  min: -highestValue,
                  max: highestValue > 0 ? highestValue + 2000 : 10000,
                  ticks: {
                    stepSize: 1000,
                    color: 'grey'
                  },
                  grid: {
                    color: colorScheme === 'dark' ? '#ebecef45' : '#cecece'
                  }
                }
              },
              elements: {
                point: {
                  radius: 5
                }
              },
              plugins: {
                datalabels: {
                  display: false,
                  anchor: 'start',
                  align: 'center',
                  font: {
                    size: 10
                  },
                  formatter: function (value, context) {
                    const dataPoints = context.chart.data.datasets[context.datasetIndex].data;
                    const count = dataPoints.filter((dataPoint) => {
                      const point = dataPoint as ScatterDataPoint;
                      return point.x === value.x && point.y === value.y;
                    }).length;
                    return count;
                  }
                },
                tooltip: {
                  callbacks: {
                    label: function (context) {
                      const { title, x, y } = context.dataset.data[context.dataIndex] as any;
                      const dataPoint = { label: title, x, y };
                      return dataPoint && dataPoint.label
                        ? `${dataPoint.label} (${dataPoint.x}, ${dataPoint.y})`
                        : '';
                    }
                  }
                },
                legend: {
                  fullSize: true,
                  labels: {
                    color: colorScheme === 'dark' ? '#c1c2c5' : 'grey'
                  }
                }
              }
            }}
            data={data}
          />
        </Grid.Col>
      </Grid>
      {showLabels && (
        <Text size={18} color={colorScheme === 'dark' ? '#44bdeb' : 'blue'}>
          <Center mt={10}>
            {horizontalLabel} <IconArrowRight />
          </Center>
        </Text>
      )}
    </div>
  );
};

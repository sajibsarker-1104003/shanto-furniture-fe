import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { radius } from '@mantine/styles/lib/theme/functions/fns/radius/radius';
import { Box } from '@mantine/core';

ChartJS.register(CategoryScale, LinearScale, Title, Tooltip, Legend, ArcElement);

type Props = {};

const PieChart = ({ labels, datasets }: { labels: string[]; datasets: any[] }) => {
  const data: any = {
    labels,
    datasets: datasets
  };
  return (
    <Box sx={{ width: '100%', margin: 'auto' }}>
      <Pie data={data} />
    </Box>
  );
};

export default PieChart;

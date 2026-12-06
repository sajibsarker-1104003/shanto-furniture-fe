import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Text } from '@mantine/core';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

type Props = {};

const ClientHomepageChart = ({ labels }: { labels: string[] }) => {
  // const labels = ['Very Likely','Likely','Neutral',"Unlikely","Very Unlikely"];
  const data: any = {
    labels,
    datasets: [
      {
        label: ['Risk'],
        data: [3, 0, 2, 0, 0],
        backgroundColor: [
          'rgba(5, 254, 233, 0.744)',
          'rgba(255, 99, 132, 0.5)',
          'rgba(254, 204, 5, 0.749)',
          'rgba(15, 199, 132, 0.5)',
          'rgba(25, 49, 132, 0.5)'
        ]
      }
    ]
  };
  return (
    <div style={{ padding: '20px' }}>
      <Bar data={data} />
      <Text align="left" color="dimmed" mt={16} mb={10}>
        Snapshot of risk categories assigned to you:
        <br />
        Total risk: 15, Business risk: 5, Tech risk: 0, Operations risk: 2, Reputation risk: 0, Pure
        risk: 0, Project risk: 0.
      </Text>
    </div>
  );
};

export default ClientHomepageChart;

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useAppSelector } from '@/redux/hooks';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

type Props = {};

const LineChart = ({ labels, datasets }: { labels: string[]; datasets: any[] }) => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const lineChart: any = {
    labels,
    datasets: datasets
  };

  const lineOptions = {
    scales: {
      x: {
        ticks: {
          color: 'grey'
        },
        grid: {
          color: colorScheme === 'dark' ? '#ebecef45' : '#cecece'
        }
      },
      y: {
        ticks: {
          color: 'grey'
        },
        grid: {
          color: colorScheme === 'dark' ? '#ebecef45' : '#cecece'
        }
      }
    },
    plugins: {
      legend: {
        labels: {
          color: colorScheme === 'dark' ? '#c1c2c5' : 'grey'
        }
      },
      datalabels: {
        display: false
      }
    }
  };

  return (
    <div>
      <Line data={lineChart} options={lineOptions} />
    </div>
  );
};

export default LineChart;

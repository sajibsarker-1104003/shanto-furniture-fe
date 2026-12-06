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
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { useAppSelector } from '@/redux/hooks';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ChartDataLabels);

type Props = {};

const BarChart = ({
  labels,
  datasets,
  stacked,
  horizontal,
  options,
  backgroundColor,
  borderColor
}: {
  labels: string[];
  datasets: any[];
  stacked?: boolean;
  horizontal?: boolean;
  options?: any;
  backgroundColor?: string[];
  borderColor?: string[];
}) => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const barData: any = {
    labels,
    datasets: datasets
  };

  const defaultOptions = {};

  const stackedOptions = {
    indexAxis: horizontal ? 'y' : 'x',
    plugins: {
      legend: {
        labels: {
          color: colorScheme === 'dark' ? '#c1c2c5' : 'grey'
        }
      },
      datalabels: {
        display: false
      }
    },
    scales: {
      x: {
        stacked: stacked ? true : false,
        ticks: {
          color: 'grey'
        },
        grid: {
          color: colorScheme === 'dark' ? '#ebecef45' : '#cecece'
        }
      },
      y: {
        stacked: stacked ? true : false,
        min: 0,
        ticks: {
          stepSize: 1,
          color: 'grey'
        },
        grid: {
          color: colorScheme === 'dark' ? '#ebecef45' : '#cecece'
        }
      }
    }
  };

  const barOptions = options ? options : stacked ? stackedOptions : defaultOptions;

  return (
    <div>
      {/*@ts-ignore*/}
      <Bar data={barData} options={options} />
    </div>
  );
};

export default BarChart;

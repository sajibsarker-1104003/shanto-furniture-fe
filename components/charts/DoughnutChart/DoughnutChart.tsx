import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, DoughnutController, ArcElement } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

import { useAppSelector } from '@/redux/hooks';

ChartJS.register(DoughnutController, ArcElement, ChartDataLabels);
const DoughnutChart = ({ labels, datasets }: { labels: string[]; datasets: any[] }) => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const doughnutChart: any = {
    labels,
    datasets: datasets
  };

  const options = {
    plugins: {
      legend: {
        display: true,
        labels: {
          color: colorScheme === 'dark' ? '#c1c2c5' : 'grey'
        }
      },
      datalabels: {
        formatter: function (value: number, context: any) {
          return value;
        },
        display: true,
        color: 'white',
        font: {
          size: 15,
          weight: 'bolder'
        }
      }
    }
  };

  return (
    <div style={{ maxWidth: '688px', margin: '0 auto' }}>
      {/*@ts-ignore*/}
      <Doughnut data={doughnutChart} options={options} />
    </div>
  );
};

export default DoughnutChart;

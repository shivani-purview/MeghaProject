'use client';

import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const PieChart3D = () => {
  const data = {
    labels: ['No Work Front', 'Breakdown', 'Operator Unavailable'],
    datasets: [
      {
        label: 'Excess Fuel',
        data: [45, 35, 20],
        backgroundColor: [
          '#FF7F7F',
          '#928BFF',
          '#32C5DF',
        ],
        borderColor: '#fff',
        borderWidth: 2,
        hoverOffset: 10,
      },
    ],
  };

  const options: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#333',
          font: {
            size: 12,
            weight: 'bold',
          },
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.label}: ${context.raw} L`;
          },
        },
      },
      datalabels: {
        color: 'white',
        font: {
          weight: 'bold' as const,
        },
        formatter: (value, context) => {
          const total = context.dataset.data.reduce((sum: number, val: any) => sum + val, 0);
          const percent = ((value / total) * 100).toFixed(0);
          return `${context.chart.data.labels?.[context.dataIndex]}\n${value} (${percent}%)`;
        },
      },
    },
  };

  return <Pie data={data} options={options} />;
};

export default PieChart3D;

import React from 'react';
import BarChart01 from '../../charts/BarChart01';

// Import utilities
import { getCssVariable } from '../../utils/Utils';

function DashboardCard04() {

  const chartData = {
    // Use proper date strings for the time-series x-axis (MM-DD-YYYY format)
    labels: [
      '01-01-2025',
      '02-01-2025',
      '03-01-2025',
      '04-01-2025',
      '05-01-2025',
      '06-01-2025',
    ],
    datasets: [
      {
        label: 'Occupancy',
        data: [800, 850, 920, 890, 950, 980],
        backgroundColor: getCssVariable('--color-violet-500'),
        hoverBackgroundColor: getCssVariable('--color-violet-600'),
        barPercentage: 0.7,
        categoryPercentage: 0.7,
        borderRadius: 4,
      },
      {
        label: 'Capacity',
        data: [1000, 1000, 1000, 1100, 1100, 1200],
        backgroundColor: getCssVariable('--color-gray-200'),
        hoverBackgroundColor: getCssVariable('--color-gray-300'),
        barPercentage: 0.7,
        categoryPercentage: 0.7,
        borderRadius: 4,
      },
    ],
  };

  return (
    <div className="flex flex-col w-full h-full">
      {/* Chart built with Chart.js 3 */}
      <BarChart01 data={chartData} width={595} height={248} />
    </div>
  );
}

export default DashboardCard04;

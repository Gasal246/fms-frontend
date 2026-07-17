import React from 'react';
import DoughnutChart from '../../charts/DoughnutChart';
import { getCssVariable } from '../../utils/Utils';

/**
 * Occupancy donut chart card.
 *
 * Props:
 *  data – array of { status: string, count: number } from the backend.
 *         Expected statuses: 'Available', 'Occupied', 'Deactive'
 */

// Colour palette per room status label
const STATUS_COLORS = {
  Available: '--color-emerald-500',
  Occupied:  '--color-amber-500',
  Deactive:  '--color-gray-400',
};
const STATUS_HOVER = {
  Available: '--color-emerald-600',
  Occupied:  '--color-amber-600',
  Deactive:  '--color-gray-500',
};

function DashboardCard06({ data }) {
  const breakdown = Array.isArray(data) && data.length > 0
    ? data
    : [
        { status: 'Available', count: 0 },
        { status: 'Occupied',  count: 0 },
        { status: 'Deactive',  count: 0 },
      ];

  const labels = breakdown.map((d) => d.status);
  const counts = breakdown.map((d) => d.count);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Room Status',
        data: counts,
        backgroundColor: labels.map((l) =>
          getCssVariable(STATUS_COLORS[l] || '--color-gray-400')
        ),
        hoverBackgroundColor: labels.map((l) =>
          getCssVariable(STATUS_HOVER[l] || '--color-gray-500')
        ),
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="w-full h-full flex flex-col">
      <DoughnutChart data={chartData} />
    </div>
  );
}

export default DashboardCard06;

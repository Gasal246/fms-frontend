import React from 'react';

function DashboardCard07() {
  const data = [
    { site: 'Al Khail Gate', occupied: 450, vacant: 20, revenue: '$45,000', status: '95%' },
    { site: 'Dubai Hills', occupied: 320, vacant: 12, revenue: '$64,000', status: '96%' },
    { site: 'JVC Apartments', occupied: 120, vacant: 45, revenue: '$18,000', status: '72%' },
    { site: 'Business Bay', occupied: 86, vacant: 4, revenue: '$32,000', status: '95%' },
    { site: 'Marina Tower', occupied: 64, vacant: 2, revenue: '$28,000', status: '97%' },
  ];

  return (
    <div className="flex flex-col w-full">
      <div className="overflow-x-auto">
        <table className="table-auto w-full dark:text-gray-300">
          <thead className="text-xs uppercase text-gray-400 dark:text-gray-500 bg-gray-50/50 dark:bg-gray-700/50 rounded-lg">
            <tr>
              <th className="p-3"><div className="font-semibold text-left">Site / Location</div></th>
              <th className="p-3"><div className="font-semibold text-center">Occupied</div></th>
              <th className="p-3"><div className="font-semibold text-center">Vacant</div></th>
              <th className="p-3"><div className="font-semibold text-center">Revenue</div></th>
              <th className="p-3"><div className="font-semibold text-center">Efficiency</div></th>
            </tr>
          </thead>
          <tbody className="text-sm font-medium divide-y divide-gray-100 dark:divide-gray-700/60">
            {data.map((item, index) => (
              <tr key={index} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors duration-200">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-black text-xs border border-violet-200 dark:border-violet-500/20 shadow-sm">
                      {item.site.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="text-gray-900 dark:text-gray-100 font-bold tracking-tight">{item.site}</div>
                  </div>
                </td>
                <td className="p-4"><div className="text-center font-medium">{item.occupied}</div></td>
                <td className="p-4"><div className="text-center text-red-500 font-medium">{item.vacant}</div></td>
                <td className="p-4"><div className="text-center text-green-600 dark:text-green-400 font-black">{item.revenue}</div></td>
                <td className="p-4">
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-24 bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden border border-gray-200 dark:border-gray-700">
                      <div className="bg-gradient-to-r from-violet-500 to-indigo-500 h-2 rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)]" style={{ width: item.status }}></div>
                    </div>
                    <span className="text-xs font-black text-gray-500">{item.status}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DashboardCard07;

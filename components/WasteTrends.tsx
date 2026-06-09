'use client';

import { AnimatedDualBarChart, type DualBarItem } from '@/components/charts/AnimatedWasteCharts';

interface WasteTrendsProps {
  period: string;
}

export default function WasteTrends({ period }: WasteTrendsProps) {
  const monthlyData: DualBarItem[] = [
    { label: 'Jan', primary: 142000, secondary: 45000 },
    { label: 'Feb', primary: 138000, secondary: 48000 },
    { label: 'Mar', primary: 155000, secondary: 52000 },
    { label: 'Apr', primary: 148000, secondary: 50000 },
    { label: 'May', primary: 162000, secondary: 58000 },
    { label: 'Jun', primary: 157000, secondary: 55000 },
  ];

  const isEmpty = period === 'This Year';
  const latest = monthlyData[monthlyData.length - 1];
  const recycledPct = latest
    ? Math.round((latest.secondary / latest.primary) * 100)
    : 0;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-bold text-gray-900">Waste collection trends</h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {period} — hover bars for animated kg values
        </p>
      </div>

      <div className="px-6 py-6">
        {isEmpty ? (
          <div className="h-40 flex items-center justify-center text-sm text-gray-500 italic">
            No data available for this period.
          </div>
        ) : (
          <AnimatedDualBarChart data={monthlyData} height={168} />
        )}
      </div>

      {!isEmpty && (
        <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100 bg-gray-50/40">
          <div className="text-center py-3">
            <p className="text-lg font-black text-gray-900 tabular-nums">157t</p>
            <p className="text-xs text-gray-500">This month</p>
          </div>
          <div className="text-center py-3">
            <p className="text-lg font-black text-emerald-600 tabular-nums">+8.2%</p>
            <p className="text-xs text-gray-500">Growth</p>
          </div>
          <div className="text-center py-3">
            <p className="text-lg font-black text-gray-900 tabular-nums">{recycledPct}%</p>
            <p className="text-xs text-gray-500">Recycled</p>
          </div>
        </div>
      )}
    </div>
  );
}

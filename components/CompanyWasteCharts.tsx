'use client';

import {
  AnimatedVerticalBarChart,
  AnimatedDualBarChart,
  AnimatedDonutChart,
  type BarChartItem,
  type DualBarItem,
} from '@/components/charts/AnimatedWasteCharts';

const WEEKLY_COLLECTIONS_KG: BarChartItem[] = [
  { label: 'Mon', value: 1840, sublabel: '3 routes', color: '#113222' },
  { label: 'Tue', value: 2100, sublabel: '4 routes', color: '#166534' },
  { label: 'Wed', value: 1950, sublabel: '3 routes', color: '#059669' },
  { label: 'Thu', value: 2280, sublabel: '5 routes', color: '#10b981' },
  { label: 'Fri', value: 2650, sublabel: '5 routes', color: '#113222' },
  { label: 'Sat', value: 1420, sublabel: '2 routes', color: '#166534' },
  { label: 'Sun', value: 980, sublabel: '1 route', color: '#059669' },
];

const MONTHLY_TREND: DualBarItem[] = [
  { label: 'Jan', primary: 11200, secondary: 4200, primaryLabel: 'Collected', secondaryLabel: 'Recycled' },
  { label: 'Feb', primary: 10800, secondary: 4500 },
  { label: 'Mar', primary: 12100, secondary: 4800 },
  { label: 'Apr', primary: 11500, secondary: 5100 },
  { label: 'May', primary: 13200, secondary: 5400 },
  { label: 'Jun', primary: 12800, secondary: 5200 },
];

const WASTE_BY_TYPE_KG = [
  { label: 'Organic', value: 4200, color: '#84cc16' },
  { label: 'Plastic', value: 3100, color: '#3b82f6' },
  { label: 'Paper', value: 2400, color: '#f59e0b' },
  { label: 'Mixed', value: 1800, color: '#64748b' },
  { label: 'Other', value: 900, color: '#a78bfa' },
];

export function CompanyWeeklyChart() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-bold text-gray-900">Weekly collections</h2>
        <p className="text-xs text-gray-400 mt-0.5">Hover each day — weight in kg</p>
      </div>
      <div className="px-6 py-6">
        <AnimatedVerticalBarChart data={WEEKLY_COLLECTIONS_KG} height={172} />
      </div>
      <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100 bg-gray-50/50">
        <div className="text-center py-3">
          <p className="text-lg font-black text-gray-900 tabular-nums">13.2t</p>
          <p className="text-xs text-gray-500">This week</p>
        </div>
        <div className="text-center py-3">
          <p className="text-lg font-black text-emerald-600 tabular-nums">+12%</p>
          <p className="text-xs text-gray-500">vs last week</p>
        </div>
        <div className="text-center py-3">
          <p className="text-lg font-black text-gray-900 tabular-nums">23</p>
          <p className="text-xs text-gray-500">Routes run</p>
        </div>
      </div>
    </div>
  );
}

export function CompanyMonthlyTrendChart() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-bold text-gray-900">Collection vs recycled</h2>
        <p className="text-xs text-gray-400 mt-0.5">Monthly volume in kg — hover bars for details</p>
      </div>
      <div className="px-6 py-6">
        <AnimatedDualBarChart data={MONTHLY_TREND} height={168} />
      </div>
    </div>
  );
}

export function CompanyWasteCompositionChart() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow h-full">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-bold text-gray-900">Waste composition</h2>
        <p className="text-xs text-gray-400 mt-0.5">By material type this month</p>
      </div>
      <div className="px-6 py-6">
        <AnimatedDonutChart segments={WASTE_BY_TYPE_KG} />
      </div>
    </div>
  );
}

export default function CompanyWasteCharts() {
  return (
    <div className="space-y-5 mb-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <CompanyWeeklyChart />
        <CompanyMonthlyTrendChart />
      </div>
      <CompanyWasteCompositionChart />
    </div>
  );
}

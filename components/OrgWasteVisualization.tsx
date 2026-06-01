'use client';

import type { OrgWasteAnalytics } from '@/lib/api';

const TYPE_COLORS: Record<string, string> = {
  organic: '#84cc16',
  plastic: '#3b82f6',
  paper: '#f59e0b',
  glass: '#06b6d4',
  metal: '#64748b',
  hazardous: '#ef4444',
  other: '#a78bfa',
};

interface OrgWasteVisualizationProps {
  analytics: OrgWasteAnalytics;
  compact?: boolean;
}

export function WasteByTypeChart({ analytics }: { analytics: OrgWasteAnalytics }) {
  const maxKg = Math.max(...analytics.byType.map((t) => t.kg), 1);

  return (
    <div className="space-y-3">
      {analytics.byType.map((item) => (
        <div key={item.type}>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-gray-700">{item.label}</span>
            <span className="text-gray-600">
              {item.kg} kg <span className="text-gray-400">({item.percent}%)</span>
            </span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(item.kg / maxKg) * 100}%`,
                backgroundColor: TYPE_COLORS[item.type] || '#166534',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WeeklyTrendChart({ analytics }: { analytics: OrgWasteAnalytics }) {
  const maxKg = Math.max(...analytics.weeklyTrend.map((d) => d.kg), 1);

  return (
    <div className="flex items-end justify-between gap-2 h-40">
      {analytics.weeklyTrend.map((d) => (
        <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
          <div className="w-full flex items-end justify-center h-32">
            <div
              className="w-full max-w-[40px] bg-[#113222] rounded-t hover:bg-emerald-700 transition-colors"
              style={{ height: `${(d.kg / maxKg) * 100}%` }}
              title={`${d.kg} kg`}
            />
          </div>
          <span className="text-xs text-gray-500 font-medium">{d.day}</span>
        </div>
      ))}
    </div>
  );
}

export function MonthlyTrendChart({ analytics }: { analytics: OrgWasteAnalytics }) {
  const maxKg = Math.max(...analytics.monthlyTrend.map((d) => d.kg), 1);

  return (
    <div className="flex items-end justify-between gap-3 h-44">
      {analytics.monthlyTrend.map((d) => (
        <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
          <div className="w-full flex items-end justify-center h-36">
            <div
              className="w-full bg-emerald-500 rounded-t"
              style={{ height: `${(d.kg / maxKg) * 100}%` }}
              title={`${d.kg} kg`}
            />
          </div>
          <span className="text-xs text-gray-500">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

export default function OrgWasteVisualization({ analytics, compact }: OrgWasteVisualizationProps) {
  if (compact) {
    return <WasteByTypeChart analytics={analytics} />;
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-base font-bold text-gray-900 mb-4">Waste by type</h3>
        <WasteByTypeChart analytics={analytics} />
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-base font-bold text-gray-900 mb-4">This week (kg)</h3>
        <WeeklyTrendChart analytics={analytics} />
      </div>
    </div>
  );
}

'use client';

import type { OrgWasteAnalytics } from '@/lib/api';
import {
  AnimatedVerticalBarChart,
  AnimatedHorizontalBarChart,
  type BarChartItem,
} from '@/components/charts/AnimatedWasteCharts';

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
  return (
    <AnimatedHorizontalBarChart
      data={analytics.byType.map((item) => ({
        type: item.type,
        label: item.label,
        kg: item.kg,
        percent: item.percent,
      }))}
      colorMap={TYPE_COLORS}
    />
  );
}

export function WeeklyTrendChart({ analytics }: { analytics: OrgWasteAnalytics }) {
  const data: BarChartItem[] = analytics.weeklyTrend.map((d) => ({
    label: d.day,
    value: d.kg,
    color: '#113222',
  }));

  return <AnimatedVerticalBarChart data={data} height={168} defaultColor="#113222" />;
}

export function MonthlyTrendChart({ analytics }: { analytics: OrgWasteAnalytics }) {
  const palette = ['#059669', '#10b981', '#34d399', '#059669', '#113222'];
  const data: BarChartItem[] = analytics.monthlyTrend.map((d, i) => ({
    label: d.month,
    value: d.kg,
    color: palette[i % palette.length],
  }));

  return <AnimatedVerticalBarChart data={data} height={180} />;
}

export default function OrgWasteVisualization({ analytics, compact }: OrgWasteVisualizationProps) {
  if (compact) {
    return <WasteByTypeChart analytics={analytics} />;
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
        <h3 className="text-base font-bold text-gray-900 mb-1">Waste by type</h3>
        <p className="text-xs text-gray-400 mb-5">Hover bars to see kg breakdown</p>
        <WasteByTypeChart analytics={analytics} />
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
        <h3 className="text-base font-bold text-gray-900 mb-1">This week</h3>
        <p className="text-xs text-gray-400 mb-5">Daily waste generated (kg)</p>
        <WeeklyTrendChart analytics={analytics} />
      </div>
    </div>
  );
}

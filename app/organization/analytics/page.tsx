'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  BarChart3,
  TrendingUp,
  Layers,
  Sparkles,
  ListFilter,
  Search,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Download,
  Filter,
  Scale,
  Recycle,
  Coins,
  ShieldCheck,
  Activity,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import {
  getOrganizationAnalytics,
  reportMisclassification,
  type AnalyticsData,
} from '@/lib/api/organization/analytics';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { AreaChart } from '@/components/charts/AreaChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Dialog } from '@/components/ui/Dialog';
import { StreamFlow } from '@/components/ui/StreamFlow';
import { InsightCard } from '@/components/ui/InsightCard';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { WASTE_TYPE_COLORS } from '@/lib/organization/rules';
import type { WasteType } from '@/types/admin';
import type { WasteEvent } from '@/types/organization';
import { useToast } from '@/providers/ToastProvider';

export default function OrganizationAnalyticsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session } = useAuth();
  const { success } = useToast();
  const orgId = session?.organizationId || 'org-umutuzo';

  const tabParam = searchParams.get('tab') || 'overview';
  const rangeParam = (searchParams.get('range') as '7d' | '30d' | '90d' | 'year') || '30d';

  const [activeTab, setActiveTab] = useState(tabParam);
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'year'>(rangeParam);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Log tab filters
  const [logSearch, setLogSearch] = useState('');
  const [logTypeFilter, setLogTypeFilter] = useState<WasteType | 'all'>('all');

  // Misclassification Dialog
  const [miscEvent, setMiscEvent] = useState<WasteEvent | null>(null);
  const [correctedType, setCorrectedType] = useState<WasteType>('plastic');
  const [miscNotes, setMiscNotes] = useState('');
  const [submittingMisc, setSubmittingMisc] = useState(false);

  useEffect(() => {
    setActiveTab(tabParam);
  }, [tabParam]);

  useEffect(() => {
    setRange(rangeParam);
  }, [rangeParam]);

  const setUrlParams = (newTab: string, newRange: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', newTab);
    params.set('range', newRange);
    router.replace(`/organization/analytics?${params.toString()}`);
  };

  const handleTabChange = (t: string) => {
    setActiveTab(t);
    setUrlParams(t, range);
  };

  const handleRangeChange = (r: '7d' | '30d' | '90d' | 'year') => {
    setRange(r);
    setUrlParams(activeTab, r);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getOrganizationAnalytics(orgId, range)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orgId, range]);

  const handleReportMisclassification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!miscEvent) return;
    setSubmittingMisc(true);
    try {
      await reportMisclassification({
        orgId,
        eventId: miscEvent.id,
        binId: miscEvent.binId,
        detectedType: miscEvent.wasteType,
        correctedType,
        notes: miscNotes,
      });
      success('Feedback Submitted', 'AI vision model will recalibrate for this container.');
      setMiscEvent(null);
      setMiscNotes('');
    } finally {
      setSubmittingMisc(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
        <div className="h-72 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800" />
      </div>
    );
  }

  const filteredLog = data.activityLog.filter((ev) => {
    if (logTypeFilter !== 'all' && ev.wasteType !== logTypeFilter) return false;
    if (logSearch.trim()) {
      const q = logSearch.toLowerCase().trim();
      return (
        ev.locationLabel.toLowerCase().includes(q) ||
        ev.binId.toLowerCase().includes(q) ||
        ev.wasteType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title="Waste Analytics & Streams"
        subtitle="Detailed material breakdown, diversion flows, diurnal generation patterns & automated AI insights."
        actions={
          <div className="flex items-center gap-2">
            <Select
              value={range}
              onChange={(e) => handleRangeChange(e.target.value as typeof range)}
              options={[
                { value: '7d', label: 'Last 7 Days' },
                { value: '30d', label: 'Last 30 Days' },
                { value: '90d', label: 'Last 90 Days' },
                { value: 'year', label: 'Current Year' },
              ]}
              className="w-36"
            />
          </div>
        }
      />

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'streams', label: 'Streams & Diversion' },
          { id: 'trends', label: 'Trends & Heatmap' },
          { id: 'insights', label: 'AI Insights' },
          { id: 'log', label: 'Sensor Activity Log' },
        ]}
      />

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top 4 Summary Cards using AdminStatCard for homogeneous styling */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="Total Waste Volume"
              value={`${data.totalWasteKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`}
              icon={Scale}
              sublabel="Measured across 5 smart facility bins"
              trendValue="-2.8%"
              trendPeriod="vs prior window"
            />
            <AdminStatCard
              label="Landfill Diversion Rate"
              value={`${data.diversionRatePct.toFixed(1)}%`}
              icon={Activity}
              sublabel="REMA standard threshold: 65.0%"
              trendValue="+4.1%"
              trendPeriod="diverted"
            />
            <AdminStatCard
              label="Recyclable Fraction"
              value={`${data.recyclingRatePct.toFixed(1)}%`}
              icon={Recycle}
              sublabel="Plastics, cardboard, glass & metal"
              trendValue="+1.8%"
              trendPeriod="recovery"
            />
            <AdminStatCard
              label="Circular Recovery Value"
              value={`${Math.round((data.outcomes.soldKg ?? 3780) * 280).toLocaleString()} RWF`}
              icon={Coins}
              sublabel="Monetized secondary material lots"
              trendValue="+8.2%"
              trendPeriod="revenue"
            />
          </div>

          {/* Graphs Grid: Generation Trajectory AreaChart (2 cols) & Stream Composition Donut (1 col) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left 2 cols: Daily Generation Trajectory AreaChart */}
            <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-2 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    Daily Waste Generation Trajectory
                  </h3>
                  <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                    Classified daily telemetry from optical and digital load-cell sensors
                  </p>
                </div>
                <div className="rounded-lg bg-[#E6F0EC] px-2.5 py-1 text-[11.5px] font-semibold text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
                  {data.dailyTrends.length}-Day Timeline
                </div>
              </div>

              <div className="py-2">
                <AreaChart
                  data={data.dailyTrends.map((d) => ({
                    month: d.dayLabel,
                    value: d.total,
                  }))}
                  color="#01402E"
                  height={240}
                  ariaLabel="Daily waste generation trajectory"
                  valueSuffix=" kg"
                />
              </div>

              <div className="flex items-center justify-between border-t border-[#EFF3F1] pt-3 text-[11.5px] text-[#5F6F68] dark:border-[#173127] dark:text-[#9CB2A8]">
                <span>Daily average: {Math.round(data.totalWasteKg / (data.dailyTrends.length || 1))} kg/day</span>
                <span className="font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                  Peak Day: {Math.max(...data.dailyTrends.map((d) => d.total))} kg
                </span>
              </div>
            </div>

            {/* Right 1 col: Material Stream Composition Donut */}
            <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A] flex flex-col justify-between">
              <div>
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Stream Composition
                </h3>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Proportional share by secondary material stream
                </p>
              </div>

              <div className="my-auto flex items-center justify-center py-4">
                <DonutChart
                  segments={data.byType.slice(0, 4).map((item) => ({
                    id: item.type,
                    label: item.label,
                    value: item.weightKg,
                    color: WASTE_TYPE_COLORS[item.type] ?? '#10B981',
                  }))}
                  totalLabel="Total Waste"
                  size={190}
                  strokeWidth={24}
                  ariaLabel="Waste stream composition breakdown"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5 border-t border-[#EFF3F1] pt-3 text-[11px] dark:border-[#173127]">
                {data.byType.slice(0, 4).map((item) => (
                  <div key={item.type} className="flex items-center justify-between rounded bg-[#FAFBF9] px-2 py-1 dark:bg-[#081510]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: WASTE_TYPE_COLORS[item.type] ?? '#10B981' }} />
                      <span className="truncate text-[#5F6F68] dark:text-[#9CB2A8]">{item.label}</span>
                    </div>
                    <span className="font-bold tabular-nums text-[#102A22] dark:text-[#E8F1ED]">{item.pct.toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Detailed Stream Breakdown Table matching Admin and District Portals */}
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
              <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Material Stream Composition Breakdown
              </h3>
              <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                Quantified recovery and diversion metrics by individual waste category
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Stream</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Generated Volume</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Composition Share</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Trajectory</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#152D24]">
                  {data.byType.map((item) => (
                    <tr key={item.type} className="odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70">
                      <td className="py-3 px-4">
                        <WasteTypeChip type={item.type} label={item.label} />
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        {item.weightKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#102A22] dark:text-[#E8F1ED]">
                        {item.pct.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-[11.5px] font-semibold ${
                            item.deltaPct <= 0
                              ? 'bg-[#16A34A]/10 text-[#16A34A] dark:text-[#4ADE80]'
                              : 'bg-[#D97706]/10 text-[#D97706] dark:text-[#FBBF24]'
                          }`}
                        >
                          {item.deltaPct > 0 ? `+${item.deltaPct}%` : `${item.deltaPct}%`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STREAMS & DIVERSION */}
      {activeTab === 'streams' && (
        <div className="space-y-6">
          <StreamFlow outcomes={data.outcomes} />
        </div>
      )}

      {/* TAB 3: TRENDS & HEATMAP */}
      {activeTab === 'trends' && (
        <div className="space-y-6">
          {/* Top Row: Graph on the left side (8 cols) + Executive KPI side panel (4 cols) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left 8 cols: 6-Month Trajectory Graph positioned on the side */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    6-Month Generation Trajectory &amp; Reduction Curve
                  </h3>
                  <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                    Monthly volume trends showing continuous reduction from source segregation
                  </p>
                </div>
                <div className="rounded-lg bg-[#E6F0EC] px-3 py-1 text-[12px] font-semibold text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
                  -5.5% Total Reduction
                </div>
              </div>

              <div className="w-full pt-1">
                <AreaChart
                  data={data.monthlyTrends.map((m) => ({
                    month: m.month,
                    value: m.total,
                  }))}
                  color="#01402E"
                  height={230}
                  ariaLabel="6-month generation trajectory"
                  valueSuffix=" kg"
                  zeroBased={false}
                />
              </div>
            </div>

            {/* Right 4 cols: Trend Performance Side Panel */}
            <div className="flex flex-col justify-between gap-3 lg:col-span-4">
              <div className="rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <div className="flex items-center justify-between text-[11.5px] font-medium text-[#7D9188] dark:text-[#9CB2A8]">
                  <span>Baseline Audit (Jun 2026)</span>
                  <span className="rounded bg-[#01402E]/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
                    Initial Run
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[17px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  13,210 <span className="text-[11.5px] font-normal text-[#7D9188]">kg</span>
                </p>
                <p className="mt-0.5 text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Starting institutional footprint
                </p>
              </div>

              <div className="rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <div className="flex items-center justify-between text-[11.5px] font-medium text-[#7D9188] dark:text-[#9CB2A8]">
                  <span>Current Volume (Nov 2026)</span>
                  <span className="rounded bg-[#16A34A]/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#16A34A] dark:bg-[#16A34A]/20 dark:text-[#4ADE80]">
                    -5.5% Trend
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[17px] font-bold text-[#01402E] dark:text-[#6EE7B7]">
                  12,480 <span className="text-[11.5px] font-normal text-[#7D9188]">kg</span>
                </p>
                <p className="mt-0.5 text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">
                  -730 kg source reduction achieved
                </p>
              </div>

              <div className="rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <div className="flex items-center justify-between text-[11.5px] font-medium text-[#7D9188] dark:text-[#9CB2A8]">
                  <span>Nduba Landfill Diversion</span>
                  <span className="rounded bg-[#2563EB]/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#2563EB] dark:bg-[#2563EB]/20 dark:text-[#93C5FD]">
                    88.5% Rate
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[17px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  11,049.6 <span className="text-[11.5px] font-normal text-[#7D9188]">kg</span>
                </p>
                <p className="mt-0.5 text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Re-channeled to recycling &amp; composting
                </p>
              </div>
            </div>
          </div>

          {/* 7x24 Diurnal Waste Generation Heatmap */}
          <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  7x24 Diurnal Waste Heatmap
                </h3>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Peak waste generation hourly density across the week from optical weighing bins
                </p>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">
                <span>Low</span>
                <span className="h-3 w-4 rounded-sm bg-[#E6F4EC] dark:bg-[#173127]" />
                <span className="h-3 w-4 rounded-sm bg-[#6EE7B7]" />
                <span className="h-3 w-4 rounded-sm bg-[#0E7A4F]" />
                <span className="h-3 w-4 rounded-sm bg-[#064E3B]" />
                <span>Peak Load</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[650px] space-y-1.5">
                {/* Hours header with 1-to-1 column alignment */}
                <div className="flex items-center text-[10px] text-[#7D9188] dark:text-[#9CB2A8] font-mono">
                  <span className="w-12 shrink-0 text-[11px] font-medium">Day</span>
                  <div className="flex flex-1 gap-1 px-1">
                    {Array.from({ length: 24 }).map((_, h) => (
                      <span key={h} className="flex-1 text-center">
                        {h % 3 === 0 ? `${h}h` : ''}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Days rows with identical gap-1 structure */}
                {Array.from({ length: 7 }).map((_, dow) => (
                  <div key={dow} className="flex items-center text-[11.5px]">
                    <span className="w-12 shrink-0 font-medium text-[#5F6F68] dark:text-[#9CB2A8]">
                      {dayNames[dow]}
                    </span>
                    <div className="flex flex-1 gap-1 px-1">
                      {Array.from({ length: 24 }).map((_, h) => {
                        const cell = data.heatmap7x24.find((c) => c.dayOfWeek === dow && c.hourOfDay === h);
                        const intensity = cell?.intensity ?? 0;
                        const bgColor =
                          intensity > 0.75
                            ? 'bg-[#064E3B] text-white'
                            : intensity > 0.45
                            ? 'bg-[#0E7A4F] text-white'
                            : intensity > 0.2
                            ? 'bg-[#6EE7B7] text-[#064E3B]'
                            : 'bg-[#E6F4EC] dark:bg-[#142921]';

                        return (
                          <div
                            key={h}
                            title={`${dayNames[dow]} ${h}:00 - ${cell?.weightKg ?? 0} kg`}
                            className={`h-6 flex-1 rounded-sm transition-all hover:ring-2 hover:ring-[#10B981] ${bgColor}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AI INSIGHTS */}
      {activeTab === 'insights' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.insights.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </div>
      )}

      {/* TAB 5: SENSOR ACTIVITY LOG */}
      {activeTab === 'log' && (
        <div className="space-y-4 rounded-xl border border-[#E6EAE8] bg-white p-5 dark:border-[#1F2E27] dark:bg-[#111C17]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[14.5px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                Full Facility Sensor Telemetry Log
              </h3>
              <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
                Showing {filteredLog.length} events from smart bin optical &amp; weight sensors
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66736D]" />
                <input
                  type="text"
                  placeholder="Search station or event..."
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  className="h-8 rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] pl-8 pr-3 text-[12px] focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
                />
              </div>
              <Select
                value={logTypeFilter}
                onChange={(e) => setLogTypeFilter(e.target.value as typeof logTypeFilter)}
                options={[
                  { value: 'all', label: 'All Streams' },
                  { value: 'organic', label: 'Organic' },
                  { value: 'plastic', label: 'Plastic' },
                  { value: 'paper', label: 'Paper' },
                  { value: 'glass', label: 'Glass' },
                  { value: 'metal', label: 'Metal' },
                  { value: 'ewaste', label: 'E-Waste' },
                  { value: 'hazardous', label: 'Hazardous' },
                ]}
                className="h-8 text-[12px]"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] dark:border-[#1E3A2F]">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Timestamp</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Location &amp; Station</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Stream</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Recorded Weight</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Classification</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#152D24]">
                {filteredLog.map((ev) => (
                  <tr key={ev.id} className="odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70">
                    <td className="py-3 px-4 font-mono text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
                      {new Date(ev.occurredAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED]">
                      {ev.locationLabel}
                    </td>
                    <td className="py-3 px-4">
                      <WasteTypeChip type={ev.wasteType} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                      +{ev.weightKg.toFixed(1)} kg
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="font-mono text-[11.5px] font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                        {ev.confidence ? Math.round(ev.confidence * 100) : 95}% AI Validated
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setMiscEvent(ev);
                          setCorrectedType(ev.wasteType === 'plastic' ? 'paper' : 'plastic');
                        }}
                        className="text-[11px]"
                      >
                        Report Error
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Misclassification Modal */}
      {miscEvent && (
        <Dialog
          open={Boolean(miscEvent)}
          onClose={() => setMiscEvent(null)}
          title="Report Waste Classification Discrepancy"
          subtitle={`Event: ${miscEvent.locationLabel} (${miscEvent.weightKg} kg)`}
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setMiscEvent(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleReportMisclassification}
                loading={submittingMisc}
              >
                Submit Correction
              </Button>
            </div>
          }
        >
          <form onSubmit={handleReportMisclassification} className="space-y-4 text-[13px]">
            <div className="rounded-lg bg-[#F5F7F6] p-3 dark:bg-[#0B1411]">
              <span className="text-[11px] text-[#66736D]">Sensor AI Detected:</span>
              <p className="font-semibold text-[#DC2626] capitalize">
                {miscEvent.wasteType} ({miscEvent.confidencePct}% confidence)
              </p>
            </div>

            <Select
              label="Correct Material Stream"
              value={correctedType}
              onChange={(e) => setCorrectedType(e.target.value as WasteType)}
              options={[
                { value: 'organic', label: 'Organic' },
                { value: 'plastic', label: 'Plastic (PET, HDPE)' },
                { value: 'paper', label: 'Paper & Cardboard' },
                { value: 'glass', label: 'Glass' },
                { value: 'metal', label: 'Metal (Aluminium, Scrap)' },
                { value: 'ewaste', label: 'E-Waste' },
                { value: 'hazardous', label: 'Hazardous' },
              ]}
            />

            <div>
              <label className="block text-[12px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-1">
                Discrepancy Notes
              </label>
              <textarea
                rows={3}
                value={miscNotes}
                onChange={(e) => setMiscNotes(e.target.value)}
                placeholder="e.g. Cardboard box misclassified as plastic film due to packing tape..."
                className="w-full rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] p-3 text-[12.5px] focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
              />
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  TrendingUp,
  Layers,
  Scale,
  DollarSign,
  ShieldCheck,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Download,
  Filter,
  ArrowUpRight,
  Truck,
  Package,
  Activity,
  Search,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { getBuyerAnalytics, type BuyerAnalyticsData } from '@/lib/api/buyer/analytics';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { AreaChart } from '@/components/charts/AreaChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { Skeleton } from '@/components/ui/Skeleton';
import type { WasteType } from '@/types/organization';

export default function BuyerAnalyticsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session } = useAuth();
  const { success } = useToast();
  const buyerId = session?.buyerId || 'byr-001';

  const tabParam = searchParams.get('tab') || 'overview';
  const rangeParam = (searchParams.get('range') as '7d' | '30d' | '90d' | 'year') || '30d';

  const [activeTab, setActiveTab] = useState(tabParam);
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'year'>(rangeParam);
  const [data, setData] = useState<BuyerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Search & Filter state for Weighbridge
  const [logSearch, setLogSearch] = useState('');
  const [streamFilter, setStreamFilter] = useState<string>('all');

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
    router.replace(`/buyer/analytics?${params.toString()}`);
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
    getBuyerAnalytics(buyerId, range)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        console.error('Failed to load buyer analytics:', err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [buyerId, range]);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Skeleton className="h-[400px] rounded-xl lg:col-span-8" />
          <Skeleton className="h-[400px] rounded-xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  const { kpis, trajectory, streamBreakdown, districtBreakdown, supplierPerformance, recentWeighbridgeLogs } = data;

  const areaChartPoints = trajectory.map((t) => ({
    month: t.label,
    value: t.volumeKg,
  }));

  const donutSegments = streamBreakdown.map((s) => ({
    id: s.type,
    label: s.label,
    value: s.weightKg,
    color: s.color,
  }));

  const filteredLogs = recentWeighbridgeLogs.filter((log) => {
    if (streamFilter !== 'all' && log.wasteType !== streamFilter) return false;
    if (logSearch.trim()) {
      const q = logSearch.toLowerCase().trim();
      return (
        log.sellerName.toLowerCase().includes(q) ||
        log.id.toLowerCase().includes(q) ||
        log.wasteType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title="Procurement & Sourcing Analytics"
        subtitle="Intake volumes, material streams, and verified weighbridge telemetry."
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
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() => success('Report Exported', 'Weighbridge CSV and procurement manifest generated.')}
            >
              Export Report
            </Button>
          </div>
        }
      />

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'streams', label: 'Material Streams & Yield' },
          { id: 'suppliers', label: 'Supplier Performance' },
          { id: 'weighbridge', label: 'Weighbridge Telemetry' },
        ]}
      />

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top 4 Summary Cards using AdminStatCard */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="Total Sourced Volume"
              value={`${kpis.totalSourcedKg.toLocaleString()} kg`}
              icon={Scale}
              sublabel={`Across ${kpis.activeSuppliersCount} verified sellers`}
              trendValue="+11.4%"
              trendPeriod="vs prior period"
            />
            <AdminStatCard
              label="Procurement Spend"
              value={`${kpis.totalSpendRwf.toLocaleString()} RWF`}
              icon={DollarSign}
              sublabel="Settled secondary material lots"
              trendValue="+14.2%"
              trendPeriod="budget target"
            />
            <AdminStatCard
              label="Average Sourced Cost"
              value={`${kpis.avgPricePerKgRwf} RWF/kg`}
              icon={Activity}
              sublabel="Weighted contract cost per kg"
              trendValue="-3.8%"
              trendPeriod="cost efficiency"
            />
            <AdminStatCard
              label="Stream Purity Rate"
              value={`${kpis.purityRatePct.toFixed(1)}%`}
              icon={ShieldCheck}
              sublabel="REMA standard threshold: 90%"
              trendValue="+1.2%"
              trendPeriod="quality verified"
            />
          </div>

          {/* Sourcing Trajectory & Donut */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-8">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Sourcing Intake Volume Trajectory
                </h3>
                <Badge tone="green">Verified Scales</Badge>
              </div>

              <div className="w-full pt-1">
                <AreaChart
                  data={areaChartPoints}
                  color="#01402E"
                  height={240}
                  ariaLabel="Sourcing intake volume trajectory chart"
                  valueSuffix=" kg"
                />
              </div>
            </section>

            <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    Stream Breakdown
                  </h3>
                  <span className="text-[11px] font-medium text-[#7D9188]">6 Streams</span>
                </div>

                <div className="my-2 flex items-center justify-center">
                  <DonutChart
                    segments={donutSegments}
                    totalLabel="Total Sourced"
                    size={140}
                    strokeWidth={18}
                    ariaLabel="Stream breakdown donut chart"
                  />
                </div>

                <div className="space-y-2 pt-2 border-t border-[#EFF3F1] dark:border-[#173127]">
                  {streamBreakdown.slice(0, 4).map((s) => (
                    <div key={s.type} className="flex items-center justify-between text-[12.5px]">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: s.color }}
                        />
                        <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                          {s.label}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 font-mono">
                        <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                          {s.weightKg.toLocaleString()} kg
                        </span>
                        <span className="w-8 text-right text-[11px] text-[#7D9188]">
                          {s.pct}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* District Sourcing Geographic Breakdown */}
          <section className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="mb-3">
              <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Regional Sourcing Distribution
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {districtBreakdown.map((d) => (
                <div
                  key={d.districtName}
                  className="rounded-lg border border-[#EFF3F1] bg-[#F8FAF9] p-3.5 dark:border-[#173127] dark:bg-[#0A1A14]"
                >
                  <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#7D9188]">
                    {d.districtName}
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    {d.volumeKg.toLocaleString()} kg
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#7D9188]">
                    <span>{d.sellersCount} Suppliers</span>
                    <span className="font-semibold text-[#01402E] dark:text-[#10B981]">{d.sharePct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: MATERIAL STREAMS & YIELD */}
      {activeTab === 'streams' && (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="border-b border-[#E6ECE9] px-5 py-3.5 dark:border-[#1E3A2F]">
              <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Secondary Material Stream Matrix
              </h3>
            </div>

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:h-0" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 z-10 bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Material Stream</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Procured Volume</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Total Spend</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Weighted Avg Price</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Intake Share</th>
                    <th className="py-3 px-4 font-medium text-white text-center whitespace-nowrap">Quality Grade</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {streamBreakdown.map((s) => (
                    <tr
                      key={s.type}
                      className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[54px]"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <WasteTypeChip type={s.type} size="sm" />
                          <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                            {s.label}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                        {s.weightKg.toLocaleString()} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#01402E] dark:text-[#6EE7B7] whitespace-nowrap">
                        {s.spendRwf.toLocaleString()} RWF
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] whitespace-nowrap">
                        {s.avgPrice} RWF/kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                        {s.pct}%
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <Badge tone="green">Grade A (97%)</Badge>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/buyer/companies?type=${s.type}`}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                        >
                          Find Sellers
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SUPPLIER PERFORMANCE */}
      {activeTab === 'suppliers' && (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="border-b border-[#E6ECE9] px-5 py-3.5 dark:border-[#1E3A2F]">
              <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Contracted Supplier Ranking Matrix
              </h3>
            </div>

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:h-0" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 z-10 bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Supplier Facility</th>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Location</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Volume Supplied</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Total Sourced Spend</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">On-Time Dispatch</th>
                    <th className="py-3 px-4 font-medium text-white text-center whitespace-nowrap">Supplier Rating</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {supplierPerformance.map((sup) => (
                    <tr
                      key={sup.orgId}
                      className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[54px]"
                    >
                      <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                        {sup.name}
                      </td>
                      <td className="py-3 px-4 text-[#7D9188] whitespace-nowrap">{sup.sector}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                        {sup.volumeKg.toLocaleString()} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#01402E] dark:text-[#6EE7B7] whitespace-nowrap">
                        {sup.spendRwf.toLocaleString()} RWF
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#16A34A] dark:text-[#4ADE80] whitespace-nowrap">
                        {sup.onTimeRate}%
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#01402E] dark:text-[#10B981]">
                          ★ {sup.rating.toFixed(1)} / 5.0
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/buyer/companies?search=${encodeURIComponent(sup.name)}`}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                        >
                          View Listings
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: WEIGHBRIDGE TELEMETRY */}
      {activeTab === 'weighbridge' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#7D9188]" />
                <Input
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Search scale manifest or seller..."
                  className="pl-9"
                />
              </div>
              <Select
                value={streamFilter}
                onChange={(e) => setStreamFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Streams' },
                  { value: 'plastic', label: 'Plastic (PET/HDPE)' },
                  { value: 'organic', label: 'Organic Compost' },
                  { value: 'paper', label: 'Paper & Cardboard' },
                  { value: 'glass', label: 'Glass' },
                  { value: 'metal', label: 'Metal' },
                ]}
                className="w-44"
              />
            </div>
            <Badge tone="green">REMA Scale Calibrated (2026)</Badge>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="border-b border-[#E6ECE9] px-5 py-3.5 dark:border-[#1E3A2F]">
              <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Verified Digital Weighbridge Logs
              </h3>
            </div>

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:h-0" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 z-10 bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Manifest ID</th>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Date & Time</th>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Supplier / Origin</th>
                    <th className="py-3 px-4 font-medium text-white whitespace-nowrap">Stream</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Gross Weight</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Tare Weight</th>
                    <th className="py-3 px-4 font-medium text-white text-right whitespace-nowrap">Net Weight</th>
                    <th className="py-3 px-4 font-medium text-white text-center whitespace-nowrap">Variance</th>
                    <th className="py-3 px-4 font-medium text-white text-center whitespace-nowrap">REMA Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[54px]"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                        {log.id}
                      </td>
                      <td className="py-3 px-4 text-[#7D9188] font-mono text-[11.5px] whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                        {log.sellerName}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <WasteTypeChip type={log.wasteType} size="sm" />
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] whitespace-nowrap">
                        {log.grossKg.toLocaleString()} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] whitespace-nowrap">
                        {log.tareKg.toLocaleString()} kg
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#01402E] dark:text-[#6EE7B7] whitespace-nowrap">
                        {log.netKg.toLocaleString()} kg
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-[11.5px] text-[#7D9188] whitespace-nowrap">
                        {log.variancePct > 0 ? `+${log.variancePct}%` : `${log.variancePct}%`}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#16A34A] dark:text-[#4ADE80]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Certified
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
    </div>
  );
}


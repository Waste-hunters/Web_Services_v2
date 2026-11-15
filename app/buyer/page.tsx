'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Package,
  Layers,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
  ShoppingBag,
  MessageSquare,
  CheckCircle2,
  Scale,
  Eye,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getBuyerDashboard, type BuyerDashboardData } from '@/lib/api/buyer/dashboard';
import { getBuyerAnalytics, type BuyerAnalyticsData } from '@/lib/api/buyer/analytics';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { AreaChart } from '@/components/charts/AreaChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { ScoreGauge } from '@/components/ui/ScoreGauge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { Skeleton } from '@/components/ui/Skeleton';
import type { WasteType } from '@/types/organization';

export default function BuyerDashboardPage() {
  const router = useRouter();
  const { session } = useAuth();
  const buyerId = session?.buyerId ?? 'byr-001';

  const [data, setData] = useState<BuyerDashboardData | null>(null);
  const [analytics, setAnalytics] = useState<BuyerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Chart State
  const [chartMetric, setChartMetric] = useState<'volume' | 'spend'>('volume');
  const [selectedInquiry, setSelectedInquiry] = useState<any | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [dashRes, analyticsRes] = await Promise.all([
          getBuyerDashboard(buyerId),
          getBuyerAnalytics(buyerId, '30d'),
        ]);
        setData(dashRes);
        setAnalytics(analyticsRes);
      } catch (err) {
        console.error('Error loading buyer dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [buyerId]);

  // 14-day area chart points
  const areaChartPoints = useMemo(() => {
    if (!analytics?.trajectory) return [];
    return analytics.trajectory.map((t) => ({
      month: t.label,
      value: chartMetric === 'volume' ? t.volumeKg : Math.round(t.spendRwf / 1000),
    }));
  }, [analytics, chartMetric]);

  // Stream donut segments with concise, clean labels (avoiding long string truncation overlaps)
  const streamDonutSegments = useMemo(() => {
    const defaultData = [
      { id: 'plastic', label: 'Plastic (PET/HDPE)', value: 4243, color: '#2563EB' },
      { id: 'paper', label: 'Paper & Cardboard', value: 3494, color: '#F59E0B' },
      { id: 'organic', label: 'Organic Compost', value: 2746, color: '#10B981' },
      { id: 'glass', label: 'Glass Cullet', value: 1248, color: '#06B6D4' },
    ];

    if (!analytics?.streamBreakdown) return defaultData;

    const shortLabels: Record<string, string> = {
      plastic: 'Plastic (PET/HDPE)',
      paper: 'Paper & Cardboard',
      organic: 'Organic Compost',
      glass: 'Glass Cullet',
      metal: 'Scrap Metal',
      ewaste: 'E-Waste',
    };

    return analytics.streamBreakdown.slice(0, 4).map((s) => ({
      id: s.type,
      label: shortLabels[s.type] || s.label,
      value: s.weightKg,
      color: s.color,
    }));
  }, [analytics]);

  if (loading || !data) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Skeleton className="h-[360px] rounded-xl lg:col-span-8" />
          <Skeleton className="h-[360px] rounded-xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  const { kpis, catalog, recentInquiries } = data;

  return (
    <div className="space-y-5">
      {/* 1. Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#64746E] dark:text-[#9CB2A8]">
          Welcome back,{' '}
          <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {session?.name || 'Jean Paul Nkurunziza'}
          </span>
          {' · '}
          <span className="font-medium text-[#01402E] dark:text-[#10B981]">
            {session?.buyerCompanyName || 'Isoko Recycling Ltd'}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/buyer/companies">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
            >
              Browse Sellers ({kpis.verifiedSellersCount})
            </Button>
          </Link>
          <Link href="/buyer/inquiries">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<MessageSquare className="h-3.5 w-3.5" />}
            >
              Active Deals ({kpis.pendingInquiriesCount + kpis.needsReplyCount})
            </Button>
          </Link>
          <Link href="/buyer/analytics">
            <Button
              size="sm"
              leftIcon={<BarChart3 className="h-3.5 w-3.5" />}
            >
              Procurement Analytics
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Focused 4-Card Stat Row (Clean, Static, Essential KPIs) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Monthly Sourced"
          value="12,480 kg"
          icon={Package}
          sublabel="Target: 15,000 kg"
          trendValue="+8.4%"
          trendPeriod="vs last mo"
          className="p-5"
        />
        <AdminStatCard
          label="Procurement Spend"
          value={`${(kpis.spendThisMonthRwf || 2150000).toLocaleString()} RWF`}
          icon={DollarSign}
          sublabel={`${kpis.completedPurchasesCount || 3} settled lots`}
          trendValue="+14.0%"
          trendPeriod="this month"
          className="p-5"
        />
        <AdminStatCard
          label="Open Negotiations"
          value={`${kpis.pendingInquiriesCount + kpis.needsReplyCount} Active`}
          icon={MessageSquare}
          sublabel={`${kpis.needsReplyCount} counter-offers waiting`}
          trendValue="+2 new"
          trendPeriod="inquiries"
          className="p-5"
        />
        <AdminStatCard
          label="Verified Suppliers"
          value={`${kpis.verifiedSellersCount} Facilities`}
          icon={Building2}
          sublabel="REMA & RDB certified"
          trendValue="100%"
          trendPeriod="verified"
          className="p-5"
        />
      </div>

      {/* 3. Middle Row: 14-Day Trajectory AreaChart (8 cols) + Composition Donut (4 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 8 cols: AreaChart */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
              Procurement Trajectory (14 Days)
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <SegmentedControl
                value={chartMetric}
                onChange={(v) => setChartMetric(v as 'volume' | 'spend')}
                options={[
                  { value: 'volume', label: 'Volume (kg)' },
                  { value: 'spend', label: 'Spend (k RWF)' },
                ]}
              />
              <Link
                href="/buyer/analytics"
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
              >
                Analytics
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="w-full pt-1">
            <AreaChart
              data={areaChartPoints}
              color="#01402E"
              height={220}
              ariaLabel="14-day secondary materials intake trajectory"
              valueSuffix={chartMetric === 'volume' ? ' kg' : 'k RWF'}
            />
          </div>
        </section>

        {/* Right 4 cols: Procured Stream Composition */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Stream Composition
              </h2>
              <Badge tone="green">Current Month</Badge>
            </div>

            <div className="my-2.5 flex items-center justify-center">
              <DonutChart
                segments={streamDonutSegments}
                totalLabel="Total Sourced"
                size={130}
                strokeWidth={15}
                ariaLabel="Procured secondary material stream composition"
              />
            </div>

            <div className="space-y-2 pt-3 border-t border-[#EFF3F1] dark:border-[#173127]">
              {streamDonutSegments.map((c) => {
                const total = streamDonutSegments.reduce((acc, curr) => acc + curr.value, 0);
                const pct = total > 0 ? (c.value / total) * 100 : 0;
                return (
                  <div key={c.id} className="flex items-center justify-between text-[12px]">
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="font-medium text-[#102A22] dark:text-[#E8F1ED] truncate">
                        {c.label}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 font-mono shrink-0 ml-auto">
                      <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums whitespace-nowrap">
                        {c.value.toLocaleString()} kg
                      </span>
                      <span className="w-8 text-right text-[11px] font-medium text-[#7D9188] dark:text-[#9CB2A8] tabular-nums whitespace-nowrap">
                        {pct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* 4. Bottom Row: Live Activity Table (8 cols) + REMA Compliance Card (4 cols) */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left 8 cols: Live Activity Table */}
        <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-8 dark:border-[#1E3A2F] dark:bg-[#0D211A] flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-3.5 dark:border-[#1E3A2F]">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#01402E] opacity-75 dark:bg-[#10B981]" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#01402E] dark:bg-[#10B981]" />
              </span>
              <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Active Sourcing Deals
              </h3>
            </div>

            <Link
              href="/buyer/inquiries"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              Manage all deals
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div
            className="overflow-x-auto flex-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:h-0"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-2.5 px-3 text-[12px] font-medium text-white whitespace-nowrap">Facility / Seller</th>
                  <th className="py-2.5 px-2.5 text-[12px] font-medium text-white whitespace-nowrap">Stream</th>
                  <th className="py-2.5 px-2.5 text-[12px] font-medium text-white text-right whitespace-nowrap">Volume</th>
                  <th className="py-2.5 px-2.5 text-[12px] font-medium text-white text-right whitespace-nowrap">Offered</th>
                  <th className="py-2.5 px-2 text-[12px] font-medium text-white text-center whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-3 text-[12px] font-medium text-white text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {recentInquiries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-[#7D9188]">
                      No active inquiries yet.{' '}
                      <Link href="/buyer/companies" className="text-[#01402E] font-medium underline">
                        Browse verified sellers
                      </Link>
                    </td>
                  </tr>
                ) : (
                  recentInquiries.map((inq: any) => {
                    const statusColors: Record<string, string> = {
                      pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400',
                      responded: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400',
                      accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400',
                      scheduled: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400',
                      completed: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400',
                      declined: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400',
                    };

                    const shortSellerName = inq.sellerName?.replace(' & Agro Processing', '')?.replace(' Specialty Tea', '') || 'Seller';

                    return (
                      <tr
                        key={inq.id}
                        onClick={() => setSelectedInquiry(inq)}
                        className="cursor-pointer transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[48px]"
                      >
                        <td className="py-2.5 px-3 max-w-[130px]">
                          <p className="font-medium text-[#102A22] dark:text-[#E8F1ED] leading-tight truncate">
                            {shortSellerName}
                          </p>
                          <span className="text-[11px] text-[#7D9188]">{inq.sellerSector}</span>
                        </td>
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <WasteTypeChip type={inq.wasteType} size="sm" variant="subtle" />
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] whitespace-nowrap">
                          {(inq.requestedVolumeKg || 1200).toLocaleString()} kg
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-[#01402E] dark:text-[#6EE7B7] whitespace-nowrap">
                          {inq.offeredPricePerKgRwf || 250} RWF/kg
                        </td>
                        <td className="py-2.5 px-2 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border capitalize whitespace-nowrap ${
                              statusColors[inq.status] || 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {inq.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <Link
                            href={`/buyer/inquiries?id=${inq.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 4 cols: REMA Recycler Audit */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold leading-tight text-[#102A22] dark:text-[#E8F1ED]">
                REMA Recycler Audit
              </h3>
              <Badge tone="green" className="shrink-0 text-[10.5px] whitespace-nowrap">
                Law N° 48/2018
              </Badge>
            </div>

            <div className="my-3 flex justify-center">
              <ScoreGauge score={89} size={135} />
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#EFF3F1] dark:border-[#173127] text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[#5F6F68] dark:text-[#9CB2A8]">Sourcing Diversion</span>
                <span className="font-mono font-semibold text-[#01402E] dark:text-[#6EE7B7] tabular-nums">
                  96.8%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5F6F68] dark:text-[#9CB2A8]">Chain of Custody</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#16A34A] dark:text-[#4ADE80]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  REMA Certified
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EFF3F1] dark:border-[#173127]">
            <Link href="/buyer/analytics?tab=weighbridge">
              <Button size="sm" variant="outline" className="w-full">
                View Compliance Audit
              </Button>
            </Link>
          </div>
        </section>
      </div>

      {/* 5. Waste Materials Catalog: 6 Visual Stream Tiles */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
            Secondary Materials Catalog
          </h3>
          <Link
            href="/buyer/companies"
            className="text-[12px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
          >
            Explore all lots →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {catalog.map((cat) => (
            <div
              key={cat.wasteType}
              onClick={() => router.push(`/buyer/companies?type=${cat.wasteType}`)}
              className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-3.5 transition-all hover:border-[#01402E] hover:shadow-sm cursor-pointer dark:border-[#1E3A2F] dark:bg-[#0D211A]"
            >
              <div className="space-y-1">
                <WasteTypeChip type={cat.wasteType} size="sm" variant="subtle" />
                <h4 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] pt-1">
                  {cat.label.split(' ')[0]}
                </h4>
                <p className="font-mono text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  {cat.totalTonnes} <span className="text-[11px] font-normal text-[#7D9188]">tonnes</span>
                </p>
              </div>
              <p className="mt-2 text-[11px] text-[#7D9188]">
                From {cat.minPrice} RWF/kg
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <Dialog
          open={Boolean(selectedInquiry)}
          onClose={() => setSelectedInquiry(null)}
          title="Sourcing Negotiation Details"
          subtitle={`Inquiry ID: ${selectedInquiry.id}`}
        >
          <div className="space-y-4 text-[13px]">
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-[#F5F7F6] p-4 dark:bg-[#081510] border border-[#EFF3F1] dark:border-[#173127]">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                  Supplier Facility
                </span>
                <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  {selectedInquiry.sellerName}
                </p>
                <p className="text-[12px] text-[#7D9188]">{selectedInquiry.sellerSector}</p>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                  Material Stream
                </span>
                <div className="mt-1">
                  <WasteTypeChip type={selectedInquiry.wasteType} size="sm" />
                </div>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                  Target Volume
                </span>
                <p className="font-mono text-base font-bold text-[#01402E] dark:text-[#10B981]">
                  {(selectedInquiry.requestedVolumeKg || 1200).toLocaleString()} kg
                </p>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                  Offered Price
                </span>
                <p className="font-mono text-base font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  {selectedInquiry.offeredPricePerKgRwf || 250} RWF/kg
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E6ECE9] p-4 dark:border-[#1E3A2F]">
              <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                Inquiry Message / Terms
              </span>
              <p className="mt-1 text-[13px] text-[#102A22] dark:text-[#E8F1ED]">
                {selectedInquiry.message || 'We are interested in collecting this lot under our standard off-take agreement.'}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedInquiry(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  router.push(`/buyer/inquiries?id=${selectedInquiry.id}`);
                }}
              >
                Go to Negotiation Thread
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}

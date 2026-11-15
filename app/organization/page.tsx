'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  TrendingUp,
  Recycle,
  DollarSign,
  ShieldCheck,
  ShoppingBag,
  PlusCircle,
  Download,
  Calendar,
  Layers,
  ArrowUpRight,
  Eye,
  Camera,
  Activity,
  Trash2,
  MessageSquare,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getOrganizationDashboard, type OrgDashboardData } from '@/lib/api/organization/dashboard';
import { useSmartBinSimulation } from '@/hooks/useSmartBinSimulation';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { AreaChart } from '@/components/charts/AreaChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Dialog } from '@/components/ui/Dialog';
import { ScoreGauge } from '@/components/ui/ScoreGauge';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { Skeleton } from '@/components/ui/Skeleton';
import { subscribeStore } from '@/lib/mock/store';
import type { WasteEvent } from '@/types/organization';

export default function OrganizationDashboardPage() {
  const { session } = useAuth();
  const orgId = session?.organizationId || 'org-umutuzo';

  // Mount 5-second live smart bin telemetry simulation
  useSmartBinSimulation(true, orgId);

  const [data, setData] = useState<OrgDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<WasteEvent | null>(null);
  const [chartMetric, setChartMetric] = useState<'total' | 'diverted'>('total');

  // KPI Slideshow state: 4 big spacious cards per slide
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const fetchData = async () => {
    try {
      const res = await getOrganizationDashboard(orgId);
      setData(res);
    } catch (e) {
      console.error('Failed to load org dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) void fetchData();
    });

    const unsub = subscribeStore(() => {
      void fetchData();
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [orgId]);

  // Automated 6-second slideshow carousel
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev === 0 ? 1 : 0));
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const kpis = data?.kpis;

  // Slide 1: 4 Large, Spacious Cards for Core Operations
  const primaryCards = useMemo(() => {
    if (!kpis) return [];
    return [
      {
        label: 'Monthly Waste',
        value: `${kpis.monthlyWasteKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`,
        icon: Layers,
        sublabel: `Target: ${kpis.monthlyTargetKg.toLocaleString()} kg`,
        trendValue: '-4.0%',
        trendPeriod: 'under target',
      },
      {
        label: 'Recyclable Share',
        value: `${kpis.recyclableSharePct.toFixed(1)}%`,
        icon: Recycle,
        sublabel: 'Sorted secondary materials',
        trendValue: '+2.4%',
        trendPeriod: 'vs last mo',
      },
      {
        label: 'Landfill Diversion',
        value: `${kpis.diversionRatePct.toFixed(1)}%`,
        icon: Activity,
        sublabel: 'REMA standard: 65.0%',
        trendValue: '+5.2%',
        trendPeriod: 'diverted',
      },
      {
        label: 'Smart Facility Bins',
        value: '5 / 5 Online',
        icon: Trash2,
        sublabel: 'Real-time telemetry',
        trendValue: '100%',
        trendPeriod: 'uptime',
      },
    ];
  }, [kpis]);

  // Slide 2: 4 Large, Spacious Cards for Trading & Compliance
  const secondaryCards = useMemo(() => {
    if (!kpis) return [];
    return [
      {
        label: 'Waste Revenue',
        value: `${(kpis.salesRevenueRwf ?? 1245000).toLocaleString()} RWF`,
        icon: DollarSign,
        sublabel: 'Monetized lots',
        trendValue: '+12.0%',
        trendPeriod: 'this month',
      },
      {
        label: 'Marketplace Lots',
        value: `${kpis.activeListingsCount} Active`,
        icon: ShoppingBag,
        sublabel: `${kpis.openInquiriesCount} buyer inquiries`,
        trendValue: '+2 new',
        trendPeriod: 'bids',
      },
      {
        label: 'REMA Score',
        value: `${kpis.remaScore} / 100`,
        icon: ShieldCheck,
        sublabel: 'Law N° 48/2018 Certified',
        trendValue: 'Grade A',
        trendPeriod: 'compliance',
      },
      {
        label: 'Avoided Carbon',
        value: '3.8 Tons CO₂e',
        icon: TrendingUp,
        sublabel: 'Methane avoidance',
        trendValue: '-18%',
        trendPeriod: 'footprint',
      },
    ];
  }, [kpis]);

  const activeSlideCards = slideIndex === 0 ? primaryCards : secondaryCards;

  // Transform 14-day generation trends into AreaChart series points with clean dates
  const areaChartPoints = useMemo(() => {
    if (!data?.generationTrends) return [];
    return data.generationTrends.map((d) => {
      const val = chartMetric === 'total' ? d.total : Math.round(d.organic + d.plastic + d.paper);
      return {
        month: d.label,
        value: val,
      };
    });
  }, [data?.generationTrends, chartMetric]);

  if (loading || !data || !kpis) {
    return (
      <div className="space-y-5">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-72" />
          <Skeleton className="h-9 w-64" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[140px] rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Skeleton className="h-[400px] rounded-xl lg:col-span-8" />
          <Skeleton className="h-[400px] rounded-xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Quick-actions header strip exactly matching Admin & District portals */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#64746E] dark:text-[#9CB2A8]">
          Welcome back,{' '}
          <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
            {session?.name ?? 'Amina Ingabire'}
          </span>
          {' · '}
          <span className="font-medium text-[#01402E] dark:text-[#10B981]">
            {data.organization.name}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/organization/listings">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
            >
              My Listings
            </Button>
          </Link>
          <Link href="/organization/compliance">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
            >
              REMA Audit
            </Button>
          </Link>
          <Link href="/organization/sell">
            <Button
              size="sm"
              leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
            >
              List Waste for Sale
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Roomy 4-Card Stat Row with subtle carousel */}
      <div
        className="space-y-2"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[12px] font-medium text-[#7D9188] dark:text-[#9CB2A8]">
            {slideIndex === 0
              ? 'Core Operations & IoT Telemetry (Slide 1/2)'
              : 'Commercial & Statutory Governance (Slide 2/2)'}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSlideIndex(0)}
              className={`h-1.5 rounded-full transition-all ${
                slideIndex === 0
                  ? 'w-6 bg-[#01402E] dark:bg-[#10B981]'
                  : 'w-2 bg-[#D1DDD6] hover:bg-[#A3B8AC] dark:bg-[#1E3A2F]'
              }`}
              aria-label="View slide 1"
            />
            <button
              onClick={() => setSlideIndex(1)}
              className={`h-1.5 rounded-full transition-all ${
                slideIndex === 1
                  ? 'w-6 bg-[#01402E] dark:bg-[#10B981]'
                  : 'w-2 bg-[#D1DDD6] hover:bg-[#A3B8AC] dark:bg-[#1E3A2F]'
              }`}
              aria-label="View slide 2"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={slideIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {activeSlideCards.map((card) => (
              <AdminStatCard
                key={card.label}
                label={card.label}
                value={card.value}
                icon={card.icon}
                sublabel={card.sublabel}
                trendValue={card.trendValue}
                trendPeriod={card.trendPeriod}
                className="p-5"
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 3. Middle Row: 14-Day Trajectory AreaChart (8 cols) + Composition Donut (4 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 8 cols: AreaChart matching Admin & District layouts with zero dead space */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Waste Generation Daily Trajectory (14 Days)
              </h2>
              <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                Smart weighing telemetry classified across all 5 facility bins
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <SegmentedControl
                value={chartMetric}
                onChange={(v) => setChartMetric(v as 'total' | 'diverted')}
                options={[
                  { value: 'total', label: 'Total Waste (kg)' },
                  { value: 'diverted', label: 'Diverted (kg)' },
                ]}
              />
              <Link
                href="/organization/analytics"
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
              >
                Full analytics
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="w-full pt-1">
            <AreaChart
              data={areaChartPoints}
              color="#01402E"
              height={230}
              ariaLabel="14-day facility waste generation trajectory"
              valueSuffix=" kg"
            />
          </div>
        </section>

        {/* Right 4 cols: Compact Composition Snapshot */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-4">
          <div>
            <div className="flex items-center justify-between mb-0.5">
              <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Waste Composition
              </h2>
              <Badge tone="green">Current Month</Badge>
            </div>
            <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
              Monthly facility stream distribution
            </p>

            <div className="my-1.5 flex items-center justify-center">
              <DonutChart
                segments={data.composition.map((c) => ({
                  id: c.type,
                  label: c.label,
                  value: c.weightKg,
                  color: c.color,
                }))}
                totalLabel="Total Waste"
                size={135}
                strokeWidth={17}
                ariaLabel="Waste stream composition breakdown"
              />
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#EFF3F1] dark:border-[#173127]">
              {data.composition.slice(0, 4).map((c) => (
                <div key={c.type} className="flex items-center justify-between text-[12.5px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2 w-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: c.color }}
                    />
                    <span className="font-medium text-[#102A22] dark:text-[#E8F1ED] truncate">
                      {c.label}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 font-mono flex-shrink-0">
                    <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                      {c.weightKg.toLocaleString(undefined, {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}{' '}
                      kg
                    </span>
                    <span className="w-8 text-right text-[11px] font-medium text-[#7D9188] dark:text-[#9CB2A8] tabular-nums">
                      {c.pct.toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 4. Bottom Row: Live Telemetry Log Table (8 cols) + REMA Compliance Card (4 cols) */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left 8 cols: Live Activity Log Table with #01402E header */}
        <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-8 dark:border-[#1E3A2F] dark:bg-[#0D211A] flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#01402E] opacity-75 dark:bg-[#10B981]" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#01402E] dark:bg-[#10B981]" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  Live Smart Bin Activity Log
                </h3>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Automated 5s streaming telemetry from facility optical sensors
                </p>
              </div>
            </div>

            <Link
              href="/organization/settings?tab=bins"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              View all bins
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Time</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Disposal Station</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Classified Stream</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Weight</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Detection Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {data.recentActivity.slice(0, 5).map((ev) => (
                  <tr
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className="cursor-pointer transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[52px]"
                  >
                    <td className="py-3 px-4 font-mono text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                      {new Date(ev.occurredAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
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
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#16A34A] dark:text-[#4ADE80]">
                        <Camera className="h-3.5 w-3.5" />
                        {ev.confidence ? Math.round(ev.confidence * 100) : 96}% verified
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 4 cols: REMA Compliance Card with Spacious Layout */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-4">
          <div>
            <div className="flex items-start justify-between gap-2.5 mb-1">
              <div className="min-w-0">
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold leading-tight text-[#102A22] dark:text-[#E8F1ED]">
                  REMA Environmental Audit
                </h3>
                <p className="mt-0.5 text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Statutory sustainability and waste compliance
                </p>
              </div>
              <Badge tone="green" className="shrink-0 text-[10.5px] mt-0.5 whitespace-nowrap">
                Law N° 48/2018
              </Badge>
            </div>

            <div className="my-3 flex justify-center">
              <ScoreGauge score={kpis.remaScore} size={145} />
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#EFF3F1] dark:border-[#173127] text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-[#5F6F68] dark:text-[#9CB2A8]">Landfill Diversion</span>
                <span className="font-mono font-semibold text-[#01402E] dark:text-[#6EE7B7] tabular-nums">
                  {kpis.diversionRatePct.toFixed(1)}%{' '}
                  <span className="font-sans font-normal text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">(Std: 65%)</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5F6F68] dark:text-[#9CB2A8]">Smart Weighing Bins</span>
                <span className="font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                  5 / 5 Online{' '}
                  <span className="font-sans font-normal text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">(100%)</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5F6F68] dark:text-[#9CB2A8]">Hazardous Manifests</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#16A34A] dark:text-[#4ADE80]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Certified
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EFF3F1] dark:border-[#173127]">
            <Link href="/organization/compliance">
              <Button size="sm" variant="outline" className="w-full">
                View Official Compliance Reports
              </Button>
            </Link>
          </div>
        </section>
      </div>

      {/* Waste Event Inspection Modal */}
      {selectedEvent && (
        <Dialog
          open={Boolean(selectedEvent)}
          onClose={() => setSelectedEvent(null)}
          title="Smart Bin Telemetry Reading"
          subtitle={`Event ID: ${selectedEvent.id}`}
        >
          <div className="space-y-4 text-[13px]">
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-[#F5F7F6] p-4 dark:bg-[#081510] border border-[#EFF3F1] dark:border-[#173127]">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                  Location
                </span>
                <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  {selectedEvent.locationLabel}
                </p>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                  Material Stream
                </span>
                <div className="mt-1">
                  <WasteTypeChip type={selectedEvent.wasteType} size="sm" />
                </div>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                  Recorded Weight
                </span>
                <p className="font-mono font-bold text-[#01402E] dark:text-[#6EE7B7]">
                  +{selectedEvent.weightKg.toFixed(1)} kg
                </p>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#7D9188]">
                  Classification Match
                </span>
                <p className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                  {selectedEvent.confidencePct ?? 96}% verified
                </p>
              </div>
            </div>

            <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
              Timestamp:{' '}
              {new Date(selectedEvent.occurredAt).toLocaleString('en-GB', {
                dateStyle: 'medium',
                timeStyle: 'medium',
              })}
            </p>
          </div>
        </Dialog>
      )}
    </div>
  );
}

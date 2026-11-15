'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Flame,
  Info,
  Plus,
  Trash2,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { Tooltip } from '@/components/ui/Tooltip';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { CompanyKpiCard } from '@/components/ui/CompanyKpiCard';
import { DriverSelect } from '@/components/ui/DriverSelect';
import { AreaChart } from '@/components/charts/AreaChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { CompanyWasteMap } from '@/components/maps/CompanyWasteMap';
import { ScheduleCollectionDialog } from '@/features/company/ScheduleCollectionDialog';
import { useCompanyPortal } from './layout';
import { useMockQuery } from '@/providers/QueryProvider';
import { useToast } from '@/providers/ToastProvider';
import { ALL_WASTE_TYPES, DISTRICT_MAP } from '@/lib/constants/admin';
import {
  COMPANY_SERVICE_DISTRICT_IDS,
  HOTSPOT_SEVERITY_CONFIG,
} from '@/lib/constants/company';
import { getCompanyDashboardSummary } from '@/lib/api/company/dashboard';
import {
  assignDriverToCollection,
  confirmAutoAssignCollections,
  previewAutoAssignCollections,
  type AutoAssignProposal,
} from '@/lib/api/company/collections';
import { mutateStore } from '@/lib/mock/store';
import type { CompanyCollection } from '@/types/company';

export default function CompanyDashboardPage() {
  const router = useRouter();
  const { toast, success, error } = useToast();
  const { refreshTick, portalStatus, triggerRefresh } = useCompanyPortal();

  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [period, setPeriod] = useState<'7d' | '30d' | '6m'>('7d');
  const [kpiSlide, setKpiSlide] = useState<0 | 1>(0);
  const [kpiPaused, setKpiPaused] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  useEffect(() => {
    if (kpiPaused) return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setKpiSlide((prev) => (prev === 0 ? 1 : 0));
    }, 5000);
    return () => window.clearInterval(id);
  }, [kpiPaused]);

  const [autoAssignPreview, setAutoAssignPreview] = useState<AutoAssignProposal[] | null>(null);
  const [autoAssignBusy, setAutoAssignBusy] = useState(false);

  const { data, refetch } = useMockQuery(
    ['company-dashboard', regionFilter, period, refreshTick],
    () => getCompanyDashboardSummary({ districtId: regionFilter, period })
  );

  const kpis = data?.kpis;
  const breakdown = data?.statusBreakdown;

  const kpiCards = useMemo(
    () => [
      {
        id: 'active',
        label: 'Active Collections',
        value: kpis?.activeCollections ?? 49,
        icon: Truck,
        badgeText: `${kpis?.inProgressToday ?? 12} en route`,
        badgeTone: 'neutral' as const,
        subtext: `${kpis?.pendingToday ?? 37} remaining today`,
        sparkline: kpis?.sparklines.active,
        onClick: () => router.push('/company/collections?tab=today'),
      },
      {
        id: 'completed',
        label: 'Completed Today',
        value: `${kpis?.completedToday ?? 41}/${kpis?.targetToday ?? 90}`,
        icon: CheckCircle2,
        badgeText: kpis
          ? `${Math.round((kpis.completedToday / Math.max(1, kpis.targetToday)) * 100)}%`
          : '46%',
        badgeTone: 'positive' as const,
        subtext: 'Daily completion pace',
        sparkline: kpis?.sparklines.completed,
        onClick: () => router.push('/company/collections?status=completed'),
      },
      {
        id: 'tons',
        label: 'Waste Collected',
        value: `${kpis?.wasteCollectedMonthTons ?? 28.4} t`,
        icon: Trash2,
        badgeText: '+11.4%',
        badgeTone: 'positive' as const,
        subtext: 'Collected this month',
        sparkline: kpis?.sparklines.tons,
      },
      {
        id: 'ontime',
        label: 'On-Time Rate',
        value: `${kpis?.onTimeRatePct ?? 92}%`,
        icon: Clock,
        badgeText: 'Target 90%',
        badgeTone:
          (kpis?.onTimeRatePct ?? 92) >= 90 ? ('positive' as const) : ('warning' as const),
        subtext: `${kpis?.delayedToday ?? 3} delayed stops today`,
        sparkline: kpis?.sparklines.onTime,
        onClick: () => router.push('/company/collections?status=delayed'),
      },
      {
        id: 'drivers',
        label: 'Drivers on Duty',
        value: `${kpis?.driversOnDuty ?? 21}/${kpis?.driversTotal ?? 24}`,
        icon: Users,
        badgeText: `${kpis?.driversAvailable ?? 6} free`,
        badgeTone: 'neutral' as const,
        subtext: `${kpis?.driversOnRoute ?? 12} on route · ${kpis?.driversOnBreak ?? 3} break`,
        sparkline: kpis?.sparklines.drivers,
        onClick: () => router.push('/company/drivers'),
      },
      {
        id: 'hotspots',
        label: 'Active Hotspots',
        value: kpis?.activeHotspots ?? 7,
        icon: Flame,
        critical: (kpis?.highSeverityHotspots ?? 0) > 0,
        badgeText: `${kpis?.highSeverityHotspots ?? 3} critical`,
        badgeTone: 'danger' as const,
        subtext: 'Avg fill >= 75% or overflows',
        sparkline: kpis?.sparklines.hotspots,
      },
    ],
    [kpis, router]
  );

  // Slideshow window: 4 spacious cards at a time (0..3 on slide 1, 2..5 on slide 2)
  const visibleKpis = useMemo(
    () => (kpiSlide === 0 ? kpiCards.slice(0, 4) : kpiCards.slice(2, 6)),
    [kpiCards, kpiSlide]
  );

  // Single-tone area series for calm, restrained visual hierarchy
  const wasteTrendSeries = useMemo(() => {
    const raw = data?.wasteSeries ?? [];
    return raw.map((pt) => {
      const total = ALL_WASTE_TYPES.reduce((sum, t) => sum + (pt[t] ?? 0), 0);
      return {
        month: pt.label,
        value: Number(total.toFixed(1)),
      };
    });
  }, [data?.wasteSeries]);

  const donutSegments = useMemo(() => {
    if (!breakdown) return [];
    return [
      {
        id: 'completed',
        label: 'Completed',
        value: breakdown.completed,
        color: '#01402E',
        onClick: () => router.push('/company/collections?status=completed'),
      },
      {
        id: 'in_progress',
        label: 'In progress',
        value: breakdown.inProgress,
        color: '#2F855A',
        onClick: () => router.push('/company/collections?status=in_progress'),
      },
      {
        id: 'pending',
        label: 'Pending',
        value: breakdown.pending,
        color: '#CBD5E1',
        onClick: () => router.push('/company/collections?status=pending'),
      },
    ];
  }, [breakdown, router]);

  const handleAssignUnassigned = async (collectionId: string, driverId: string) => {
    try {
      const res = await assignDriverToCollection(collectionId, driverId);
      const drv = data?.allDrivers.find((d) => d.id === driverId);
      triggerRefresh();
      refetch();
      toast({
        variant: 'success',
        title: `Assigned ${drv?.name ?? 'driver'}`,
        description: `Dispatched to ${res.updated?.areaName ?? 'collection'}`,
        actionLabel: 'Undo',
        onAction: () => {
          void assignDriverToCollection(collectionId, res.previousDriverId).then(() => {
            triggerRefresh();
            refetch();
          });
        },
      });
    } catch (err) {
      error('Could not assign driver', err instanceof Error ? err.message : undefined);
    }
  };

  const handleAssignHotspotDriver = (hotspotId: string, driverId: string) => {
    if (portalStatus.readOnly) return;
    const drv = data?.allDrivers.find((d) => d.id === driverId);
    mutateStore((db) => {
      const target = db.companyHotspots.find((h) => h.id === hotspotId);
      if (target) target.assignedDriverId = driverId;
    });
    success('Hotspot response dispatched', `${drv?.name ?? 'Driver'} assigned to high-fill area.`);
    triggerRefresh();
    refetch();
  };

  const handleOpenAutoAssign = async () => {
    try {
      const proposals = await previewAutoAssignCollections();
      if (proposals.length === 0) {
        success('All queues covered', 'There are no unassigned collections remaining.');
        return;
      }
      setAutoAssignPreview(proposals);
    } catch (err) {
      error('Preview failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleConfirmAutoAssign = async () => {
    if (!autoAssignPreview || autoAssignPreview.length === 0) return;
    setAutoAssignBusy(true);
    try {
      const pairs = autoAssignPreview.map((p) => ({
        collectionId: p.collectionId,
        driverId: p.driverId,
      }));
      const res = await confirmAutoAssignCollections(pairs);
      success('Auto-assign complete', `${res.count} collections assigned by proximity & load.`);
      setAutoAssignPreview(null);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Auto-assign failed', err instanceof Error ? err.message : undefined);
    } finally {
      setAutoAssignBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact quick-actions strip (page title lives in Topbar) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#5F6F68] dark:text-[#9CB2A8]">
          Operating as{' '}
          <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {portalStatus.companyName}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-44">
            <Select
              aria-label="Filter dashboard by service region"
              value={regionFilter}
              options={[
                { value: 'all', label: 'All regions (4)' },
                ...COMPANY_SERVICE_DISTRICT_IDS.map((id) => ({
                  value: id,
                  label: DISTRICT_MAP[id]?.name ?? id,
                })),
              ]}
              onChange={(e) => setRegionFilter(e.target.value)}
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            disabled={!portalStatus.canSchedule || portalStatus.readOnly}
            onClick={() => setScheduleOpen(true)}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Schedule collection
          </Button>
        </div>
      </div>

      {/* Automated 4-card KPI Slideshow */}
      <section
        aria-label="Key metrics"
        onMouseEnter={() => setKpiPaused(true)}
        onMouseLeave={() => setKpiPaused(false)}
        onFocusCapture={() => setKpiPaused(true)}
        onBlurCapture={() => setKpiPaused(false)}
        className="space-y-2.5"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={kpiSlide}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {visibleKpis.map((card) => (
              <CompanyKpiCard
                key={card.id}
                label={card.label}
                value={card.value}
                icon={card.icon}
                badgeText={card.badgeText}
                badgeTone={card.badgeTone}
                subtext={card.subtext}
                sparkline={card.sparkline}
                critical={card.critical}
                onClick={card.onClick}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          {[0, 1].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setKpiSlide(idx as 0 | 1)}
              aria-label={`Show metrics group ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                kpiSlide === idx
                  ? 'w-5 bg-[#01402E] dark:bg-[#10B981]'
                  : 'w-1.5 bg-[#D4E0DA] hover:bg-[#9FB7AC] dark:bg-[#1E3A2F]'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-8 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Waste collected
              </h2>
              <p className="text-[12px] text-[#7D9188]">
                Total tonnage collected across active service districts
              </p>
            </div>
            <SegmentedControl
              ariaLabel="Waste collected timeframe"
              value={period}
              onChange={(v) => setPeriod(v)}
              options={[
                { value: '7d', label: '7 days' },
                { value: '30d', label: '30 days' },
                { value: '6m', label: '6 months' },
              ]}
            />
          </div>

          <AreaChart
            data={wasteTrendSeries}
            color="#01402E"
            height={230}
            ariaLabel="Company waste collected trend"
            valueSuffix="t"
          />
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div>
            <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Collection status
            </h2>
            <p className="text-[12px] text-[#7D9188]">
              Today&apos;s {breakdown?.todayTotal ?? 90} scheduled pickups
            </p>
          </div>

          <div className="my-4 flex justify-center">
            <DonutChart
              segments={donutSegments}
              totalLabel="Today"
              size={180}
              strokeWidth={22}
              ariaLabel="Today collection status donut"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-[#EFF4F1] pt-3 text-center dark:border-[#173127]">
            {donutSegments.map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={seg.onClick}
                className="rounded-lg p-1.5 transition-colors hover:bg-[#F7F9F8] dark:hover:bg-[#132E24]"
              >
                <span className="flex items-center justify-center gap-1 text-[11px] text-[#7D9188]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: seg.color }} />
                  {seg.label}
                </span>
                <p className="mt-0.5 text-[15px] font-bold text-[#102A22] tabular-nums dark:text-[#E8F1ED]">
                  {seg.value}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage Map & Priority Hotspots */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-7 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="mb-3">
            <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Service Region Coverage
            </h2>
            <p className="text-[12px] text-[#7D9188]">
              Select a service zone or toggle map layers
            </p>
          </div>

          <CompanyWasteMap
            mode="region"
            height={340}
            bins={data?.mapBins ?? []}
            hotspots={data?.hotspots ?? []}
            drivers={data?.allDrivers ?? []}
            routes={data?.routes ?? []}
            regionStats={data?.regionStats ?? []}
            activeDistrictId={regionFilter}
            onSelectRegion={(id) => setRegionFilter(id)}
            onSelectDriver={(driverId) => router.push(`/company/drivers/${driverId}`)}
          />
        </div>

        <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Priority hotspots
              </h2>
              <Tooltip
                side="top"
                content="Flagged when area avg fill >= 75% or >= 2 overflows occur in 7 days."
              >
                <button
                  type="button"
                  aria-label="Hotspot detection rule"
                  className="text-[#7D9188] hover:text-[#102A22]"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
            </div>
            <Badge tone="neutral">{data?.hotspots.length ?? 0} flagged</Badge>
          </div>

          <div className="space-y-2.5">
            {(data?.hotspots ?? []).slice(0, 4).map((hs) => {
              const sev = HOTSPOT_SEVERITY_CONFIG[hs.severity];
              return (
                <div
                  key={hs.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#EFF4F1] bg-[#FAFBF9] px-3.5 py-2.5 dark:border-[#173127] dark:bg-[#081510]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: sev.color }}
                      />
                      <p className="truncate text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                        {hs.areaName}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[#7D9188]">
                      {DISTRICT_MAP[hs.districtId]?.name ?? hs.districtId} · {hs.avgFillPct}% avg
                      fill
                    </p>
                  </div>

                  <DriverSelect
                    drivers={data?.allDrivers ?? []}
                    value={hs.assignedDriverId}
                    targetLat={hs.lat}
                    targetLng={hs.lng}
                    disabled={portalStatus.readOnly}
                    placeholder="Dispatch"
                    onSelect={(driverId) => handleAssignHotspotDriver(hs.id, driverId)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Unassigned Dispatch Queue */}
      <DataTable<CompanyCollection>
        data={(data?.unassignedCollections ?? []).slice(0, 5)}
        rowKey={(col) => col.id}
        headerBar={
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Driver assignment queue
              </h2>
              <p className="text-[12px] text-[#7D9188]">
                Unassigned collections awaiting driver dispatch
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                disabled={portalStatus.readOnly || (data?.unassignedCollections.length ?? 0) === 0}
                onClick={handleOpenAutoAssign}
                leftIcon={<UserCheck className="h-3.5 w-3.5 text-[#01402E] dark:text-[#6EE7B7]" />}
              >
                Auto-assign all
              </Button>
              <Link
                href="/company/collections?driverId=unassigned"
                className="text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
              >
                View all
              </Link>
            </div>
          </div>
        }
        columns={
          [
            {
              id: 'pickup',
              header: 'Pickup',
              render: (col) => (
                <div>
                  <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {col.code} · {col.areaName}
                  </p>
                  <p className="text-[11.5px] text-[#7D9188]">
                    {DISTRICT_MAP[col.districtId]?.name ?? col.districtId}
                  </p>
                </div>
              ),
            },
            {
              id: 'window',
              header: 'Window',
              render: (col) => (
                <span className="whitespace-nowrap tabular-nums text-[#5F6F68] dark:text-[#9CB2A8]">
                  {col.windowStart}–{col.windowEnd}
                </span>
              ),
            },
            {
              id: 'load',
              header: 'Est. Load',
              render: (col) => (
                <span className="whitespace-nowrap tabular-nums">{col.estimatedKg} kg</span>
              ),
            },
            {
              id: 'driver',
              header: 'Driver',
              align: 'right',
              render: (col) => (
                <div className="flex justify-end">
                  <DriverSelect
                    drivers={data?.allDrivers ?? []}
                    targetLat={col.lat}
                    targetLng={col.lng}
                    disabled={portalStatus.readOnly}
                    onSelect={(driverId) => handleAssignUnassigned(col.id, driverId)}
                  />
                </div>
              ),
            },
          ] as ColumnDef<CompanyCollection>[]
        }
        emptyState={
          <EmptyState
            icon={<CheckCircle2 className="h-5 w-5" />}
            title="All queues covered"
            description="All scheduled collections currently have a driver assigned."
          />
        }
      />

      <ScheduleCollectionDialog
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        canSchedule={portalStatus.canSchedule}
        onCreated={() => {
          triggerRefresh();
          refetch();
        }}
      />

      <Dialog
        open={Boolean(autoAssignPreview)}
        onClose={() => setAutoAssignPreview(null)}
        title="Auto-Assign Recommendations"
        subtitle="Proposed matches balance nearest driver distance with active stop loads."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="max-h-72 overflow-y-auto rounded-xl border border-[#E6ECE9] dark:border-[#1E3A2F]">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="px-4 py-3 text-[12.5px] font-medium text-white">Collection</th>
                  <th className="px-4 py-3 text-[12.5px] font-medium text-white">Window</th>
                  <th className="px-4 py-3 text-[12.5px] font-medium text-white">Proposed Driver</th>
                  <th className="px-4 py-3 text-right text-[12.5px] font-medium text-white">
                    Distance
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#152D24]">
                {(autoAssignPreview ?? []).map((p) => (
                  <tr
                    key={p.collectionId}
                    className="text-[13px] text-[#102A22] hover:bg-[#F5F9F7] dark:text-[#E8F1ED] dark:hover:bg-[#122B22]"
                  >
                    <td className="px-4 py-3 font-medium">
                      {p.collectionCode} · {p.areaName}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#7D9188]">{p.windowStart}</td>
                    <td className="px-4 py-3 font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                      {p.driverName} ({p.currentLoad} stops)
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{p.distanceKm} km</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAutoAssignPreview(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={autoAssignBusy}
              onClick={handleConfirmAutoAssign}
            >
              Confirm {autoAssignPreview?.length ?? 0} assignments
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

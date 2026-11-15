'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  TrendingUp,
  Truck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { AreaChart } from '@/components/charts/AreaChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMockQuery } from '@/providers/QueryProvider';
import { subscribeStore } from '@/lib/mock/store';
import { subscribePortalEvent } from '@/lib/events/bus';
import {
  getDistrictDashboardSummary,
  type ZonePerformanceRow,
} from '@/lib/api/district/dashboard';
import { listDistrictPayers } from '@/lib/api/district/payers';
import {
  KIMIRONKO_ZONES,
  PAYMENT_STATUS_CONFIG,
  formatRwf,
} from '@/lib/constants/district';
import { RegisterPayerDialog } from '@/features/district/RegisterPayerDialog';
import { RecordPaymentDialog } from '@/features/district/RecordPaymentDialog';
import type { KimironkoZone } from '@/types/district';

export default function DistrictDashboardPage() {
  const [zoneFilter, setZoneFilter] = useState<KimironkoZone | 'all'>('all');
  const [chartMetric, setChartMetric] = useState<'revenue' | 'rate'>('revenue');
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const { data: summary, isLoading: loading, refetch } = useMockQuery(
    ['district', 'dashboard', zoneFilter],
    () => getDistrictDashboardSummary(zoneFilter)
  );

  const { data: allPayers } = useMockQuery(
    ['district', 'payers-for-dialog'],
    () => listDistrictPayers()
  );

  useEffect(() => {
    const unsubStore = subscribeStore(() => refetch());
    const unsubEvent = subscribePortalEvent('*', () => refetch());
    return () => {
      unsubStore();
      unsubEvent();
    };
  }, [refetch]);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev === 0 ? 1 : 0));
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const zoneColumns: ColumnDef<ZonePerformanceRow>[] = [
    {
      key: 'zone',
      header: 'Zone (Cell)',
      render: (row) => (
        <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{row.zone}</span>
      ),
    },
    {
      key: 'payers',
      header: 'Payers',
      align: 'right',
      render: (row) => <span className="tabular-nums text-[#5F6F68] dark:text-[#9CB2A8]">{row.payersCount}</span>,
    },
    {
      key: 'paid',
      header: 'Paid',
      align: 'right',
      render: (row) => <span className="tabular-nums text-[#5F6F68] dark:text-[#9CB2A8]">{row.paidCount}</span>,
    },
    {
      key: 'overdue',
      header: 'Overdue',
      align: 'right',
      render: (row) => (
        <Badge tone={row.overdueCount > 0 ? 'red' : 'green'}>
          {row.overdueCount}
        </Badge>
      ),
    },
    {
      key: 'collected',
      header: 'Collected',
      align: 'right',
      render: (row) => (
        <span className="font-semibold tabular-nums text-[#102A22] dark:text-[#E8F1ED]">
          {formatRwf(row.collectedRwf)}
        </span>
      ),
    },
    {
      key: 'rate',
      header: 'Payment Rate',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[#E5ECE8] sm:block dark:bg-[#1E3A2F]">
            <div
              className="h-full rounded-full bg-[#01402E] dark:bg-[#10B981]"
              style={{ width: `${Math.min(100, Math.max(0, row.paymentRatePct))}%` }}
            />
          </div>
          <span className="font-bold tabular-nums text-[#01402E] dark:text-[#6EE7B7]">
            {row.paymentRatePct}%
          </span>
        </div>
      ),
    },
  ];

  const primaryCards = summary
    ? [
        {
          label: 'Registered Payers',
          value: summary.totalPayers.toLocaleString('en-US'),
          icon: Users,
          sublabel: `${summary.residentCount} residents · ${summary.businessCount} businesses`,
        },
        {
          label: 'Monthly Revenue',
          value: formatRwf(summary.monthlyRevenueRwf),
          icon: Wallet,
          sublabel: `Target ${formatRwf(summary.expectedMonthlyRevenueRwf)}`,
          trendValue: '+6.4%',
          trendPeriod: 'vs Oct',
        },
        {
          label: 'Payment Rate',
          value: `${summary.paymentRatePct}%`,
          icon: TrendingUp,
          sublabel: `${summary.paidCount} paid · ${summary.partialCount} partial`,
        },
        {
          label: 'Overdue & Holds',
          value: summary.overdueCount,
          icon: ShieldAlert,
          sublabel: `${summary.holdsActiveCount} pickup holds active`,
        },
      ]
    : [];

  const secondaryCards = summary
    ? [
        {
          label: 'Verified Collections',
          value: `${summary.verifiedCollectionsCount}/${summary.totalCollectionsCount}`,
          icon: Truck,
          sublabel: 'Linked to district payers',
        },
        {
          label: 'Outstanding Balance',
          value: formatRwf(summary.outstandingBalanceRwf),
          icon: CreditCard,
          sublabel: 'Pending Nov 2026 fees',
        },
        {
          label: 'Paid Accounts',
          value: summary.paidCount,
          icon: CheckCircle2,
          sublabel: 'Cleared for uninterrupted pickup',
        },
        {
          label: 'Unread Alerts',
          value: summary.unreadNotifications,
          icon: Bell,
          sublabel: 'District notices & holds',
        },
      ]
    : [];

  const activeSlideCards = slideIndex === 0 ? primaryCards : secondaryCards;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Gasabo District Overview"
        description="District-wide waste fee compliance, revenue collection, and pickup verification across sectors & cells."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-40">
              <Select
                ariaLabel="Filter by zone"
                value={zoneFilter}
                onChange={(v) => setZoneFilter(v as KimironkoZone | 'all')}
                options={[
                  { value: 'all', label: 'All zones' },
                  ...KIMIRONKO_ZONES.map((z) => ({ value: z, label: z })),
                ]}
              />
            </div>
            <Button variant="secondary" onClick={() => setPaymentOpen(true)}>
              <CreditCard className="h-4 w-4" />
              Record payment
            </Button>
            <Button onClick={() => setRegisterOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Register payer
            </Button>
          </div>
        }
      />

      {/* Automated 4-Card KPI Slideshow */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="space-y-2.5"
      >
        <div className="flex items-center justify-between text-xs text-[#7D9188] dark:text-[#9CB2A8]">
          <span>
            {slideIndex === 0 ? 'Core District Metrics' : 'Operations & Balances'}
          </span>
          <div className="flex items-center gap-1.5">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Show KPI slide ${idx + 1}`}
                onClick={() => setSlideIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  slideIndex === idx ? 'w-5 bg-[#01402E] dark:bg-[#10B981]' : 'w-1.5 bg-[#CBD5E1] dark:bg-[#1E3A2F]'
                }`}
              />
            ))}
          </div>
        </div>

        {loading || !summary ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : (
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
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        <div className="flex h-full flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] lg:col-span-2 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                {chartMetric === 'revenue' ? 'Monthly Fee Revenue' : 'Payment Compliance Rate'}
              </h2>
              <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                6-month Gasabo District trend ({zoneFilter === 'all' ? 'All zones' : zoneFilter})
              </p>
            </div>
            <SegmentedControl
              value={chartMetric}
              onChange={(v) => setChartMetric(v as 'revenue' | 'rate')}
              options={[
                { value: 'revenue', label: 'Revenue (RWF)' },
                { value: 'rate', label: 'Payment Rate (%)' },
              ]}
            />
          </div>
          {loading || !summary ? (
            <Skeleton className="h-60 w-full" />
          ) : (
            <AreaChart
              data={chartMetric === 'revenue' ? summary.revenueSeries : summary.paymentRateSeries}
              color="#01402E"
              height={230}
              ariaLabel="District monthly trend"
              valueSuffix={chartMetric === 'revenue' ? ' RWF' : '%'}
            />
          )}
        </div>

        <div className="flex h-full flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div>
            <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
              Payer Status Breakdown
            </h2>
            <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">Current billing cycle distribution</p>
          </div>

          <div className="my-auto flex items-center justify-center py-3">
            {loading || !summary ? (
              <Skeleton className="h-44 w-44 rounded-full" />
            ) : (
              <DonutChart
                segments={summary.statusSegments}
                totalLabel="Payers"
                size={180}
                strokeWidth={22}
                ariaLabel="Payer payment status breakdown"
              />
            )}
          </div>

          {summary && (
            <div className="grid grid-cols-2 gap-2 border-t border-[#EFF3F1] pt-3 text-[11.5px] dark:border-[#173127]">
              {summary.statusSegments.map((seg) => {
                const pct =
                  summary.totalPayers > 0
                    ? Math.round((seg.value / summary.totalPayers) * 100)
                    : 0;
                return (
                  <div
                    key={seg.id}
                    className="flex items-center justify-between gap-1.5 rounded-md bg-[#FAFBF9] px-2 py-1.5 dark:bg-[#081510]"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate text-[#5F6F68] dark:text-[#9CB2A8]">
                        {seg.label}
                      </span>
                    </div>
                    <span className="tabular-nums font-bold text-[#102A22] dark:text-[#E8F1ED]">
                      {seg.value}{' '}
                      <span className="font-normal text-[#7D9188]">({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Zone Performance Table & Overdue Alerts */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DataTable
            data={summary?.zonePerformance ?? []}
            columns={zoneColumns}
            rowKey={(r) => r.zone}
            loading={loading}
            headerBar={
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    Zone Performance
                  </h2>
                  <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                    Collection efficiency across Gasabo District zones & cells
                  </p>
                </div>
                <Link
                  href="/district/payers"
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                >
                  Manage payers
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            }
          />
        </div>

        <section className="flex flex-col overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          {/* Header matching Zone Performance exactly */}
          <div className="flex items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Overdue Accounts
              </h2>
              <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                Requiring collection hold or SMS reminder
              </p>
            </div>
            <Link
              href="/district/payers?status=overdue"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col p-4.5">
            {loading || !summary ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
              </div>
            ) : summary.overdueAlerts.length === 0 ? (
              <div className="my-auto py-8 text-center">
                <p className="text-sm font-medium text-[#102A22] dark:text-[#E8F1ED]">
                  No overdue accounts
                </p>
                <p className="text-xs text-[#7D9188] dark:text-[#9CB2A8]">All payers in this selection are up to date.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {summary.overdueAlerts.slice(0, 3).map((payer) => {
                  const statusCfg = PAYMENT_STATUS_CONFIG[payer.paymentStatus];
                  return (
                    <Link
                      key={payer.id}
                      href={`/district/payers/${payer.id}`}
                      className="group flex items-start gap-3 rounded-lg border border-[#EFF4F1] bg-[#FAFBF9] p-3 transition-colors hover:border-[#B9D5C6] dark:border-[#173127] dark:bg-[#081510]"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-400">
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-[13px] font-semibold text-[#102A22] group-hover:text-[#01402E] dark:text-[#E8F1ED] dark:group-hover:text-[#6EE7B7]">
                            {payer.name}
                          </p>
                          <span className="shrink-0 text-[12px] font-bold tabular-nums text-[#102A22] dark:text-[#E8F1ED]">
                            {formatRwf(payer.balanceRwf)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2 text-[11.5px] text-[#7D9188]">
                          <span>
                            {payer.zone} · {payer.overdueDays}d overdue
                          </span>
                          <Badge tone={payer.holdActive ? 'red' : statusCfg.tone}>
                            {payer.holdActive ? 'Hold active' : statusCfg.label}
                          </Badge>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {summary && summary.holdsActiveCount > 0 && (
              <div className="mt-3.5 flex items-center gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-2.5 text-[11.5px] font-medium text-[#92400E] dark:border-[#5C4410] dark:bg-[#2A1E08] dark:text-[#FCD34D]">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#D97706]" />
                <span>
                  <strong>{summary.holdsActiveCount} accounts</strong> have active pickup holds synced with Company dispatch.
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      <RegisterPayerDialog
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onSuccess={refetch}
      />

      <RecordPaymentDialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        payers={allPayers ?? []}
        onSuccess={refetch}
      />
    </div>
  );
}

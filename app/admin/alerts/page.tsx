'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertOctagon,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  CheckCircle2,
  Eye,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import type { Alert } from '@/types/admin';
import { formatNumber, formatRelativeTime } from '@/lib/format';
import { cn, getAlertSourceHref } from '@/lib/utils';
import {
  acknowledgeAlert,
  acknowledgeAllAlerts,
  getAlertsSummary,
  listAlerts,
} from '@/lib/api/alerts';
import { useMockQuery } from '@/providers/QueryProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { AlertDetailsDrawer } from '@/features/alerts/AlertDetailsDrawer';
import { ResolveAlertDialog } from '@/features/alerts/ResolveAlertDialog';

export default function AdminAlertsPage() {
  const { t } = useI18n();
  const { success, error: toastError } = useToast();

  const [tab, setTab] = useState<'open' | 'acknowledged' | 'resolved' | 'all'>('open');
  const [severity, setSeverity] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [type, setType] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [drawerAlert, setDrawerAlert] = useState<Alert | null>(null);
  const [resolvingAlert, setResolvingAlert] = useState<Alert | null>(null);
  const [ackAllBusy, setAckAllBusy] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const summaryQuery = useMockQuery(['alerts-summary'], getAlertsSummary);
  const alertsQuery = useMockQuery(
    ['alerts-list', tab, severity, type, debouncedSearch, page],
    () => listAlerts({ tab, severity, type, search: debouncedSearch, page, pageSize: 20 })
  );

  const handleAcknowledge = async (alert: Alert) => {
    try {
      const updated = await acknowledgeAlert(alert.id);
      success('Alert acknowledged', alert.title);
      if (drawerAlert?.id === alert.id) setDrawerAlert(updated);
      void alertsQuery.refetch();
      void summaryQuery.refetch();
    } catch (err) {
      toastError('Action failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleAcknowledgeAll = async () => {
    setAckAllBusy(true);
    try {
      const count = await acknowledgeAllAlerts();
      success('All open alerts acknowledged', `${count} alerts updated`);
      void alertsQuery.refetch();
      void summaryQuery.refetch();
    } catch (err) {
      toastError('Action failed', err instanceof Error ? err.message : undefined);
    } finally {
      setAckAllBusy(false);
    }
  };

  const summary = summaryQuery.data;
  const hasFilters = Boolean(searchInput) || severity !== 'all' || type !== 'all';

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={t('alerts.title')}
        subtitle={t('alerts.subtitle')}
        actions={
          <Button
            size="sm"
            variant="outline"
            disabled={(summary?.open ?? 0) === 0}
            loading={ackAllBusy}
            onClick={() => void handleAcknowledgeAll()}
            leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
          >
            Acknowledge all open
          </Button>
        }
      />

      {/* 4 summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStatCard
          label="Open Alerts"
          value={formatNumber(summary?.open ?? 0)}
          icon={BellRing}
          sublabel="Requires action"
          active={tab === 'open'}
          onClick={() => {
            setTab('open');
            setPage(1);
          }}
        />
        <AdminStatCard
          label="Critical Open"
          value={formatNumber(summary?.critical ?? 0)}
          icon={AlertOctagon}
          sublabel="High priority incidents"
          onClick={() => {
            setTab('open');
            setSeverity('critical');
            setPage(1);
          }}
        />
        <AdminStatCard
          label="Acknowledged"
          value={formatNumber(summary?.acknowledged ?? 0)}
          icon={Eye}
          sublabel="Assigned & monitored"
          active={tab === 'acknowledged'}
          onClick={() => {
            setTab('acknowledged');
            setPage(1);
          }}
        />
        <AdminStatCard
          label="Resolved Today"
          value={formatNumber(summary?.resolvedToday ?? 0)}
          icon={CheckCircle2}
          sublabel="Closed incidents"
          active={tab === 'resolved'}
          onClick={() => {
            setTab('resolved');
            setPage(1);
          }}
        />
      </div>

      <div className="rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <Tabs
          activeTab={tab}
          onChange={(next) => {
            setTab(next);
            setPage(1);
          }}
          tabs={[
            { id: 'open', label: 'Open', count: summary?.open },
            { id: 'acknowledged', label: 'Acknowledged', count: summary?.acknowledged },
            { id: 'resolved', label: 'Resolved' },
            { id: 'all', label: t('common.all') },
          ]}
        />

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D9188]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search alert title, description, or source..."
              className="h-9 w-full rounded-lg border border-[#E5ECE8] bg-[#F5F7F6] pl-9 pr-3 text-[13px] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510]"
            />
          </div>

          <select
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value as typeof severity);
              setPage(1);
            }}
            aria-label="Filter by severity"
            className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] lg:col-span-3 dark:border-[#1E3A2F] dark:bg-[#081510]"
          >
            <option value="all">All severities</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
          </select>

          <div className="flex items-center gap-2 lg:col-span-4">
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by alert type"
              className="h-9 flex-1 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] dark:border-[#1E3A2F] dark:bg-[#081510]"
            >
              <option value="all">All alert types</option>
              <option value="bin_overflow">Bin overflow</option>
              <option value="bin_offline">Bin offline</option>
              <option value="company_pending_verification">Company verification</option>
              <option value="district_portal_pending">District portal</option>
              <option value="failed_logins">Failed logins</option>
              <option value="service_degraded">Service degraded</option>
            </select>
            {hasFilters && (
              <IconButton
                label={t('common.clearFilters')}
                variant="outline"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setSeverity('all');
                  setType('all');
                  setPage(1);
                }}
              >
                <X className="h-4 w-4" />
              </IconButton>
            )}
          </div>
        </div>
      </div>

      {/* Alert cards */}
      {alertsQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : alertsQuery.error ? (
        <ErrorState onRetry={() => void alertsQuery.refetch()} />
      ) : (alertsQuery.data?.items ?? []).length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="No alerts match this view"
          description="Try switching tabs or clearing your active filters."
        />
      ) : (
        <div className="space-y-3">
          {(alertsQuery.data?.items ?? []).map((alert) => {
            const borderEdge =
              alert.severity === 'critical'
                ? 'border-l-[#DC2626]'
                : alert.severity === 'warning'
                  ? 'border-l-[#D97706]'
                  : 'border-l-[#0284C7]';

            return (
              <div
                key={alert.id}
                onClick={() => setDrawerAlert(alert)}
                className={cn(
                  'flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border border-[#E5ECE8] border-l-4 bg-white p-4 shadow-xs transition-colors hover:border-[#B9D5C6] sm:flex-row sm:items-center dark:border-[#1E3A2F] dark:bg-[#0D211A]',
                  borderEdge
                )}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        alert.severity === 'critical'
                          ? 'red'
                          : alert.severity === 'warning'
                            ? 'amber'
                            : 'blue'
                      }
                      className="capitalize"
                    >
                      {alert.severity}
                    </Badge>
                    <Badge
                      tone={
                        alert.status === 'resolved'
                          ? 'green'
                          : alert.status === 'acknowledged'
                            ? 'amber'
                            : 'neutral'
                      }
                      className="capitalize"
                    >
                      {alert.status}
                    </Badge>
                    <span className="text-[11.5px] text-[#7D9188]">
                      {formatRelativeTime(alert.createdAt)}
                    </span>
                  </div>

                  <p className="text-[14px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {alert.title}
                  </p>
                  <p className="text-[12.5px] text-[#5A6F66] dark:text-[#9CB2A8]">
                    {alert.description}
                  </p>

                  <Link
                    href={getAlertSourceHref(alert.source)}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                  >
                    {alert.source.label} <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {alert.status === 'open' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void handleAcknowledge(alert)}
                      leftIcon={<Check className="h-3.5 w-3.5" />}
                    >
                      Acknowledge
                    </Button>
                  )}
                  {alert.status !== 'resolved' && (
                    <Button
                      size="sm"
                      onClick={() => setResolvingAlert(alert)}
                      leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
                    >
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            );
          })}

          {alertsQuery.data && alertsQuery.data.total > 20 && (
            <div className="overflow-hidden rounded-2xl border border-[#E5ECE8] bg-white dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <Pagination
                page={page}
                pageSize={20}
                total={alertsQuery.data.total}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      <AlertDetailsDrawer
        alert={drawerAlert}
        onClose={() => setDrawerAlert(null)}
        onAcknowledge={(a) => void handleAcknowledge(a)}
        onResolve={(a) => setResolvingAlert(a)}
      />

      <ResolveAlertDialog
        open={Boolean(resolvingAlert)}
        onClose={() => setResolvingAlert(null)}
        alert={resolvingAlert}
        onResolved={() => {
          setDrawerAlert(null);
          void alertsQuery.refetch();
          void summaryQuery.refetch();
        }}
      />
    </div>
  );
}


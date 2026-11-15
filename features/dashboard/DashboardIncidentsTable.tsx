'use client';

import React, { useState } from 'react';
import { ChevronDown, ListFilter } from 'lucide-react';
import type { Alert } from '@/types/admin';
import { acknowledgeAlert, listAlerts } from '@/lib/api/alerts';
import { formatRelativeTime } from '@/lib/format';
import { useMockQuery } from '@/providers/QueryProvider';
import { useToast } from '@/providers/ToastProvider';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { AlertDetailsDrawer } from '@/features/alerts/AlertDetailsDrawer';
import { ResolveAlertDialog } from '@/features/alerts/ResolveAlertDialog';

const ALERT_TYPE_LABELS: Record<Alert['type'], string> = {
  bin_overflow: 'Bin Overflow',
  bin_offline: 'Offline Sensor',
  company_pending_verification: 'Pending Verification',
  district_portal_pending: 'District Portal',
  failed_logins: 'Failed Logins',
  service_degraded: 'Service Degraded',
};

const ALERT_STATUS_LABELS: Record<Alert['status'], string> = {
  open: 'Pending',
  acknowledged: 'Acknowledged',
  resolved: 'Resolved',
};

export function DashboardIncidentsTable({ onMutated }: { onMutated: () => void }) {
  const { success, error: toastError } = useToast();
  const [severity, setSeverity] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [rowLimit, setRowLimit] = useState<10 | 25>(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drawerAlert, setDrawerAlert] = useState<Alert | null>(null);
  const [resolvingAlert, setResolvingAlert] = useState<Alert | null>(null);

  const alertsQuery = useMockQuery(
    ['dashboard-incidents', severity, rowLimit],
    () => listAlerts({ tab: 'all', severity, page: 1, pageSize: rowLimit })
  );

  const handleAcknowledge = async (alert: Alert) => {
    try {
      const updated = await acknowledgeAlert(alert.id);
      success('Alert acknowledged', alert.title);
      if (drawerAlert?.id === alert.id) setDrawerAlert(updated);
      void alertsQuery.refetch();
      onMutated();
    } catch (err) {
      toastError('Action failed', err instanceof Error ? err.message : undefined);
    }
  };

  const rows = alertsQuery.data?.items ?? [];

  const columns: ColumnDef<Alert>[] = [
    {
      id: 'type',
      header: 'Type',
      render: (a) => (
        <span className="font-medium text-[#111827] dark:text-[#E8F1ED]">
          {ALERT_TYPE_LABELS[a.type] ?? a.type}
        </span>
      ),
    },
    {
      id: 'location',
      header: 'Location',
      render: (a) => (
        <span className="text-[#374151] dark:text-[#CBD5D0]">{a.source.label}</span>
      ),
    },
    {
      id: 'company',
      header: 'Source',
      render: (a) => (
        <span className="capitalize text-[#374151] dark:text-[#CBD5D0]">
          {a.source.kind === 'company' ? a.source.label : `${a.source.kind} monitor`}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      render: (a) => (
        <span
          className={
            a.status === 'open'
              ? 'font-medium text-[#111827] dark:text-[#E8F1ED]'
              : 'text-[#5F6F68] dark:text-[#9CB2A8]'
          }
        >
          {ALERT_STATUS_LABELS[a.status]}
        </span>
      ),
    },
    {
      id: 'time',
      header: 'Time',
      render: (a) => (
        <span className="text-[#5F6F68] dark:text-[#9CB2A8]">
          {formatRelativeTime(a.createdAt)}
        </span>
      ),
    },
    {
      id: 'action',
      header: 'Action',
      align: 'right',
      render: (a) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDrawerAlert(a);
          }}
          className="inline-flex h-8 items-center justify-center rounded-md bg-[#085E43] px-5 text-[12px] font-medium text-white transition-colors hover:bg-[#064A35] dark:bg-[#10B981] dark:text-[#042419] dark:hover:bg-[#059669]"
        >
          View
        </button>
      ),
    },
  ];

  const headerBar = (
    <div className="border-b border-[#E6ECE9] bg-white px-5 py-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-[#111827] dark:text-[#E8F1ED]">
          Active Alerts &amp; Incidents
        </h2>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex h-8.5 items-center gap-2 rounded-lg border border-[#DCE3E0] bg-white px-3.5 text-[12px] font-medium text-[#374151] transition-colors hover:bg-[#F7F9F8] dark:border-[#1E3A2F] dark:bg-[#0A1A14] dark:text-[#E8F1ED]"
          >
            <ListFilter className="h-3.5 w-3.5 text-[#5F6F68]" />
            <span>Filters</span>
          </button>

          <div className="relative">
            <select
              aria-label="Rows to show"
              value={rowLimit}
              onChange={(e) => setRowLimit(Number(e.target.value) as 10 | 25)}
              className="h-8.5 appearance-none rounded-lg border border-[#DCE3E0] bg-white pl-3.5 pr-8 text-[12px] font-medium text-[#374151] transition-colors hover:bg-[#F7F9F8] focus:border-[#085E43] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#0A1A14] dark:text-[#E8F1ED]"
            >
              <option value={10}>show 10 rows</option>
              <option value={25}>show 25 rows</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-[#5F6F68]" />
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EFF3F1] pt-3 dark:border-[#152D24]">
          <span className="text-[11.5px] font-medium text-[#5F6F68]">Severity:</span>
          {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverity(sev)}
              className={
                severity === sev
                  ? 'rounded-full bg-[#085E43] px-3 py-1 text-[11.5px] font-medium capitalize text-white'
                  : 'rounded-full border border-[#DCE3E0] bg-white px-3 py-1 text-[11.5px] font-medium capitalize text-[#5F6F68] hover:bg-[#F7F9F8] dark:border-[#1E3A2F] dark:bg-[#0A1A14] dark:text-[#9CB2A8]'
              }
            >
              {sev}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      <DataTable
        data={rows}
        columns={columns}
        rowKey={(a) => a.id}
        loading={alertsQuery.isLoading}
        selectable
        selectedIds={selectedIds}
        onToggleSelect={(id) =>
          setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
          )
        }
        onToggleSelectAll={(checked) =>
          setSelectedIds(checked ? rows.map((r) => r.id) : [])
        }
        onRowClick={(a) => setDrawerAlert(a)}
        headerBar={headerBar}
      />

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
          onMutated();
        }}
      />
    </>
  );
}


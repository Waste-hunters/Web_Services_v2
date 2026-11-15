'use client';

import React, { useState } from 'react';
import { Download, FileBarChart2, Plus } from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { AreaChart } from '@/components/charts/AreaChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMockQuery } from '@/providers/QueryProvider';
import { getDistrictDashboardSummary } from '@/lib/api/district/dashboard';
import { generateDistrictReport, listDistrictReports } from '@/lib/api/district/reports';
import { REPORT_TYPE_LABELS, formatRwf } from '@/lib/constants/district';
import { useToast } from '@/providers/ToastProvider';
import type { DistrictReportRecord, DistrictReportType } from '@/types/district';

export default function DistrictReportsPage() {
  const toast = useToast();
  const [reportType, setReportType] = useState<DistrictReportType>('payment_summary');
  const [periodLabel, setPeriodLabel] = useState('Nov 2026');
  const [generating, setGenerating] = useState(false);

  const { data: reports, isLoading: loading, refetch } = useMockQuery(
    ['district', 'reports'],
    listDistrictReports
  );
  const { data: summary } = useMockQuery(['district', 'reports-summary'], () =>
    getDistrictDashboardSummary('all')
  );

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const created = await generateDistrictReport({ type: reportType, periodLabel });
      toast.success('Report generated', `${created.title} is ready for download.`);
      refetch();
    } catch (err) {
      toast.error('Generation failed', err instanceof Error ? err.message : 'Unable to generate.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadCsv = (rep: DistrictReportRecord) => {
    const csv = [
      'Title,Type,Period,GeneratedBy,Rows,RevenueRwf,CollectionRatePct',
      `"${rep.title}",${rep.type},${rep.periodLabel},"${rep.generatedBy}",${rep.rowsCount},${rep.totalRevenueRwf},${rep.collectionRatePct}`,
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rep.id}-${rep.type}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns: ColumnDef<DistrictReportRecord>[] = [
    {
      key: 'title',
      header: 'Report Title',
      render: (r) => (
        <div>
          <p className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{r.title}</p>
          <p className="text-xs text-[#7D9188] dark:text-[#9CB2A8]">
            {REPORT_TYPE_LABELS[r.type]} · {r.rowsCount} rows
          </p>
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Period',
      render: (r) => <Badge tone="neutral">{r.periodLabel}</Badge>,
    },
    {
      key: 'revenue',
      header: 'Revenue',
      align: 'right',
      render: (r) => (
        <span className="font-medium tabular-nums text-[#102A22] dark:text-[#E8F1ED]">
          {formatRwf(r.totalRevenueRwf)}
        </span>
      ),
    },
    {
      key: 'rate',
      header: 'Rate',
      align: 'right',
      render: (r) => (
        <span className="font-semibold tabular-nums text-[#01402E] dark:text-[#6EE7B7]">
          {r.collectionRatePct}%
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Export',
      align: 'right',
      render: (r) => (
        <Button size="sm" variant="secondary" onClick={() => handleDownloadCsv(r)}>
          <Download className="h-3.5 w-3.5" />
          CSV
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="District Reports & Analytics"
        description="Generate auditable revenue summaries, overdue audits, and zone analytics for Gasabo District."
      />

      <form
        onSubmit={handleGenerate}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]"
      >
        <div className="min-w-[220px] flex-1">
          <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Report type</label>
          <Select
            ariaLabel="Report type"
            value={reportType}
            onChange={(v) => setReportType(v as DistrictReportType)}
            options={Object.entries(REPORT_TYPE_LABELS).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </div>
        <div className="w-44">
          <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Billing period</label>
          <Select
            ariaLabel="Billing period"
            value={periodLabel}
            onChange={setPeriodLabel}
            options={[
              { value: 'Nov 2026', label: 'Nov 2026' },
              { value: 'Oct 2026', label: 'Oct 2026' },
              { value: 'Q4 2026', label: 'Q4 2026' },
            ]}
          />
        </div>
        <Button type="submit" loading={generating} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Generate report
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] lg:col-span-2 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Revenue Trajectory
              </h2>
              <p className="text-[12px] text-[#7D9188]">Gasabo District 6-month performance</p>
            </div>
            <FileBarChart2 className="h-4 w-4 text-[#7D9188]" />
          </div>
          {summary ? (
            <AreaChart
              data={summary.revenueSeries}
              color="#01402E"
              height={210}
              ariaLabel="Sector revenue report chart"
              valueSuffix=" RWF"
            />
          ) : (
            <Skeleton className="h-52 w-full" />
          )}
        </div>

        <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="mb-4">
            <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
              Compliance Snapshot
            </h2>
            <p className="text-[12px] text-[#7D9188]">Current payer distribution</p>
          </div>
          {summary ? (
            <DonutChart
              segments={summary.statusSegments}
              totalLabel="Payers"
              ariaLabel="Compliance snapshot"
            />
          ) : (
            <Skeleton className="h-52 w-full" />
          )}
        </div>
      </div>

      <DataTable
        data={reports ?? []}
        columns={columns}
        rowKey={(r) => r.id}
        loading={loading}
        headerBar={
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
            <div>
              <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Generated Reports History
              </h2>
              <p className="text-[12px] text-[#7D9188]">
                Audited monthly compliance and revenue exports for Gasabo District
              </p>
            </div>
            <span className="rounded-full bg-[#E6F0EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
              {reports?.length ?? 0} archived
            </span>
          </div>
        }
      />
    </div>
  );
}

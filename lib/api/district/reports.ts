import { simulateNetwork } from '../client';
import { getStore, mutateStore } from '@/lib/mock/store';
import { DEFAULT_OFFICER_NAME, REPORT_TYPE_LABELS } from '@/lib/constants/district';
import type { DistrictReportRecord, DistrictReportType } from '@/types/district';

export async function listDistrictReports(): Promise<DistrictReportRecord[]> {
  await simulateNetwork(80, 160);
  const db = getStore();
  return [...db.districtReports].sort((a, b) =>
    b.generatedAt.localeCompare(a.generatedAt)
  );
}

export async function generateDistrictReport(input: {
  type: DistrictReportType;
  periodLabel: string;
}): Promise<DistrictReportRecord> {
  await simulateNetwork(180, 320);
  let created!: DistrictReportRecord;

  mutateStore((db) => {
    const payers = db.districtPayers;
    const totalRevenueRwf = payers.reduce((s, p) => s + p.paidThisMonthRwf, 0);
    const expected = payers.reduce((s, p) => s + p.monthlyFeeRwf, 0);
    const rate = expected > 0 ? Math.round((totalRevenueRwf / expected) * 100) : 0;

    const rowsCount =
      input.type === 'overdue_audit'
        ? payers.filter((p) => p.paymentStatus === 'overdue').length
        : input.type === 'collection_log'
          ? db.districtCollections.length
          : input.type === 'zone_analytics'
            ? 5
            : payers.length;

    created = {
      id: `rep-${Date.now()}`,
      title: `${REPORT_TYPE_LABELS[input.type]} — ${input.periodLabel}`,
      type: input.type,
      periodLabel: input.periodLabel,
      generatedBy: db.districtSettings?.officerName ?? DEFAULT_OFFICER_NAME,
      generatedAt: new Date().toISOString(),
      rowsCount,
      totalRevenueRwf,
      collectionRatePct: rate,
    };
    db.districtReports.unshift(created);
  });

  return created;
}


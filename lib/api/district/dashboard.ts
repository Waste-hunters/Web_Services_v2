import { simulateNetwork } from '../client';
import { getStore } from '@/lib/mock/store';
import { KIMIRONKO_ZONES, PAYMENT_STATUS_CONFIG } from '@/lib/constants/district';
import type { DistrictPayer, KimironkoZone } from '@/types/district';

export interface ZonePerformanceRow {
  zone: KimironkoZone;
  payersCount: number;
  paidCount: number;
  overdueCount: number;
  collectedRwf: number;
  expectedRwf: number;
  paymentRatePct: number;
}

export interface DistrictDashboardSummary {
  totalPayers: number;
  residentCount: number;
  businessCount: number;
  paidCount: number;
  partialCount: number;
  overdueCount: number;
  pendingCount: number;
  holdsActiveCount: number;
  monthlyRevenueRwf: number;
  expectedMonthlyRevenueRwf: number;
  outstandingBalanceRwf: number;
  paymentRatePct: number;
  verifiedCollectionsCount: number;
  totalCollectionsCount: number;
  unreadNotifications: number;
  revenueSeries: { month: string; value: number }[];
  paymentRateSeries: { month: string; value: number }[];
  statusSegments: { id: string; label: string; value: number; color: string }[];
  zonePerformance: ZonePerformanceRow[];
  recentPayers: DistrictPayer[];
  overdueAlerts: DistrictPayer[];
}

export async function getDistrictDashboardSummary(
  zoneFilter: KimironkoZone | 'all' = 'all'
): Promise<DistrictDashboardSummary> {
  await simulateNetwork(110, 210);
  const db = getStore();

  const payers =
    zoneFilter === 'all'
      ? db.districtPayers
      : db.districtPayers.filter((p) => p.zone === zoneFilter);

  const collections =
    zoneFilter === 'all'
      ? db.districtCollections
      : db.districtCollections.filter((c) => c.zone === zoneFilter);

  const paidCount = payers.filter((p) => p.paymentStatus === 'paid').length;
  const partialCount = payers.filter((p) => p.paymentStatus === 'partial').length;
  const overdueCount = payers.filter((p) => p.paymentStatus === 'overdue').length;
  const pendingCount = payers.filter((p) => p.paymentStatus === 'pending').length;
  const holdsActiveCount = payers.filter((p) => p.holdActive).length;

  const monthlyRevenueRwf = payers.reduce((sum, p) => sum + p.paidThisMonthRwf, 0);
  const expectedMonthlyRevenueRwf = payers.reduce((sum, p) => sum + p.monthlyFeeRwf, 0);
  const outstandingBalanceRwf = payers.reduce((sum, p) => sum + p.balanceRwf, 0);
  const paymentRatePct =
    expectedMonthlyRevenueRwf > 0
      ? Math.round((monthlyRevenueRwf / expectedMonthlyRevenueRwf) * 100)
      : 0;

  const scale = zoneFilter === 'all' ? 1 : Math.max(0.18, payers.length / Math.max(1, db.districtPayers.length));

  const revenueSeries = [
    { month: 'Jun', value: Math.round(520000 * scale) },
    { month: 'Jul', value: Math.round(575000 * scale) },
    { month: 'Aug', value: Math.round(610000 * scale) },
    { month: 'Sep', value: Math.round(645000 * scale) },
    { month: 'Oct', value: Math.round(685000 * scale) },
    { month: 'Nov', value: monthlyRevenueRwf },
  ];

  const paymentRateSeries = [
    { month: 'Jun', value: 71 },
    { month: 'Jul', value: 74 },
    { month: 'Aug', value: 77 },
    { month: 'Sep', value: 80 },
    { month: 'Oct', value: 84 },
    { month: 'Nov', value: paymentRatePct },
  ];

  const statusSegments = [
    { id: 'paid', label: PAYMENT_STATUS_CONFIG.paid.label, value: paidCount, color: PAYMENT_STATUS_CONFIG.paid.color },
    { id: 'partial', label: PAYMENT_STATUS_CONFIG.partial.label, value: partialCount, color: PAYMENT_STATUS_CONFIG.partial.color },
    { id: 'overdue', label: PAYMENT_STATUS_CONFIG.overdue.label, value: overdueCount, color: PAYMENT_STATUS_CONFIG.overdue.color },
    { id: 'pending', label: PAYMENT_STATUS_CONFIG.pending.label, value: pendingCount, color: PAYMENT_STATUS_CONFIG.pending.color },
  ].filter((seg) => seg.value > 0);

  const zonePerformance: ZonePerformanceRow[] = KIMIRONKO_ZONES.map((zone) => {
    const zPayers = db.districtPayers.filter((p) => p.zone === zone);
    const collectedRwf = zPayers.reduce((s, p) => s + p.paidThisMonthRwf, 0);
    const expectedRwf = zPayers.reduce((s, p) => s + p.monthlyFeeRwf, 0);
    return {
      zone,
      payersCount: zPayers.length,
      paidCount: zPayers.filter((p) => p.paymentStatus === 'paid').length,
      overdueCount: zPayers.filter((p) => p.paymentStatus === 'overdue').length,
      collectedRwf,
      expectedRwf,
      paymentRatePct: expectedRwf > 0 ? Math.round((collectedRwf / expectedRwf) * 100) : 0,
    };
  });

  const recentPayers = [...payers]
    .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
    .slice(0, 6);

  const overdueAlerts = [...payers]
    .filter((p) => p.paymentStatus === 'overdue' || p.holdActive)
    .sort((a, b) => b.overdueDays - a.overdueDays)
    .slice(0, 6);

  return {
    totalPayers: payers.length,
    residentCount: payers.filter((p) => p.type === 'resident').length,
    businessCount: payers.filter((p) => p.type === 'business').length,
    paidCount,
    partialCount,
    overdueCount,
    pendingCount,
    holdsActiveCount,
    monthlyRevenueRwf,
    expectedMonthlyRevenueRwf,
    outstandingBalanceRwf,
    paymentRatePct,
    verifiedCollectionsCount: collections.filter((c) => c.paymentVerified === 'verified').length,
    totalCollectionsCount: collections.length,
    unreadNotifications: db.districtNotifications.filter((n) => !n.read).length,
    revenueSeries,
    paymentRateSeries,
    statusSegments,
    zonePerformance,
    recentPayers,
    overdueAlerts,
  };
}


// TODO(backend): Replace with GET /api/admin/dashboard/summary.

import { simulateNetwork } from './client';
import { getStore } from '@/lib/mock/store';
import { ROLE_COLORS } from '@/lib/constants/admin';
import type { DashboardSummary } from '@/types/admin';

export async function getDashboardSummary(): Promise<DashboardSummary> {
  await simulateNetwork(250, 480);

  const db = getStore();
  const totalUsers = db.users.length;
  const activeCompanies = db.companies.filter((c) => c.status === 'active' && c.verification === 'verified').length;
  const districtPortalsTotal = db.districts.length;
  const districtPortalsActive = db.districts.filter((d) => d.status === 'active').length;
  const districtPortalsPending = db.districts.filter((d) => d.status === 'pending').length;
  const totalBinAreas = db.areas.length;
  const totalBins = db.bins.length;
  const onlineBins = db.bins.filter((b) => b.online).length;
  const offlineBins = totalBins - onlineBins;
  const openAlertsList = db.alerts
    .filter((a) => a.status === 'open')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const criticalAlerts = openAlertsList.filter((a) => a.severity === 'critical').length;

  const districtCount = db.users.filter((u) => u.role === 'district').length;
  const companyCount = db.users.filter((u) => u.role === 'company').length;
  const orgCount = db.users.filter((u) => u.role === 'organization').length;
  const driverCount = db.users.filter((u) => u.role === 'driver').length;
  const buyerCount = db.users.filter((u) => u.role === 'buyer').length;
  const otherCount = db.users.filter((u) => u.role === 'admin' || u.role === 'developer').length;

  const toShare = (count: number) =>
    totalUsers > 0 ? Number(((count / totalUsers) * 100).toFixed(1)) : 0;

  // Compute top 8 districts by area count and bin count
  const areaByDistrict = new Map<string, { areaCount: number; binCount: number }>();
  for (const area of db.areas) {
    const prev = areaByDistrict.get(area.districtId) ?? { areaCount: 0, binCount: 0 };
    prev.areaCount += 1;
    prev.binCount += area.binCount;
    areaByDistrict.set(area.districtId, prev);
  }

  const topDistrictsByAreas = db.districts
    .map((d) => {
      const counts = areaByDistrict.get(d.id) ?? { areaCount: 0, binCount: 0 };
      return {
        districtId: d.id,
        districtName: d.name,
        areaCount: counts.areaCount,
        binCount: counts.binCount,
      };
    })
    .sort((a, b) => b.areaCount - a.areaCount || b.binCount - a.binCount)
    .slice(0, 8);

  return {
    totalUsers,
    userGrowthPct: 4.8,
    activeCompanies,
    companiesDelta: 2,
    districtPortalsTotal,
    districtPortalsActive,
    districtPortalsPending,
    totalBinAreas,
    binAreasDelta: 9,
    totalBins,
    onlineBins,
    offlineBins,
    openAlerts: openAlertsList.length,
    criticalAlerts,
    sparklines: {
      users: [1090, 1118, 1142, 1175, 1198, 1221, totalUsers],
      companies: [29, 31, 32, 33, 34, 34, activeCompanies],
      districts: [26, 27, 27, 28, 29, 30, districtPortalsTotal],
      areas: [188, 192, 197, 201, 205, 209, totalBinAreas],
      bins: [1790, 1830, 1865, 1898, 1924, 1945, totalBins],
      alerts: [11, 9, 12, 8, 10, 9, openAlertsList.length],
    },
    userGrowthSeries: db.userGrowthSeries,
    newRegistrationsThisWeek: 42 + Math.max(0, totalUsers - 1248),
    weeklyGrowthPct: 8.4,
    usersByRole: [
      { role: 'district', count: districtCount, share: toShare(districtCount), color: ROLE_COLORS.district },
      { role: 'company', count: companyCount, share: toShare(companyCount), color: ROLE_COLORS.company },
      { role: 'organization', count: orgCount, share: toShare(orgCount), color: ROLE_COLORS.organization },
      { role: 'driver', count: driverCount, share: toShare(driverCount), color: ROLE_COLORS.driver },
      { role: 'buyer', count: buyerCount, share: toShare(buyerCount), color: ROLE_COLORS.buyer },
      { role: 'other', count: otherCount, share: toShare(otherCount), color: ROLE_COLORS.admin },
    ],
    topDistrictsByAreas,
    latestOpenAlerts: openAlertsList.slice(0, 5),
  };
}


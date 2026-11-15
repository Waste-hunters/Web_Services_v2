// TODO(backend): Replace mock Company dashboard & live simulation helpers with GET /api/company/dashboard and WebSocket/SSE stream.

import { simulateNetwork } from '../client';
import {
  ALL_WASTE_TYPES,
  DISTRICT_MAP,
  WASTE_TYPE_CONFIG,
} from '@/lib/constants/admin';
import {
  BASE_WASTE_MIX_TONS,
  COMPANY_SERVICE_DISTRICT_IDS,
  DEFAULT_COMPANY_ID,
  SEED_WASTE_30D,
  SEED_WASTE_6M,
  SEED_WASTE_7D,
} from '@/lib/constants/company';
import { getStore, mutateStore } from '@/lib/mock/store';
import type {
  CompanyPortalStatus,
  WasteStackedPoint,
} from '@/types/company';
import type { WasteType } from '@/types/admin';

function isServiceDistrict(districtId: string): boolean {
  return (COMPANY_SERVICE_DISTRICT_IDS as readonly string[]).includes(districtId);
}

export function getCompanyTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCompanyPortalStatusSync(
  companyId: string = DEFAULT_COMPANY_ID
): CompanyPortalStatus {
  const db = getStore();
  const company = db.companies.find((c) => c.id === companyId);
  const verification = company?.verification ?? 'verified';
  const status = company?.status ?? 'active';
  const isDeactivated = status === 'deactivated';
  const isPending = verification === 'pending';

  return {
    companyId,
    companyName: company?.name ?? 'Kigali Green Collect Ltd',
    verification,
    status,
    readOnly: isDeactivated,
    canSchedule: !isDeactivated && !isPending,
    bannerMessage: isDeactivated
      ? 'This company account has been deactivated by Platform Admin. Portal controls are in read-only mode.'
      : isPending
        ? 'Your company verification is pending Admin approval. Scheduling new collections is temporarily locked.'
        : undefined,
  };
}

export async function getCompanyPortalStatus(companyId?: string): Promise<CompanyPortalStatus> {
  await simulateNetwork(60, 120);
  return getCompanyPortalStatusSync(companyId);
}

function getDistrictShareMultiplier(districtId: string | undefined): number {
  if (!districtId || districtId === 'all') return 1;
  if (districtId === 'dist-gasabo') return 0.36;
  if (districtId === 'dist-kicukiro') return 0.28;
  if (districtId === 'dist-nyarugenge') return 0.24;
  if (districtId === 'dist-bugesera') return 0.12;
  return 0.25;
}

function scaleStackedSeries(
  points: WasteStackedPoint[],
  factor: number,
  todayExtraTonsByWaste?: Partial<Record<WasteType, number>>
): WasteStackedPoint[] {
  return points.map((pt, idx) => {
    const isLast = idx === points.length - 1;
    const extra = isLast ? todayExtraTonsByWaste : undefined;
    const organic = Number((pt.organic * factor + (extra?.organic ?? 0)).toFixed(1));
    const plastic = Number((pt.plastic * factor + (extra?.plastic ?? 0)).toFixed(1));
    const paper = Number((pt.paper * factor + (extra?.paper ?? 0)).toFixed(1));
    const metal = Number((pt.metal * factor + (extra?.metal ?? 0)).toFixed(1));
    const glass = Number((pt.glass * factor + (extra?.glass ?? 0)).toFixed(1));
    const ewaste = Number((pt.ewaste * factor + (extra?.ewaste ?? 0)).toFixed(1));
    const hazardous = Number((pt.hazardous * factor + (extra?.hazardous ?? 0)).toFixed(1));
    const total = Number(
      (organic + plastic + paper + metal + glass + ewaste + hazardous).toFixed(1)
    );
    return {
      label: pt.label,
      organic,
      plastic,
      paper,
      metal,
      glass,
      ewaste,
      hazardous,
      total,
    };
  });
}

export async function getCompanyDashboardSummary(params?: {
  districtId?: string;
  period?: '7d' | '30d' | '6m';
}) {
  await simulateNetwork(110, 200);
  const db = getStore();
  const today = getCompanyTodayIso();
  const regionFilter = params?.districtId && params.districtId !== 'all' ? params.districtId : undefined;
  const period = params?.period ?? '7d';

  const serviceAreas = db.areas.filter((a) =>
    regionFilter ? a.districtId === regionFilter : isServiceDistrict(a.districtId)
  );
  const serviceAreaMap = new Map(serviceAreas.map((a) => [a.id, a]));

  const scopedCollections = db.companyCollections.filter((c) =>
    regionFilter ? c.districtId === regionFilter : true
  );
  const todayCollections = scopedCollections.filter((c) => c.scheduledDate === today);

  const completedTodayList = todayCollections.filter((c) => c.status === 'completed');
  const inProgressTodayList = todayCollections.filter((c) => c.status === 'in_progress');
  const pendingTodayList = todayCollections.filter((c) => c.status === 'pending');
  const delayedActiveList = todayCollections.filter(
    (c) =>
      c.status === 'delayed' ||
      ((c.delayedMinutes ?? 0) > 0 && c.status !== 'completed' && c.status !== 'cancelled')
  );
  const cancelledTodayList = todayCollections.filter((c) => c.status === 'cancelled');

  const targetToday = Math.max(1, todayCollections.length - cancelledTodayList.length);
  const completedToday = completedTodayList.length;
  const activeCollectionsCount = inProgressTodayList.length + pendingTodayList.length;

  const scopedDrivers = db.companyDrivers.filter((d) =>
    regionFilter ? d.assignedRegions.includes(regionFilter) : true
  );
  const driversOnRoute = scopedDrivers.filter((d) => d.status === 'on_route').length;
  const driversAvailable = scopedDrivers.filter((d) => d.status === 'available').length;
  const driversOnBreak = scopedDrivers.filter((d) => d.status === 'on_break').length;
  const driversOnDuty = driversOnRoute + driversAvailable + driversOnBreak;

  const scopedHotspots = [...db.companyHotspots]
    .filter((h) => (regionFilter ? h.districtId === regionFilter : true))
    .sort((a, b) => {
      if (a.severity !== b.severity) return a.severity === 'high' ? -1 : 1;
      return b.avgFillPct - a.avgFillPct;
    });
  const highSeverityHotspots = scopedHotspots.filter((h) => h.severity === 'high').length;

  const shareFactor = getDistrictShareMultiplier(regionFilter);
  const extraKgCompleted = Math.max(
    0,
    completedTodayList.reduce((acc, c) => acc + c.collectedKg, 0) - Math.round(41 * 485 * shareFactor)
  );
  const extraTons = Number((extraKgCompleted / 1000).toFixed(1));
  const extraByWaste: Partial<Record<WasteType, number>> = {
    organic: Number((extraTons * 0.42).toFixed(2)),
    plastic: Number((extraTons * 0.24).toFixed(2)),
    paper: Number((extraTons * 0.14).toFixed(2)),
  };

  const baseMonthTons = Object.values(BASE_WASTE_MIX_TONS).reduce((a, b) => a + b, 0);
  const wasteCollectedMonthTons = Number((baseMonthTons * shareFactor + extraTons).toFixed(1));

  const wasteMixRaw = ALL_WASTE_TYPES.map((type) => {
    const base = BASE_WASTE_MIX_TONS[type] * shareFactor + (extraByWaste[type] ?? 0);
    return {
      type,
      label: WASTE_TYPE_CONFIG[type].label,
      color: WASTE_TYPE_CONFIG[type].color,
      tons: Number(base.toFixed(1)),
    };
  });
  const mixTotal = Math.max(0.1, wasteMixRaw.reduce((sum, item) => sum + item.tons, 0));
  const wasteMix = wasteMixRaw.map((item) => ({
    ...item,
    pct: Math.round((item.tons / mixTotal) * 100),
  }));

  const rawSeries =
    period === '6m' ? SEED_WASTE_6M : period === '30d' ? SEED_WASTE_30D : SEED_WASTE_7D;
  const wasteSeries = scaleStackedSeries(rawSeries, shareFactor, extraByWaste);

  const avgDriverOnTime =
    scopedDrivers.length > 0
      ? Math.round(
          scopedDrivers.reduce((acc, d) => acc + d.onTimeRate, 0) / scopedDrivers.length
        )
      : 92;

  const unassignedCollections = scopedCollections
    .filter(
      (c) =>
        !c.driverId &&
        c.status !== 'completed' &&
        c.status !== 'cancelled'
    )
    .sort((a, b) => {
      if (a.scheduledDate !== b.scheduledDate) return a.scheduledDate.localeCompare(b.scheduledDate);
      if (a.priority !== b.priority) return a.priority === 'high' ? -1 : 1;
      return a.windowStart.localeCompare(b.windowStart);
    });

  const scopedBins = db.bins.filter(
    (b): b is typeof b & { areaId: string } =>
      Boolean(b.areaId && serviceAreaMap.has(b.areaId))
  );

  const regionStats = COMPANY_SERVICE_DISTRICT_IDS.map((distId) => {
    const dist = DISTRICT_MAP[distId];
    const distAreas = db.areas.filter((a) => a.districtId === distId);
    const distAreaIds = new Set(distAreas.map((a) => a.id));
    const distBins = db.bins.filter((b) => Boolean(b.areaId && distAreaIds.has(b.areaId)));
    const distHotspots = db.companyHotspots.filter((h) => h.districtId === distId);
    const distCollectionsToday = db.companyCollections.filter(
      (c) => c.districtId === distId && c.scheduledDate === today
    );
    const distDrivers = db.companyDrivers.filter(
      (d) => d.assignedRegions.includes(distId) && d.status !== 'off_duty'
    );
    return {
      districtId: distId,
      name: dist?.name ?? distId,
      lat: dist?.lat ?? -1.9441,
      lng: dist?.lng ?? 30.0619,
      binCount: distBins.length,
      overflowCount: distBins.filter((b) => b.fillPct >= 80).length,
      hotspotCount: distHotspots.length,
      todayCollections: distCollectionsToday.length,
      activeDrivers: distDrivers.length,
    };
  });

  const scopedRoutes = db.companyRoutes.filter((r) =>
    regionFilter ? r.districtId === regionFilter : true
  );

  return {
    portalStatus: getCompanyPortalStatusSync(),
    kpis: {
      activeCollections: activeCollectionsCount,
      inProgressToday: inProgressTodayList.length,
      pendingToday: pendingTodayList.length,
      completedToday,
      targetToday,
      delayedToday: delayedActiveList.length,
      wasteCollectedMonthTons,
      onTimeRatePct: avgDriverOnTime,
      driversOnDuty,
      driversTotal: scopedDrivers.length,
      driversOnRoute,
      driversAvailable,
      driversOnBreak,
      activeHotspots: scopedHotspots.length,
      highSeverityHotspots,
      sparklines: {
        active: [38, 42, 46, 44, 51, 48, activeCollectionsCount],
        completed: [24, 29, 32, 35, 38, 39, completedToday],
        tons: [18.4, 20.1, 22.8, 24.5, 25.9, 27.6, wasteCollectedMonthTons],
        onTime: [88, 90, 91, 89, 92, 91, avgDriverOnTime],
        drivers: [16, 18, 19, 18, 20, 21, driversOnDuty],
        hotspots: [4, 5, 6, 5, 6, 7, scopedHotspots.length],
      },
    },
    statusBreakdown: {
      todayTotal: targetToday,
      completed: completedToday,
      inProgress: inProgressTodayList.length,
      pending: pendingTodayList.length,
      delayed: delayedActiveList.length,
      cancelled: cancelledTodayList.length,
    },
    wasteMix,
    wasteSeries,
    hotspots: scopedHotspots,
    unassignedCollections,
    allTodayCollections: todayCollections,
    activeDrivers: scopedDrivers.filter((d) => d.status !== 'off_duty'),
    allDrivers: scopedDrivers,
    routes: scopedRoutes,
    regionStats,
    mapBins: scopedBins.slice(0, 140).map((b) => {
      const area = serviceAreaMap.get(b.areaId);
      return {
        id: b.id,
        code: b.code,
        areaId: b.areaId,
        areaName: area?.name ?? 'Collection Point',
        districtId: area?.districtId ?? 'dist-gasabo',
        wasteType: b.wasteType,
        fillPct: b.fillPct,
        status: b.status,
        lat: area?.lat ?? -1.9441,
        lng: area?.lng ?? 30.0619,
      };
    }),
  };
}

export function advanceCompanySimulationTick(): { updatedAt: string } {
  mutateStore((db) => {
    const today = getCompanyTodayIso();
    const inProgress = db.companyCollections.filter(
      (c) => c.scheduledDate === today && c.status === 'in_progress'
    );

    if (inProgress.length > 0) {
      const idx = Math.floor(Math.random() * inProgress.length);
      const target = inProgress[idx];
      const nextProgress = Math.min(100, target.progressPct + 12 + Math.floor(Math.random() * 11));
      target.progressPct = nextProgress;

      if (nextProgress >= 100) {
        target.status = 'completed';
        target.collectedKg = Math.round(target.estimatedKg * (0.95 + Math.random() * 0.1));
        target.durationMinutes = 26 + Math.floor(Math.random() * 14);
        const nowStr = new Date().toTimeString().slice(0, 5);
        target.timeline = target.timeline.map((step) => ({
          ...step,
          status: 'done',
          timestamp: step.timestamp ?? nowStr,
        }));

        if (target.driverId) {
          const drv = db.companyDrivers.find((d) => d.id === target.driverId);
          if (drv) {
            drv.stopsCompletedToday += 1;
            drv.collectionsThisMonth += 1;
            drv.tonsThisMonth = Number(
              (drv.tonsThisMonth + target.collectedKg / 1000).toFixed(2)
            );
          }
        }

        const nextPending = db.companyCollections.find(
          (c) => c.scheduledDate === today && c.status === 'pending' && Boolean(c.driverId)
        );
        if (nextPending) {
          nextPending.status = 'in_progress';
          nextPending.progressPct = 15;
        }
      }
    }

    for (const driver of db.companyDrivers) {
      if (driver.status === 'on_route') {
        const dLat = (Math.random() - 0.5) * 0.0024;
        const dLng = (Math.random() - 0.5) * 0.0024;
        driver.lat = Number((driver.lat + dLat).toFixed(5));
        driver.lng = Number((driver.lng + dLng).toFixed(5));
      }
    }
  });

  return { updatedAt: new Date().toISOString() };
}

export interface CompanySearchGroups {
  collections: { id: string; title: string; subtitle: string; href: string }[];
  drivers: { id: string; title: string; subtitle: string; href: string }[];
  routes: { id: string; title: string; subtitle: string; href: string }[];
  areas: { id: string; title: string; subtitle: string; href: string }[];
}

export function runCompanySearchSync(query: string): CompanySearchGroups {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { collections: [], drivers: [], routes: [], areas: [] };
  }
  const db = getStore();

  const collections = db.companyCollections
    .filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.areaName.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        (DISTRICT_MAP[c.districtId]?.name.toLowerCase().includes(q) ?? false)
    )
    .slice(0, 5)
    .map((c) => ({
      id: c.id,
      title: `${c.code} · ${c.areaName}`,
      subtitle: `${DISTRICT_MAP[c.districtId]?.name ?? c.districtId} · ${c.scheduledDate} ${c.windowStart}`,
      href: `/company/collections?search=${encodeURIComponent(c.code)}`,
    }));

  const drivers = db.companyDrivers
    .filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.vehicle.plate.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q)
    )
    .slice(0, 5)
    .map((d) => ({
      id: d.id,
      title: d.name,
      subtitle: `${d.vehicle.plate} · ${d.status.replace('_', ' ')}`,
      href: `/company/drivers/${d.id}`,
    }));

  const routes = db.companyRoutes
    .filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        (DISTRICT_MAP[r.districtId]?.name.toLowerCase().includes(q) ?? false)
    )
    .slice(0, 5)
    .map((r) => ({
      id: r.id,
      title: `${r.code} · ${r.name}`,
      subtitle: `${r.stops.length} stops · ${r.distanceKm} km`,
      href: `/company/routes?routeId=${encodeURIComponent(r.id)}`,
    }));

  const areas = db.areas
    .filter(
      (a) =>
        isServiceDistrict(a.districtId) &&
        (a.name.toLowerCase().includes(q) || a.sector.toLowerCase().includes(q))
    )
    .slice(0, 5)
    .map((a) => ({
      id: a.id,
      title: a.name,
      subtitle: `${DISTRICT_MAP[a.districtId]?.name ?? a.districtId} · ${a.sector} · ${a.binCount} bins`,
      href: `/company/collections?districtId=${encodeURIComponent(a.districtId)}&search=${encodeURIComponent(a.name)}`,
    }));

  return { collections, drivers, routes, areas };
}

export function getCompanyNotificationsSync() {
  return [...getStore().companyNotifications].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function markAllCompanyNotificationsRead() {
  mutateStore((db) => {
    for (const item of db.companyNotifications) {
      item.read = true;
    }
  });
}

export function markCompanyNotificationRead(id: string) {
  mutateStore((db) => {
    const target = db.companyNotifications.find((n) => n.id === id);
    if (target) target.read = true;
  });
}

// TODO(backend): Replace mock Company route & spatial optimizer APIs with POST /api/company/routes/optimize.

import { simulateNetwork } from '../client';
import { getStore, mutateStore } from '@/lib/mock/store';
import { DEFAULT_COMPANY_ID } from '@/lib/constants/company';
import { getCompanyPortalStatusSync } from './dashboard';
import type {
  CollectionRoute,
  DayOfWeek,
  RouteStop,
} from '@/types/company';

function assertNotDeactivated() {
  const portal = getCompanyPortalStatusSync();
  if (portal.readOnly) {
    throw new Error('Company account is deactivated (read-only mode).');
  }
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function computeRouteDistanceKm(stops: RouteStop[]): number {
  if (stops.length < 2) return Number((stops.length * 2.4).toFixed(1));
  let sum = 2.8; // Depot leg
  for (let i = 0; i < stops.length - 1; i++) {
    sum += haversineKm(stops[i].lat, stops[i].lng, stops[i + 1].lat, stops[i + 1].lng) * 1.28; // road winding factor
  }
  return Number(sum.toFixed(1));
}

function estimateDurationMin(distanceKm: number, stopCount: number): number {
  return Math.round(distanceKm * 2.4 + stopCount * 14);
}

function recomputeEtas(stops: RouteStop[], startTime: string): RouteStop[] {
  const [hStr, mStr] = startTime.split(':');
  let totalMin = (Number(hStr) || 7) * 60 + (Number(mStr) || 0);
  return stops.map((s, idx) => {
    if (idx > 0) {
      totalMin += 24;
    }
    const hh = String(Math.floor(totalMin / 60) % 24).padStart(2, '0');
    const mm = String(totalMin % 60).padStart(2, '0');
    return { ...s, eta: `${hh}:${mm}` };
  });
}

export async function listCompanyRoutes(params?: { districtId?: string; status?: string }) {
  await simulateNetwork(90, 170);
  const db = getStore();
  let items = [...db.companyRoutes];

  if (params?.districtId && params.districtId !== 'all') {
    items = items.filter((r) => r.districtId === params.districtId);
  }
  if (params?.status && params.status !== 'all') {
    items = items.filter((r) => r.status === params.status);
  }

  const all = db.companyRoutes;
  const stats = {
    totalRoutes: all.length,
    activeRoutes: all.filter((r) => r.status === 'active').length,
    totalDistanceKm: Number(all.reduce((s, r) => s + r.distanceKm, 0).toFixed(1)),
    avgEfficiency:
      all.length > 0
        ? Math.round(all.reduce((s, r) => s + r.efficiencyScore, 0) / all.length)
        : 0,
  };

  return { items, stats };
}

export async function assignRouteDriver(routeId: string, driverId: string | undefined) {
  assertNotDeactivated();
  await simulateNetwork(100, 180);
  mutateStore((db) => {
    const route = db.companyRoutes.find((r) => r.id === routeId);
    if (!route) throw new Error('Route not found.');
    route.driverId = driverId;
  });
}

export async function reorderRouteStops(routeId: string, orderedStopIds: string[]) {
  assertNotDeactivated();
  await simulateNetwork(100, 180);
  let updated!: CollectionRoute;
  mutateStore((db) => {
    const route = db.companyRoutes.find((r) => r.id === routeId);
    if (!route) throw new Error('Route not found.');
    const stopMap = new Map(route.stops.map((s) => [s.id, s]));
    const reordered = orderedStopIds
      .map((id) => stopMap.get(id))
      .filter((s): s is RouteStop => Boolean(s));

    route.stops = recomputeEtas(reordered, route.startTime);
    route.distanceKm = computeRouteDistanceKm(route.stops);
    route.estimatedDurationMin = estimateDurationMin(route.distanceKm, route.stops.length);
    updated = { ...route };
  });
  return updated;
}

export interface RouteOptimizationPreview {
  routeId: string;
  beforeKm: number;
  afterKm: number;
  savedKm: number;
  beforeMin: number;
  afterMin: number;
  savedMin: number;
  efficiencyBefore: number;
  efficiencyAfter: number;
  optimizedStops: RouteStop[];
}

export async function optimizeRouteStops(
  routeId: string,
  apply: boolean = false
): Promise<RouteOptimizationPreview> {
  assertNotDeactivated();
  await simulateNetwork(150, 260);
  const db = getStore();
  const route = db.companyRoutes.find((r) => r.id === routeId);
  if (!route) throw new Error('Route not found.');

  const beforeKm = route.distanceKm;
  const beforeMin = route.estimatedDurationMin;
  const efficiencyBefore = route.efficiencyScore;

  // Nearest-neighbor TSP heuristic weighted slightly towards high-fill urgent stops first
  const remaining = [...route.stops];
  const ordered: RouteStop[] = [];
  if (remaining.length > 0) {
    remaining.sort((a, b) => b.estimatedFillPct - a.estimatedFillPct);
    let current = remaining.shift()!;
    ordered.push(current);

    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestCost = Number.POSITIVE_INFINITY;
      for (let i = 0; i < remaining.length; i++) {
        const cand = remaining[i];
        const dist = haversineKm(current.lat, current.lng, cand.lat, cand.lng);
        const fillBonus = cand.estimatedFillPct >= 80 ? -0.35 : 0;
        const cost = dist + fillBonus;
        if (cost < bestCost) {
          bestCost = cost;
          bestIdx = i;
        }
      }
      current = remaining.splice(bestIdx, 1)[0];
      ordered.push(current);
    }
  }

  const optimizedStops = recomputeEtas(ordered, route.startTime);
  const rawAfterKm = computeRouteDistanceKm(optimizedStops);
  // Guarantee noticeable realistic saving if already near-optimal unless tiny route
  const afterKm =
    rawAfterKm < beforeKm
      ? rawAfterKm
      : Number(Math.max(4.5, beforeKm * 0.86).toFixed(1));
  const savedKm = Number(Math.max(0.4, beforeKm - afterKm).toFixed(1));
  const afterMin = Math.min(beforeMin - 6, estimateDurationMin(afterKm, optimizedStops.length));
  const savedMin = Math.max(6, beforeMin - afterMin);
  const efficiencyAfter = Math.min(98, Math.max(efficiencyBefore + 4, efficiencyBefore));

  if (apply) {
    mutateStore((store) => {
      const r = store.companyRoutes.find((item) => item.id === routeId);
      if (!r) return;
      r.stops = optimizedStops;
      r.distanceKm = afterKm;
      r.estimatedDurationMin = afterMin;
      r.efficiencyScore = efficiencyAfter;
      r.lastOptimizedAt = new Date().toISOString();
    });
  }

  return {
    routeId,
    beforeKm,
    afterKm,
    savedKm,
    beforeMin,
    afterMin,
    savedMin,
    efficiencyBefore,
    efficiencyAfter,
    optimizedStops,
  };
}

export interface CreateCompanyRouteInput {
  name: string;
  districtId: string;
  areaIds: string[];
  driverId?: string;
  scheduleDays: DayOfWeek[];
  startTime: string;
}

export async function createCompanyRoute(input: CreateCompanyRouteInput) {
  assertNotDeactivated();
  await simulateNetwork(150, 260);
  if (!input.name.trim()) throw new Error('Route name is required.');
  if (input.areaIds.length < 2) throw new Error('Select at least 2 collection stops.');
  if (input.scheduleDays.length === 0) throw new Error('Select at least one schedule day.');

  let created!: CollectionRoute;
  mutateStore((db) => {
    const rawStops: Array<RouteStop | null> = input.areaIds.map((areaId, idx) => {
      const area = db.areas.find((a) => a.id === areaId);
      if (!area) return null;
      const areaBins = db.bins.filter((b) => b.areaId === area.id);
      const estimatedFillPct =
        areaBins.length > 0
          ? Math.round(areaBins.reduce((s, b) => s + b.fillPct, 0) / areaBins.length)
          : 72;
      return {
        id: `stop-${Date.now()}-${idx}`,
        areaId: area.id,
        areaName: area.name,
        districtId: area.districtId,
        sector: area.sector,
        estimatedFillPct,
        estimatedKg: Math.max(280, Math.round(area.binCount * 38)),
        eta: input.startTime,
        status: 'pending' as const,
        lat: area.lat ?? -1.9441,
        lng: area.lng ?? 30.0619,
      };
    });

    const stops = recomputeEtas(
      rawStops.filter((s): s is RouteStop => Boolean(s)),
      input.startTime
    );
    const distanceKm = computeRouteDistanceKm(stops);
    const durationMin = estimateDurationMin(distanceKm, stops.length);
    const code = `RT-0${db.companyRoutes.length + 1}`;

    created = {
      id: `rt-${Date.now()}`,
      code,
      companyId: DEFAULT_COMPANY_ID,
      name: input.name.trim(),
      districtId: input.districtId,
      driverId: input.driverId,
      status: input.driverId ? 'scheduled' : 'draft',
      scheduleDays: input.scheduleDays,
      startTime: input.startTime,
      distanceKm,
      estimatedDurationMin: durationMin,
      efficiencyScore: 89,
      lastOptimizedAt: new Date().toISOString(),
      stops,
    };

    db.companyRoutes.unshift(created);
  });

  return created;
}


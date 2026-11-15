// TODO(backend): Replace mock Company collection APIs with REST endpoints under /api/company/collections.

import { simulateNetwork } from '../client';
import { getStore, mutateStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import { DEFAULT_COMPANY_ID } from '@/lib/constants/company';
import { getCompanyPortalStatusSync, getCompanyTodayIso } from './dashboard';
import type { WasteType } from '@/types/admin';
import type {
  CompanyCollection,
  CompanyCollectionStatus,
  DayOfWeek,
} from '@/types/company';

export type CollectionsTab = 'today' | 'upcoming' | 'history' | 'all';

export interface ListCompanyCollectionsParams {
  tab?: CollectionsTab;
  status?: CompanyCollectionStatus | 'all';
  districtId?: string;
  wasteTypes?: WasteType[];
  driverId?: string;
  routeId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  pageSize?: number;
  sortKey?: 'scheduledDate' | 'areaName' | 'estimatedKg' | 'status' | 'priority';
  sortDir?: 'asc' | 'desc';
}

function assertSchedulingAllowed() {
  const portal = getCompanyPortalStatusSync();
  if (portal.readOnly) {
    throw new Error('Company account is deactivated (read-only mode).');
  }
  if (!portal.canSchedule) {
    throw new Error('Company verification is pending Admin approval.');
  }
}

function assertNotDeactivated() {
  const portal = getCompanyPortalStatusSync();
  if (portal.readOnly) {
    throw new Error('Company account is deactivated (read-only mode).');
  }
}

export async function listCompanyCollections(params: ListCompanyCollectionsParams = {}) {
  await simulateNetwork(100, 190);
  const db = getStore();
  const today = getCompanyTodayIso();

  const tab = params.tab ?? 'today';
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, params.pageSize ?? 12);

  // Tab counts are computed across all collections
  const todayItems = db.companyCollections.filter((c) => c.scheduledDate === today);
  const upcomingItems = db.companyCollections.filter((c) => c.scheduledDate > today);
  const historyItems = db.companyCollections.filter((c) => c.scheduledDate < today);

  const tabStats = {
    todayTotal: todayItems.filter((c) => c.status !== 'cancelled').length,
    pending: todayItems.filter((c) => c.status === 'pending').length,
    inProgress: todayItems.filter((c) => c.status === 'in_progress').length,
    completed: todayItems.filter((c) => c.status === 'completed').length,
    delayed: todayItems.filter(
      (c) =>
        c.status === 'delayed' ||
        ((c.delayedMinutes ?? 0) > 0 && c.status !== 'completed' && c.status !== 'cancelled')
    ).length,
    upcomingCount: upcomingItems.length,
    historyCount: historyItems.length,
    allCount: db.companyCollections.length,
  };

  let items = db.companyCollections.filter((c) => {
    if (tab === 'today' && c.scheduledDate !== today) return false;
    if (tab === 'upcoming' && c.scheduledDate <= today) return false;
    if (tab === 'history' && c.scheduledDate >= today) return false;
    return true;
  });

  if (params.status && params.status !== 'all') {
    if (params.status === 'delayed') {
      items = items.filter(
        (c) =>
          c.status === 'delayed' ||
          ((c.delayedMinutes ?? 0) > 0 && c.status !== 'completed' && c.status !== 'cancelled')
      );
    } else {
      items = items.filter((c) => c.status === params.status);
    }
  }

  if (params.districtId && params.districtId !== 'all') {
    items = items.filter((c) => c.districtId === params.districtId);
  }

  if (params.wasteTypes && params.wasteTypes.length > 0) {
    items = items.filter((c) =>
      params.wasteTypes!.some((wt) => c.wasteTypes.includes(wt))
    );
  }

  if (params.driverId && params.driverId !== 'all') {
    if (params.driverId === 'unassigned') {
      items = items.filter((c) => !c.driverId);
    } else {
      items = items.filter((c) => c.driverId === params.driverId);
    }
  }

  if (params.routeId && params.routeId !== 'all') {
    items = items.filter((c) => c.routeId === params.routeId);
  }

  if (params.dateFrom) {
    items = items.filter((c) => c.scheduledDate >= params.dateFrom!);
  }
  if (params.dateTo) {
    items = items.filter((c) => c.scheduledDate <= params.dateTo!);
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    const driverMap = new Map(db.companyDrivers.map((d) => [d.id, d.name.toLowerCase()]));
    items = items.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.areaName.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        (c.driverId && (driverMap.get(c.driverId)?.includes(q) ?? false))
    );
  }

  const sortKey = params.sortKey ?? 'scheduledDate';
  const sortDir = params.sortDir ?? 'asc';
  const sorted = [...items].sort((a, b) => {
    let cmp = 0;
    if (sortKey === 'scheduledDate') {
      cmp = `${a.scheduledDate} ${a.windowStart}`.localeCompare(
        `${b.scheduledDate} ${b.windowStart}`
      );
    } else if (sortKey === 'areaName') {
      cmp = a.areaName.localeCompare(b.areaName);
    } else if (sortKey === 'estimatedKg') {
      cmp = a.estimatedKg - b.estimatedKg;
    } else if (sortKey === 'status') {
      cmp = a.status.localeCompare(b.status);
    } else if (sortKey === 'priority') {
      cmp = a.priority.localeCompare(b.priority);
    }
    return sortDir === 'desc' ? -cmp : cmp;
  });

  const total = sorted.length;
  const start = (page - 1) * pageSize;
  const paged = sorted.slice(start, start + pageSize);

  return {
    items: paged,
    allFiltered: sorted,
    total,
    page,
    pageSize,
    tabStats,
  };
}

export async function assignDriverToCollection(collectionId: string, driverId: string | undefined) {
  assertNotDeactivated();
  await simulateNetwork(110, 190);
  let previousDriverId: string | undefined;
  let updated: CompanyCollection | undefined;

  mutateStore((db) => {
    const col = db.companyCollections.find((c) => c.id === collectionId);
    if (!col) throw new Error('Collection not found.');
    previousDriverId = col.driverId;

    if (previousDriverId && previousDriverId !== driverId) {
      const prevDriver = db.companyDrivers.find((d) => d.id === previousDriverId);
      if (prevDriver) {
        prevDriver.stopsAssignedToday = Math.max(0, prevDriver.stopsAssignedToday - 1);
      }
    }

    col.driverId = driverId;
    if (driverId) {
      const drv = db.companyDrivers.find((d) => d.id === driverId);
      if (drv) {
        if (previousDriverId !== driverId) {
          drv.stopsAssignedToday += 1;
        }
        if (drv.status === 'available') {
          drv.status = 'on_route';
        }
        col.timeline = col.timeline.map((step) =>
          step.id === 'assigned'
            ? {
                ...step,
                status: 'done',
                timestamp: new Date().toTimeString().slice(0, 5),
                detail: `Assigned to ${drv.name}`,
              }
            : step
        );
      }
    }
    updated = { ...col };
  });

  return { updated, previousDriverId };
}

export interface AutoAssignProposal {
  collectionId: string;
  collectionCode: string;
  areaName: string;
  districtId: string;
  windowStart: string;
  driverId: string;
  driverName: string;
  distanceKm: number;
  currentLoad: number;
}

function haversineApproxKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * 111;
  const dLng = (lng2 - lng1) * 111 * Math.cos((lat1 * Math.PI) / 180);
  return Number(Math.sqrt(dLat * dLat + dLng * dLng).toFixed(1));
}

export async function previewAutoAssignCollections(): Promise<AutoAssignProposal[]> {
  assertNotDeactivated();
  await simulateNetwork(120, 220);
  const db = getStore();
  const unassigned = db.companyCollections.filter(
    (c) => !c.driverId && c.status !== 'completed' && c.status !== 'cancelled'
  );
  const eligibleDrivers = db.companyDrivers
    .filter((d) => d.active && (d.status === 'available' || d.status === 'on_route'))
    .map((d) => ({ ...d }));

  if (eligibleDrivers.length === 0) return [];

  const simulatedLoads = new Map(eligibleDrivers.map((d) => [d.id, d.stopsAssignedToday]));

  return unassigned.map((col) => {
    const scored = eligibleDrivers
      .map((drv) => {
        const sameRegion = drv.assignedRegions.includes(col.districtId) ? 0 : 12;
        const dist = haversineApproxKm(drv.lat, drv.lng, col.lat, col.lng);
        const load = simulatedLoads.get(drv.id) ?? 0;
        const score = sameRegion + dist + load * 1.8;
        return { drv, dist, load, score };
      })
      .sort((a, b) => a.score - b.score);

    const pick = scored[0];
    simulatedLoads.set(pick.drv.id, (simulatedLoads.get(pick.drv.id) ?? 0) + 1);

    return {
      collectionId: col.id,
      collectionCode: col.code,
      areaName: col.areaName,
      districtId: col.districtId,
      windowStart: col.windowStart,
      driverId: pick.drv.id,
      driverName: pick.drv.name,
      distanceKm: pick.dist,
      currentLoad: pick.load,
    };
  });
}

export async function confirmAutoAssignCollections(pairs: { collectionId: string; driverId: string }[]) {
  assertNotDeactivated();
  await simulateNetwork(150, 260);
  mutateStore((db) => {
    const nowTime = new Date().toTimeString().slice(0, 5);
    for (const pair of pairs) {
      const col = db.companyCollections.find((c) => c.id === pair.collectionId);
      const drv = db.companyDrivers.find((d) => d.id === pair.driverId);
      if (col && drv) {
        col.driverId = drv.id;
        drv.stopsAssignedToday += 1;
        if (drv.status === 'available') drv.status = 'on_route';
        col.timeline = col.timeline.map((step) =>
          step.id === 'assigned'
            ? { ...step, status: 'done', timestamp: nowTime, detail: `Auto-assigned to ${drv.name}` }
            : step
        );
      }
    }
  });
  return { count: pairs.length };
}

export interface ScheduleCollectionInput {
  districtId: string;
  areaId: string;
  binIds: string[];
  scheduledDate: string;
  windowStart: string;
  windowEnd: string;
  priority: 'normal' | 'high';
  driverId?: string;
  recurrence: 'once' | 'daily' | 'weekly';
  recurrenceDays?: DayOfWeek[];
  notes?: string;
}

export async function scheduleCollection(input: ScheduleCollectionInput) {
  assertSchedulingAllowed();
  await simulateNetwork(140, 260);

  if (!input.areaId) throw new Error('Select a bin area.');
  if (input.binIds.length === 0) throw new Error('Select at least one bin to collect.');
  if (input.windowEnd <= input.windowStart) {
    throw new Error('Window end time must be after start time.');
  }

  let created!: CompanyCollection;

  mutateStore((db) => {
    const area = db.areas.find((a) => a.id === input.areaId);
    const selectedBins = db.bins.filter((b) => input.binIds.includes(b.id));
    if (!area || selectedBins.length === 0) {
      throw new Error('Selected area or bins could not be resolved.');
    }

    const wasteTypes = Array.from(new Set(selectedBins.map((b) => b.wasteType)));
    const estimatedKg = Math.max(
      120,
      Math.round(
        selectedBins.reduce((sum, b) => sum + (b.capacityL * Math.max(25, b.fillPct)) / 240, 0)
      )
    );
    const nextNum = 4000 + db.companyCollections.length + 1;
    const code = `COL-${nextNum}`;
    const drv = input.driverId
      ? db.companyDrivers.find((d) => d.id === input.driverId)
      : undefined;

    created = {
      id: `col-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      code,
      companyId: DEFAULT_COMPANY_ID,
      districtId: input.districtId || area.districtId,
      sector: area.sector,
      areaId: area.id,
      areaName: area.name,
      address: `${area.sector} Main Access Rd, Plot ${12 + (nextNum % 80)}`,
      contactPerson: `${area.sector} Site Supervisor`,
      contactPhone: '+250 788 310 420',
      wasteTypes,
      bins: selectedBins.map((b) => ({
        binId: b.id,
        code: b.code,
        wasteType: b.wasteType,
        fillAtSchedule: b.fillPct,
        collectedKg: 0,
      })),
      scheduledDate: input.scheduledDate,
      windowStart: input.windowStart,
      windowEnd: input.windowEnd,
      priority: input.priority,
      status: 'pending',
      driverId: input.driverId,
      progressPct: 0,
      estimatedKg,
      collectedKg: 0,
      recurrence: input.recurrence,
      recurrenceDays: input.recurrenceDays,
      notes: input.notes,
      timeline: [
        {
          id: 'scheduled',
          label: 'Scheduled',
          status: 'done',
          timestamp: new Date().toTimeString().slice(0, 5),
        },
        {
          id: 'assigned',
          label: 'Driver assigned',
          status: drv ? 'done' : 'upcoming',
          timestamp: drv ? new Date().toTimeString().slice(0, 5) : undefined,
          detail: drv ? drv.name : undefined,
        },
        { id: 'enroute', label: 'En route', status: 'upcoming' },
        { id: 'arrived', label: 'Arrived', status: 'upcoming' },
        { id: 'completed', label: 'Completed', status: 'upcoming' },
      ],
      proofPhotos: [],
      lat: area.lat ?? -1.9441,
      lng: area.lng ?? 30.0619,
      createdAt: new Date().toISOString(),
    };

    db.companyCollections.unshift(created);
    if (drv) {
      drv.stopsAssignedToday += 1;
    }
  });

  return created;
}

export async function updateCollectionStatus(
  collectionId: string,
  status: CompanyCollectionStatus,
  reason?: string
) {
  assertNotDeactivated();
  await simulateNetwork(100, 180);

  let updated!: CompanyCollection;
  mutateStore((db) => {
    const col = db.companyCollections.find((c) => c.id === collectionId);
    if (!col) throw new Error('Collection not found.');
    if (status === 'in_progress' && !col.driverId) {
      throw new Error('Assign a driver before starting this collection.');
    }

    col.status = status;
    const nowTime = new Date().toTimeString().slice(0, 5);
    if (status === 'in_progress') {
      col.progressPct = Math.max(col.progressPct, 25);
      col.timeline = col.timeline.map((step) =>
        step.id === 'scheduled' || step.id === 'assigned'
          ? { ...step, status: 'done', timestamp: step.timestamp ?? nowTime }
          : step.id === 'enroute'
            ? { ...step, status: 'current', timestamp: nowTime }
            : step
      );
    } else if (status === 'completed') {
      col.progressPct = 100;
      col.collectedKg = col.collectedKg > 0 ? col.collectedKg : col.estimatedKg;
      col.durationMinutes = col.durationMinutes ?? 28;
      col.timeline = col.timeline.map((step) => ({
        ...step,
        status: 'done',
        timestamp: step.timestamp ?? nowTime,
      }));
    } else if (status === 'cancelled') {
      col.cancelReason = reason || 'Cancelled by dispatcher';
    }
    const linked = db.districtCollections.find((dc) => dc.companyCollectionId === collectionId);
    if (linked) {
      linked.status =
        status === 'completed'
          ? 'completed'
          : status === 'in_progress'
            ? 'in_progress'
            : status === 'cancelled'
              ? 'blocked'
              : linked.paymentVerified === 'held'
                ? 'blocked'
                : 'pending';
      linked.collectedKg = col.collectedKg;
    }
    updated = { ...col };
  });

  emitPortalEvent('company:collection_status_changed', {
    collectionId,
    status,
  });

  return updated;
}

export async function rescheduleCollection(
  collectionId: string,
  scheduledDate: string,
  windowStart: string,
  windowEnd: string
) {
  assertSchedulingAllowed();
  await simulateNetwork(110, 190);
  mutateStore((db) => {
    const col = db.companyCollections.find((c) => c.id === collectionId);
    if (!col) throw new Error('Collection not found.');
    col.scheduledDate = scheduledDate;
    col.windowStart = windowStart;
    col.windowEnd = windowEnd;
    if (col.status === 'delayed') {
      col.status = 'pending';
      col.delayedMinutes = undefined;
    }
  });
}

export async function duplicateCollection(collectionId: string) {
  assertSchedulingAllowed();
  await simulateNetwork(120, 200);
  let copy!: CompanyCollection;
  mutateStore((db) => {
    const src = db.companyCollections.find((c) => c.id === collectionId);
    if (!src) throw new Error('Source collection not found.');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const y = tomorrow.getFullYear();
    const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const d = String(tomorrow.getDate()).padStart(2, '0');
    const nextNum = 4000 + db.companyCollections.length + 1;

    copy = {
      ...structuredClone(src),
      id: `col-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      code: `COL-${nextNum}`,
      scheduledDate: `${y}-${m}-${d}`,
      status: 'pending',
      delayedMinutes: undefined,
      progressPct: 0,
      collectedKg: 0,
      durationMinutes: undefined,
      createdAt: new Date().toISOString(),
    };
    db.companyCollections.unshift(copy);
  });
  return copy;
}

export async function bulkCollectionAction(
  ids: string[],
  action: 'assign_driver' | 'reschedule_tomorrow' | 'cancel',
  payload?: { driverId?: string; reason?: string }
) {
  if (action === 'reschedule_tomorrow') {
    assertSchedulingAllowed();
  } else {
    assertNotDeactivated();
  }
  await simulateNetwork(140, 240);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(tomorrow.getDate()).padStart(2, '0')}`;

  mutateStore((db) => {
    for (const id of ids) {
      const col = db.companyCollections.find((c) => c.id === id);
      if (!col) continue;
      if (action === 'assign_driver' && payload?.driverId) {
        col.driverId = payload.driverId;
      } else if (action === 'reschedule_tomorrow') {
        col.scheduledDate = tomorrowIso;
      } else if (action === 'cancel') {
        col.status = 'cancelled';
        col.cancelReason = payload?.reason || 'Bulk cancelled by operations';
      }
    }
  });
  return { count: ids.length };
}


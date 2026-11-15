// TODO(backend): Replace with /api/admin/bins endpoints.

import { simulateNetwork } from './client';
import { getStore, mutateStore } from '@/lib/mock/store';
import type { Bin, PaginatedResult, WasteType } from '@/types/admin';

export interface ListBinsParams {
  search?: string;
  areaId?: string;
  districtId?: string;
  orgId?: string;
  wasteType?: WasteType | 'all';
  connectivity?: 'all' | 'online' | 'offline';
  status?: 'all' | 'active' | 'maintenance' | 'retired';
  fillLevel?: 'all' | '80plus' | '95plus';
  page?: number;
  pageSize?: number;
}

export interface BinsSummaryStats {
  total: number;
  online: number;
  offline: number;
  nearlyFull: number;
}

export async function getBinsSummary(): Promise<BinsSummaryStats> {
  await simulateNetwork(250, 380);
  const db = getStore();
  return {
    total: db.bins.length,
    online: db.bins.filter((b) => b.online).length,
    offline: db.bins.filter((b) => !b.online).length,
    nearlyFull: db.bins.filter((b) => b.fillPct >= 90).length,
  };
}

export async function listBins(params: ListBinsParams = {}): Promise<PaginatedResult<Bin>> {
  await simulateNetwork(250, 480);

  const db = getStore();
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 25;
  const query = (params.search ?? '').trim().toLowerCase();
  const areaById = new Map(db.areas.map((a) => [a.id, a]));

  const items = db.bins.filter((b) => {
    const area = b.areaId ? areaById.get(b.areaId) : undefined;
    if (params.areaId && params.areaId !== 'all' && b.areaId !== params.areaId) return false;
    if (params.districtId && params.districtId !== 'all' && area?.districtId !== params.districtId) {
      return false;
    }
    if (params.orgId && params.orgId !== 'all') {
      if (params.orgId === 'none' && b.orgId) return false;
      if (params.orgId !== 'none' && b.orgId !== params.orgId) return false;
    }
    if (params.wasteType && params.wasteType !== 'all' && b.wasteType !== params.wasteType) {
      return false;
    }
    if (params.connectivity === 'online' && !b.online) return false;
    if (params.connectivity === 'offline' && b.online) return false;
    if (params.status && params.status !== 'all' && b.status !== params.status) return false;
    if (params.fillLevel === '80plus' && b.fillPct < 80) return false;
    if (params.fillLevel === '95plus' && b.fillPct < 95) return false;
    if (query) {
      const hit =
        b.code.toLowerCase().includes(query) ||
        (area?.name.toLowerCase().includes(query) ?? false) ||
        (b.note?.toLowerCase().includes(query) ?? false);
      if (!hit) return false;
    }
    return true;
  });

  const total = items.length;
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page,
    pageSize,
  };
}

export function previewNextBinCode(areaId: string | null): string {
  const db = getStore();
  const area = areaId ? db.areas.find((a) => a.id === areaId) : undefined;
  const prefix = (area?.sector ?? 'UNA').slice(0, 3).toUpperCase();
  const nextNum = db.bins.length + 1;
  return `BIN-${prefix}-${String(nextNum).padStart(4, '0')}`;
}

export async function createBin(input: {
  areaId: string | null;
  orgId?: string | null;
  wasteType: WasteType;
  capacityL: number;
  note?: string;
  status: 'active' | 'maintenance' | 'retired';
}): Promise<Bin> {
  await simulateNetwork(280, 500);

  const code = previewNextBinCode(input.areaId);
  const now = new Date().toISOString();
  const newBin: Bin = {
    id: `bin-${Date.now()}`,
    code,
    areaId: input.areaId,
    orgId: input.orgId || undefined,
    wasteType: input.wasteType,
    capacityL: input.capacityL,
    fillPct: 0,
    online: input.status === 'active',
    lastReadingAt: now,
    status: input.status,
    note: input.note?.trim() || undefined,
    history24h: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    events: [
      {
        id: `ev-${Date.now()}`,
        type: 'online',
        message: 'Bin provisioned and registered by Admin',
        fillPct: 0,
        timestamp: now,
      },
    ],
    createdAt: now,
  };

  mutateStore((store) => {
    store.bins.unshift(newBin);
  });
  return newBin;
}

export async function updateBin(
  id: string,
  patch: Partial<Pick<Bin, 'areaId' | 'orgId' | 'wasteType' | 'capacityL' | 'note' | 'status'>>
): Promise<Bin> {
  await simulateNetwork(250, 450);

  let updated: Bin | undefined;
  mutateStore((store) => {
    const bin = store.bins.find((b) => b.id === id);
    if (!bin) throw new Error('Bin not found.');
    Object.assign(bin, patch);
    if (patch.status === 'maintenance' || patch.status === 'retired') {
      bin.online = false;
      bin.events.unshift({
        id: `ev-${Date.now()}`,
        type: 'maintenance',
        message: `Status changed to ${patch.status}`,
        timestamp: new Date().toISOString(),
      });
    } else if (patch.status === 'active') {
      bin.online = true;
    }
    updated = { ...bin };
  });
  if (!updated) throw new Error('Bin not found.');
  return updated;
}

export async function bulkAssignBinsToArea(binIds: string[], areaId: string): Promise<number> {
  await simulateNetwork(280, 480);

  const idSet = new Set(binIds);
  let count = 0;
  mutateStore((store) => {
    for (const bin of store.bins) {
      if (idSet.has(bin.id)) {
        bin.areaId = areaId;
        count += 1;
      }
    }
  });
  return count;
}


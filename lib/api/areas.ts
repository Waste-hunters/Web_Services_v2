// TODO(backend): Replace with /api/admin/areas endpoints.

import { simulateNetwork } from './client';
import { getStore, mutateStore } from '@/lib/mock/store';
import type { BinArea, PaginatedResult } from '@/types/admin';

export interface ListAreasParams {
  search?: string;
  districtId?: string;
  sector?: string;
  status?: 'all' | 'active' | 'inactive';
  page?: number;
  pageSize?: number;
}

export interface AreasSummaryStats {
  total: number;
  active: number;
  inactive: number;
  districtsCovered: number;
}

export async function getAreasSummary(): Promise<AreasSummaryStats> {
  await simulateNetwork(250, 380);
  const db = getStore();
  return {
    total: db.areas.length,
    active: db.areas.filter((a) => a.status === 'active').length,
    inactive: db.areas.filter((a) => a.status === 'inactive').length,
    districtsCovered: new Set(db.areas.map((a) => a.districtId)).size,
  };
}

export async function listAreas(params: ListAreasParams = {}): Promise<PaginatedResult<BinArea>> {
  await simulateNetwork(250, 480);

  const db = getStore();
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 25;
  const query = (params.search ?? '').trim().toLowerCase();

  const items = db.areas.filter((a) => {
    if (params.districtId && params.districtId !== 'all' && a.districtId !== params.districtId) {
      return false;
    }
    if (params.sector && params.sector !== 'all' && a.sector !== params.sector) {
      return false;
    }
    if (params.status && params.status !== 'all' && a.status !== params.status) {
      return false;
    }
    if (query) {
      const hit =
        a.name.toLowerCase().includes(query) ||
        a.sector.toLowerCase().includes(query) ||
        (a.description ?? '').toLowerCase().includes(query);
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

export async function listAllAreas(): Promise<BinArea[]> {
  await simulateNetwork(250, 380);
  return [...getStore().areas];
}

export async function createArea(input: {
  name: string;
  districtId: string;
  sector: string;
  status: 'active' | 'inactive';
  description?: string;
  lat?: number;
  lng?: number;
}): Promise<BinArea> {
  await simulateNetwork(280, 500);

  const newArea: BinArea = {
    id: `area-${Date.now()}`,
    name: input.name.trim(),
    districtId: input.districtId,
    sector: input.sector,
    status: input.status,
    lat: input.lat,
    lng: input.lng,
    binCount: 0,
    description: input.description?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  mutateStore((store) => {
    store.areas.unshift(newArea);
  });
  return newArea;
}

export async function updateArea(
  id: string,
  patch: Partial<Pick<BinArea, 'name' | 'districtId' | 'sector' | 'status' | 'description' | 'lat' | 'lng'>>
): Promise<BinArea> {
  await simulateNetwork(250, 450);

  let updated: BinArea | undefined;
  mutateStore((store) => {
    const area = store.areas.find((a) => a.id === id);
    if (!area) throw new Error('Bin area not found.');
    Object.assign(area, patch);
    updated = { ...area };
  });
  if (!updated) throw new Error('Bin area not found.');
  return updated;
}

export async function toggleAreaStatus(id: string): Promise<BinArea> {
  const db = getStore();
  const area = db.areas.find((a) => a.id === id);
  if (!area) throw new Error('Bin area not found.');
  return updateArea(id, { status: area.status === 'active' ? 'inactive' : 'active' });
}

export async function deleteArea(id: string): Promise<{ unassignedBins: number }> {
  await simulateNetwork(280, 480);

  let unassignedBins = 0;
  mutateStore((store) => {
    const idx = store.areas.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Bin area not found.');
    store.areas.splice(idx, 1);
    for (const bin of store.bins) {
      if (bin.areaId === id) {
        bin.areaId = null;
        unassignedBins += 1;
      }
    }
  });
  return { unassignedBins };
}


import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import type { Listing, ListingStatus } from '@/types/organization';

export async function listOrganizationListings(
  orgId: string,
  filterStatus?: ListingStatus | 'all',
  searchQuery?: string
): Promise<Listing[]> {
  await simulateNetwork(150, 300);
  const store = getStore();

  let list = (store.orgListings ?? []).filter((l) => l.orgId === orgId);

  if (filterStatus && filterStatus !== 'all') {
    list = list.filter((l) => l.status === filterStatus);
  }

  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    list = list.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.materialSubtype.toLowerCase().includes(q) ||
        l.wasteType.toLowerCase().includes(q)
    );
  }

  return list;
}

export async function getListing(id: string): Promise<Listing | null> {
  await simulateNetwork(100, 200);
  const store = getStore();
  return store.orgListings?.find((l) => l.id === id) ?? null;
}

export async function createListing(input: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>): Promise<Listing> {
  await simulateNetwork(250, 450);

  const now = new Date().toISOString();
  const newListing: Listing = {
    ...input,
    id: `list-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
  };

  mutateStore((store) => {
    store.orgListings = store.orgListings ?? [];
    store.orgListings.unshift(newListing);
  });

  return newListing;
}

export async function updateListing(id: string, patch: Partial<Listing>): Promise<Listing> {
  await simulateNetwork(200, 400);

  let updated: Listing | undefined;
  mutateStore((store) => {
    const item = store.orgListings?.find((l) => l.id === id);
    if (!item) throw new Error('Listing not found');
    Object.assign(item, patch, { updatedAt: new Date().toISOString() });
    updated = { ...item };
  });

  if (!updated) throw new Error('Listing not found');
  return updated;
}

export async function updateListingStatus(id: string, status: ListingStatus): Promise<Listing> {
  return updateListing(id, { status });
}

export async function deleteListing(id: string): Promise<boolean> {
  await simulateNetwork(200, 350);

  let deleted = false;
  mutateStore((store) => {
    const idx = (store.orgListings ?? []).findIndex((l) => l.id === id);
    if (idx !== -1) {
      store.orgListings.splice(idx, 1);
      deleted = true;
    }
  });

  return deleted;
}


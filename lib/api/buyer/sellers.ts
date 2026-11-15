import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import { sellerAggregates, getSellerRatingDetails } from '@/lib/selectors';
import { canBuyerInquire } from '@/lib/marketplace/rules';
import { emitPortalEvent } from '@/lib/events/bus';
import type { SellerAggregate } from '@/types/buyer';
import type { Listing, Inquiry, WasteType } from '@/types/organization';

export interface SellerFilterOptions {
  search?: string;
  wasteType?: WasteType | 'all';
  districtId?: string | 'all';
  minPrice?: number;
  maxPrice?: number;
  minVolume?: number;
  sortBy?: 'volume_desc' | 'rating_desc' | 'name_asc' | 'listings_desc';
}

export async function listMarketplaceSellers(filters?: SellerFilterOptions): Promise<SellerAggregate[]> {
  await simulateNetwork(150, 320);
  const store = getStore();
  let sellers = sellerAggregates(store);

  if (filters?.search && filters.search.trim()) {
    const q = filters.search.toLowerCase().trim();
    sellers = sellers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.orgType.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q) ||
        s.materials.some((m) => m.toLowerCase().includes(q))
    );
  }

  if (filters?.wasteType && filters.wasteType !== 'all') {
    sellers = sellers.filter((s) => s.materials.includes(filters.wasteType as WasteType));
  }

  if (filters?.districtId && filters.districtId !== 'all') {
    sellers = sellers.filter((s) => s.districtId === filters.districtId);
  }

  if (typeof filters?.minPrice === 'number' && filters.minPrice > 0) {
    sellers = sellers.filter((s) => s.priceMax >= filters.minPrice!);
  }

  if (typeof filters?.maxPrice === 'number' && filters.maxPrice > 0) {
    sellers = sellers.filter((s) => s.priceMin <= filters.maxPrice!);
  }

  if (typeof filters?.minVolume === 'number' && filters.minVolume > 0) {
    sellers = sellers.filter((s) => s.monthlyKg >= filters.minVolume!);
  }

  // Sorting
  const sortBy = filters?.sortBy ?? 'volume_desc';
  sellers.sort((a, b) => {
    if (sortBy === 'rating_desc') return b.rating - a.rating;
    if (sortBy === 'listings_desc') return b.listingCount - a.listingCount;
    if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
    return b.monthlyKg - a.monthlyKg;
  });

  return sellers;
}

export async function getSellerProfile(orgId: string) {
  await simulateNetwork(100, 200);
  const store = getStore();

  const org = store.organizations?.find((o) => o.id === orgId);
  if (!org) throw new Error('Seller organization not found');

  const listings = (store.orgListings ?? []).filter((l) => l.orgId === orgId && l.status === 'active');
  const ratingDetails = getSellerRatingDetails(store, orgId);

  return {
    org,
    listings,
    ratingDetails,
  };
}

export async function sendBuyerInquiry(
  buyerId: string,
  input: {
    listingId: string;
    quantityKg: number;
    offeredPricePerKgRwf: number;
    preferredPickupDate?: string;
    notes?: string;
  }
): Promise<Inquiry> {
  await simulateNetwork(200, 450);
  const store = getStore();

  const buyer = store.buyers?.find((b) => b.id === buyerId) ?? store.buyers?.[0];
  const listing = store.orgListings?.find((l) => l.id === input.listingId);

  if (!listing) throw new Error('Target listing not found');

  // Verify business marketplace rules (e-waste check, verification check)
  const validation = canBuyerInquire(buyer, listing);
  if (!validation.allowed) {
    throw new Error(validation.reason || 'Cannot send inquiry on this listing.');
  }

  const now = new Date().toISOString();
  const inquiryId = `inq-${Date.now()}`;

  const newInquiry: Inquiry = {
    id: inquiryId,
    listingId: input.listingId,
    orgId: listing.orgId,
    buyerId: buyer?.id ?? 'byr-001',
    buyerName: buyer?.name ?? 'Isoko Recycling Ltd',
    quantityKg: input.quantityKg,
    offeredPricePerKgRwf: input.offeredPricePerKgRwf,
    preferredPickupDate: input.preferredPickupDate,
    status: 'pending',
    unreadForOrg: true,
    unreadForBuyer: false,
    lastActivityAt: now,
    createdAt: now,
  };

  const initialMessage = {
    id: `msg-${Date.now()}`,
    inquiryId,
    from: 'buyer' as const,
    kind: 'offer' as const,
    text: input.notes?.trim() || `Proposed inquiry for ${input.quantityKg.toLocaleString()} kg at ${input.offeredPricePerKgRwf.toLocaleString()} RWF/kg.`,
    offer: {
      quantityKg: input.quantityKg,
      pricePerKgRwf: input.offeredPricePerKgRwf,
      pickupDate: input.preferredPickupDate,
      transport: 'buyer' as const,
    },
    at: now,
  };

  mutateStore((db) => {
    db.orgInquiries = db.orgInquiries ?? [];
    db.orgInquiries.unshift(newInquiry);

    db.orgInquiryMessages = db.orgInquiryMessages ?? [];
    db.orgInquiryMessages.push(initialMessage);

    // Notify organization
    if (listing.orgId) {
      db.orgNotifications = db.orgNotifications ?? [];
      db.orgNotifications.unshift({
        id: `notif-inq-${Date.now()}`,
        orgId: listing.orgId,
        title: `New Inquiry: ${buyer?.name ?? 'Verified Buyer'}`,
        description: `Offer received for ${listing.title} (${input.quantityKg} kg @ ${input.offeredPricePerKgRwf} RWF/kg).`,
        category: 'marketplace',
        createdAt: now,
        read: false,
        href: `/organization/listings?tab=inquiries&id=${inquiryId}`,
      });
    }
  });

  emitPortalEvent(
    'inquiry.created',
    'buyer',
    {
      inquiryId,
      listingId: listing.id,
      orgId: listing.orgId,
      buyerId: buyer?.id,
      quantityKg: input.quantityKg,
      offeredPrice: input.offeredPricePerKgRwf,
    }
  );

  return newInquiry;
}

export async function toggleSaveSeller(buyerId: string, orgId: string): Promise<boolean> {
  let isSaved = false;
  mutateStore((store) => {
    const buyer = store.buyers?.find((b) => b.id === buyerId);
    if (!buyer) return;
    buyer.savedSellerIds = buyer.savedSellerIds ?? [];
    if (buyer.savedSellerIds.includes(orgId)) {
      buyer.savedSellerIds = buyer.savedSellerIds.filter((id) => id !== orgId);
      isSaved = false;
    } else {
      buyer.savedSellerIds.push(orgId);
      isSaved = true;
    }
  });
  return isSaved;
}


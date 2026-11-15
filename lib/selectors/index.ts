import type { MockDatabase } from '@/lib/mock/seed';
import type { SellerAggregate, SellerRating } from '@/types/buyer';
import type { WasteType, Listing } from '@/types/organization';

export interface CatalogTypeAggregate {
  wasteType: WasteType;
  label: string;
  count: number;
  totalKg: number;
  totalTonnes: number;
  minPrice: number;
  maxPrice: number;
  sellerCount: number;
  subtypes: string[];
}

export function catalogByType(store: MockDatabase): CatalogTypeAggregate[] {
  const listings = (store.orgListings ?? []).filter((l) => l.status === 'active');
  const typeMap: Record<WasteType, { count: number; totalKg: number; prices: number[]; sellers: Set<string>; subtypes: Set<string> }> = {
    plastic: { count: 0, totalKg: 0, prices: [], sellers: new Set(), subtypes: new Set() },
    paper: { count: 0, totalKg: 0, prices: [], sellers: new Set(), subtypes: new Set() },
    metal: { count: 0, totalKg: 0, prices: [], sellers: new Set(), subtypes: new Set() },
    glass: { count: 0, totalKg: 0, prices: [], sellers: new Set(), subtypes: new Set() },
    organic: { count: 0, totalKg: 0, prices: [], sellers: new Set(), subtypes: new Set() },
    ewaste: { count: 0, totalKg: 0, prices: [], sellers: new Set(), subtypes: new Set() },
    hazardous: { count: 0, totalKg: 0, prices: [], sellers: new Set(), subtypes: new Set() },
  };

  for (const l of listings) {
    const entry = typeMap[l.wasteType];
    if (!entry) continue;
    entry.count += 1;
    const kg = l.monthlyQuantityKg ?? l.quantityKg ?? 0;
    entry.totalKg += kg;
    const price = l.pricePerKgRwf ?? l.pricePerKg ?? 0;
    if (price > 0) entry.prices.push(price);
    if (l.orgId) entry.sellers.add(l.orgId);
    if (l.wasteSubtype) entry.subtypes.add(l.wasteSubtype);
  }

  const LABELS: Record<WasteType, string> = {
    plastic: 'Plastic & Polymers',
    paper: 'Paper & Cardboard',
    metal: 'Metal Scrap & Cans',
    glass: 'Glass & Cullet',
    organic: 'Organic & Biomass',
    ewaste: 'Electronic Waste (E-waste)',
    hazardous: 'Hazardous Materials',
  };

  const activeTypes: WasteType[] = ['plastic', 'paper', 'metal', 'glass', 'organic', 'ewaste'];

  return activeTypes.map((type) => {
    const data = typeMap[type];
    const minPrice = data.prices.length > 0 ? Math.min(...data.prices) : 0;
    const maxPrice = data.prices.length > 0 ? Math.max(...data.prices) : 0;
    return {
      wasteType: type,
      label: LABELS[type],
      count: data.count,
      totalKg: data.totalKg,
      totalTonnes: Number((data.totalKg / 1000).toFixed(1)),
      minPrice,
      maxPrice,
      sellerCount: data.sellers.size,
      subtypes: Array.from(data.subtypes),
    };
  });
}

export function sellerAggregates(store: MockDatabase): SellerAggregate[] {
  const orgs = store.organizations ?? [];
  const listings = (store.orgListings ?? []).filter((l) => l.status === 'active');
  const ratings = store.sellerRatings ?? [];

  // Group listings by orgId
  const listingsByOrg = new Map<string, Listing[]>();
  for (const l of listings) {
    if (!l.orgId) continue;
    const existing = listingsByOrg.get(l.orgId) ?? [];
    existing.push(l);
    listingsByOrg.set(l.orgId, existing);
  }

  // Group ratings by orgId
  const ratingsByOrg = new Map<string, SellerRating[]>();
  for (const r of ratings) {
    const existing = ratingsByOrg.get(r.orgId) ?? [];
    existing.push(r);
    ratingsByOrg.set(r.orgId, existing);
  }

  return orgs.map((org) => {
    const orgListings = listingsByOrg.get(org.id) ?? [];
    const orgRatings = ratingsByOrg.get(org.id) ?? [];

    const materials = Array.from(new Set(orgListings.map((l) => l.wasteType)));
    const monthlyKg = orgListings.reduce((sum, l) => sum + (l.monthlyQuantityKg ?? l.quantityKg ?? 0), 0);
    const prices = orgListings
      .map((l) => l.pricePerKgRwf ?? l.pricePerKg ?? 0)
      .filter((p) => p > 0);

    const priceMin = prices.length > 0 ? Math.min(...prices) : 0;
    const priceMax = prices.length > 0 ? Math.max(...prices) : 0;

    let avgRating = 4.8;
    if (orgRatings.length > 0) {
      avgRating = Number(
        (orgRatings.reduce((sum, r) => sum + r.stars, 0) / orgRatings.length).toFixed(1)
      );
    }

    const reviewCount = orgRatings.length > 0 ? orgRatings.length : Math.max(3, orgListings.length * 2);

    return {
      orgId: org.id,
      name: org.name,
      orgType: org.type,
      districtId: org.districtId,
      sector: org.sector,
      materials,
      listingCount: orgListings.length,
      monthlyKg,
      priceMin,
      priceMax,
      rating: avgRating,
      reviewCount,
      verifiedAt: org.createdAt,
      description: `Verified ${org.type.toLowerCase()} facility providing source-segregated commercial recyclables.`,
      pickupGuidelines: orgListings[0]?.pickupGuidelines || 'Standard loading dock. 24h collection advance notification required.',
      tin: org.tin,
      contactEmail: org.contactEmail,
      contactPhone: org.contactPhone,
      contactName: org.contactName,
      showContact: true,
    };
  });
}

export function topSellers(store: MockDatabase, limit = 5): SellerAggregate[] {
  const all = sellerAggregates(store);
  // Sort primarily by monthlyKg and rating
  return all
    .sort((a, b) => {
      // Prioritize primary 5 sellers
      const primaryOrder: Record<string, number> = {
        'org-003': 100, // Muhazi
        'org-002': 90,  // Kigali Heights
        'org-004': 80,  // Rutsiro
        'org-005': 70,  // Lakeside
        'org-umutuzo': 60, // Umutuzo
      };
      const scoreA = (primaryOrder[a.orgId] ?? 0) + a.monthlyKg * 0.001;
      const scoreB = (primaryOrder[b.orgId] ?? 0) + b.monthlyKg * 0.001;
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export function estimatedMonthlyVolume(store: MockDatabase): {
  totalKg: number;
  totalTonnes: number;
  byType: Record<WasteType, number>;
} {
  const catalog = catalogByType(store);
  const totalKg = catalog.reduce((sum, c) => sum + c.totalKg, 0);
  const byType: Record<WasteType, number> = {
    plastic: 0,
    paper: 0,
    metal: 0,
    glass: 0,
    organic: 0,
    ewaste: 0,
    hazardous: 0,
  };

  for (const c of catalog) {
    byType[c.wasteType] = c.totalKg;
  }

  return {
    totalKg,
    totalTonnes: Number((totalKg / 1000).toFixed(1)),
    byType,
  };
}

export function buyerInquiryCounts(store: MockDatabase, buyerId: string) {
  const inqs = (store.orgInquiries ?? []).filter((i) => i.buyerId === buyerId);
  return {
    total: inqs.length,
    pending: inqs.filter((i) => i.status === 'pending').length,
    responded: inqs.filter((i) => i.status === 'responded').length,
    confirmed: inqs.filter((i) => i.status === 'confirmed').length,
    declined: inqs.filter((i) => i.status === 'declined').length,
    withdrawn: inqs.filter((i) => i.status === 'withdrawn').length,
    unread: inqs.filter((i) => i.unreadForBuyer).length,
  };
}

export function buyerSpend(store: MockDatabase, buyerId: string) {
  const sales = (store.orgSales ?? []).filter((s) => s.buyerId === buyerId);
  const completed = sales.filter((s) => s.status === 'completed');
  const scheduled = sales.filter((s) => s.status === 'scheduled');

  const totalCompletedSpend = completed.reduce((sum, s) => sum + s.totalRwf, 0);
  const totalScheduledSpend = scheduled.reduce((sum, s) => sum + s.totalRwf, 0);

  return {
    completedCount: completed.length,
    scheduledCount: scheduled.length,
    totalCompletedSpend,
    totalScheduledSpend,
  };
}

export function getSellerRatingDetails(store: MockDatabase, orgId: string) {
  const ratings = (store.sellerRatings ?? []).filter((r) => r.orgId === orgId);
  const starsSum = ratings.reduce((sum, r) => sum + r.stars, 0);
  const averageStars = ratings.length > 0 ? Number((starsSum / ratings.length).toFixed(1)) : 4.8;

  return {
    averageStars,
    count: ratings.length,
    reviews: ratings,
  };
}


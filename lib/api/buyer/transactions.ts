import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import { emitPortalEvent } from '@/lib/events/bus';
import type { Sale } from '@/types/organization';
import type { SellerRating } from '@/types/buyer';

export interface BuyerTransactionWithDetails extends Sale {
  sellerName: string;
  sellerSector: string;
  sellerDistrict: string;
  wasteType: string;
  materialTitle: string;
  hasBuyerRated: boolean;
  buyerRating?: SellerRating;
}

export async function listBuyerTransactions(buyerId = 'byr-001'): Promise<BuyerTransactionWithDetails[]> {
  await simulateNetwork(150, 300);
  const store = getStore();

  const sales = (store.orgSales ?? []).filter((s) => s.buyerId === buyerId);
  const ratings = store.sellerRatings ?? [];

  return sales.map((sale) => {
    const listing = store.orgListings?.find((l) => l.id === sale.listingId);
    const seller = store.organizations?.find((o) => o.id === (sale.orgId || listing?.orgId));
    const rating = ratings.find((r) => r.saleId === sale.id && r.buyerId === buyerId);

    return {
      ...sale,
      sellerName: seller?.name || 'Verified Seller',
      sellerSector: seller?.sector || 'Kimironko',
      sellerDistrict: seller?.districtId ? 'Gasabo' : 'Kigali',
      wasteType: listing?.wasteType || 'plastic',
      materialTitle: listing?.title || 'Recovered Material Batch',
      hasBuyerRated: Boolean(rating),
      buyerRating: rating,
    };
  });
}

export async function submitSellerRating(
  buyerId: string,
  saleId: string,
  input: {
    stars: 1 | 2 | 3 | 4 | 5;
    tags: string[];
    comment?: string;
  }
): Promise<SellerRating> {
  await simulateNetwork(200, 380);
  const store = getStore();

  const sale = store.orgSales?.find((s) => s.id === saleId);
  if (!sale) throw new Error('Transaction record not found');
  if (sale.status !== 'completed') throw new Error('Can only rate completed transactions');

  const existing = (store.sellerRatings ?? []).find(
    (r) => r.saleId === saleId && r.buyerId === buyerId
  );
  if (existing) throw new Error('You have already submitted a rating for this transaction');

  const ratingId = `rat-${Date.now()}`;
  const now = new Date().toISOString();

  const newRating: SellerRating = {
    id: ratingId,
    saleId,
    orgId: sale.orgId || 'org-002',
    buyerId,
    stars: input.stars,
    tags: input.tags,
    comment: input.comment?.trim(),
    at: now,
  };

  mutateStore((db) => {
    db.sellerRatings = db.sellerRatings ?? [];
    db.sellerRatings.unshift(newRating);

    const s = db.orgSales?.find((x) => x.id === saleId);
    if (s) {
      s.rating = input.stars;
    }
  });

  emitPortalEvent('rating.submitted', 'buyer', {
    ratingId,
    saleId,
    orgId: newRating.orgId,
    buyerId,
    stars: input.stars,
  });

  return newRating;
}


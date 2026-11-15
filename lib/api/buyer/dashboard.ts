import { getStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import {
  catalogByType,
  topSellers,
  estimatedMonthlyVolume,
  buyerInquiryCounts,
  buyerSpend,
} from '@/lib/selectors';
import type { BuyerDashboardKPIs, SellerAggregate } from '@/types/buyer';
import type { CatalogTypeAggregate } from '@/lib/selectors';

export interface BuyerDashboardData {
  kpis: BuyerDashboardKPIs;
  catalog: CatalogTypeAggregate[];
  volume: {
    totalKg: number;
    totalTonnes: number;
    byType: Record<string, number>;
  };
  topSellers: SellerAggregate[];
  recentInquiries: any[];
  workflowSteps: Array<{
    step: number;
    title: string;
    description: string;
    status: 'complete' | 'current' | 'upcoming';
  }>;
}

export async function getBuyerDashboard(buyerId = 'byr-001'): Promise<BuyerDashboardData> {
  await simulateNetwork(180, 360);
  const store = getStore();

  const catalog = catalogByType(store);
  const volume = estimatedMonthlyVolume(store);
  const sellers = topSellers(store, 5);
  const inqCounts = buyerInquiryCounts(store, buyerId);
  const spend = buyerSpend(store, buyerId);

  const kpis: BuyerDashboardKPIs = {
    verifiedSellersCount: store.organizations?.length ?? 42,
    wasteTypesAvailableCount: catalog.filter((c) => c.count > 0).length,
    estimatedMonthlyVolumeKg: volume.totalKg,
    pendingInquiriesCount: inqCounts.pending,
    needsReplyCount: inqCounts.responded,
    activeTransactionsCount: spend.scheduledCount,
    spendThisMonthRwf: spend.totalCompletedSpend,
    completedPurchasesCount: spend.completedCount,
  };

  const recentInquiries = (store.orgInquiries ?? [])
    .filter((i) => i.buyerId === buyerId)
    .slice(0, 5)
    .map((inq) => {
      const listing = store.orgListings?.find((l) => l.id === inq.listingId);
      const seller = store.organizations?.find((o) => o.id === (inq.orgId || listing?.orgId));
      return {
        ...inq,
        listingTitle: listing?.title || 'Recyclable Stream',
        wasteType: listing?.wasteType || 'plastic',
        sellerName: seller?.name || 'Verified Seller',
        sellerSector: seller?.sector || 'Gasabo',
      };
    });

  const workflowSteps = [
    {
      step: 1,
      title: 'Browse Verified Sellers',
      description: 'Discover 42 verified commercial organizations across Rwanda with pre-sorted, clean waste streams.',
      status: 'complete' as const,
    },
    {
      step: 2,
      title: 'Compare Materials & Volumes',
      description: 'Filter 172.5 tonnes of monthly supply by stream purity, price per kg, and logistics access.',
      status: 'complete' as const,
    },
    {
      step: 3,
      title: 'Submit Purchase Inquiry',
      description: 'Propose target volumes, offered price per kg, and preferred collection schedules directly to sellers.',
      status: 'complete' as const,
    },
    {
      step: 4,
      title: 'Negotiate & Confirm Terms',
      description: 'Review seller counter-offers, agree on weighbridge terms, and lock in the binding collection order.',
      status: 'current' as const,
    },
    {
      step: 5,
      title: 'Weigh, Collect & Settle',
      description: 'Dispatch transport to seller loading bay, verify scale manifests, and generate statutory compliance records.',
      status: 'upcoming' as const,
    },
  ];

  return {
    kpis,
    catalog,
    volume,
    topSellers: sellers,
    recentInquiries,
    workflowSteps,
  };
}


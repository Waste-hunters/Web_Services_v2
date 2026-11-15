import type { WasteType } from '@/types/admin';
import type { Verification } from '@/types/organization';

export type BuyerType = 'recycler' | 'processor' | 'manufacturer' | 'composter' | 'trader' | 'other';

export interface Buyer {
  id: string;
  name: string;
  type: BuyerType;
  rdbLicenseNo: string;
  tin: string;
  districtId: string;
  sector: string;
  address: string;
  contactName: string;
  contactTitle: string;
  contactEmail: string;
  contactPhone: string;
  capacityBand: 'lt5' | '5_20' | '20_100' | 'gt100';
  materials: WasteType[];
  ewasteLicenceNo?: string;
  ewasteLicensed: boolean;
  verification: Verification;
  rejectionReason?: string;
  savedSellerIds: string[];
  createdAt: string;
}

export interface SellerRating {
  id: string;
  saleId: string;
  orgId: string;
  buyerId: string;
  stars: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  comment?: string;
  at: string;
}

export interface SellerAggregate {
  orgId: string;
  name: string;
  orgType: string;
  districtId: string;
  sector: string;
  materials: WasteType[];
  listingCount: number;
  monthlyKg: number;
  priceMin: number;
  priceMax: number;
  rating: number;
  reviewCount: number;
  verifiedAt: string;
  description?: string;
  pickupGuidelines?: string;
  rdbLicenseNo?: string;
  tin?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactName?: string;
  showContact?: boolean;
}

export interface BuyerNotification {
  id: string;
  buyerId: string;
  title: string;
  description: string;
  category: 'inquiry' | 'transaction' | 'system' | 'seller';
  createdAt: string;
  read: boolean;
  href?: string;
}

export interface BuyerDashboardKPIs {
  verifiedSellersCount: number;
  wasteTypesAvailableCount: number;
  estimatedMonthlyVolumeKg: number;
  pendingInquiriesCount: number;
  needsReplyCount: number;
  activeTransactionsCount: number;
  spendThisMonthRwf: number;
  completedPurchasesCount: number;
}


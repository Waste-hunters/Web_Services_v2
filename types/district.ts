import type { WasteType } from './admin';

export type PayerType = 'resident' | 'business';
export type PayerCategory = 'Household' | 'Commercial' | 'Hospitality' | 'Institution';
export type PaymentStatus = 'paid' | 'partial' | 'overdue' | 'pending';
export type PaymentMethod = 'MoMo' | 'Airtel Money' | 'Bank Transfer' | 'Cash';

export type KimironkoZone =
  | 'Bibare'
  | 'Kibagabaga'
  | 'Nyarutarama'
  | 'Nyagatovu'
  | 'Kanserege';

export interface DistrictPayer {
  id: string;
  code: string;
  name: string;
  type: PayerType;
  category: PayerCategory;
  phone: string;
  email?: string;
  zone: KimironkoZone;
  address: string;
  districtId: string;
  sector: string;
  monthlyFeeRwf: number;
  paidThisMonthRwf: number;
  balanceRwf: number;
  paymentStatus: PaymentStatus;
  holdActive: boolean;
  overdueDays: number;
  lastPaymentAt?: string;
  registeredAt: string;
  linkedCollectionsCount: number;
  organizationId?: string;
}

export interface DistrictPayment {
  id: string;
  receiptNo: string;
  payerId: string;
  payerName: string;
  zone: KimironkoZone;
  amountRwf: number;
  method: PaymentMethod;
  monthLabel: string;
  recordedBy: string;
  recordedAt: string;
  reference: string;
  note?: string;
}

export type CollectionVerificationStatus = 'verified' | 'unverified' | 'held';
export type DistrictCollectionStatus = 'pending' | 'in_progress' | 'completed' | 'blocked';

export interface DistrictCollectionLink {
  id: string;
  code: string;
  companyCollectionId?: string;
  payerId?: string;
  payerName?: string;
  zone: KimironkoZone;
  scheduledDate: string;
  windowStart: string;
  windowEnd: string;
  wasteType: WasteType;
  estimatedKg: number;
  collectedKg: number;
  paymentVerified: CollectionVerificationStatus;
  status: DistrictCollectionStatus;
  driverName: string;
  verifiedBy?: string;
  verifiedAt?: string;
}

export type DistrictReportType =
  | 'payment_summary'
  | 'collection_log'
  | 'overdue_audit'
  | 'zone_analytics';

export interface DistrictReportRecord {
  id: string;
  title: string;
  type: DistrictReportType;
  periodLabel: string;
  generatedBy: string;
  generatedAt: string;
  rowsCount: number;
  totalRevenueRwf: number;
  collectionRatePct: number;
}

export type DistrictNotificationCategory = 'overdue' | 'reminder' | 'system' | 'collection';

export interface DistrictNotification {
  id: string;
  title: string;
  description: string;
  category: DistrictNotificationCategory;
  read: boolean;
  createdAt: string;
  payerId?: string;
  href: string;
}

export interface DistrictSettings {
  districtId: string;
  sectorName: string;
  officerName: string;
  officerEmail: string;
  officerPhone: string;
  residentialFeeRwf: number;
  businessFeeRwf: number;
  gracePeriodDays: number;
  autoHoldOverdue: boolean;
  requirePaymentBeforePickup: boolean;
  smsRemindersEnabled: boolean;
  reminderDayOfMonth: number;
}


import type {
  CollectionVerificationStatus,
  DistrictCollectionStatus,
  DistrictNotificationCategory,
  DistrictReportType,
  KimironkoZone,
  PaymentMethod,
  PaymentStatus,
} from '@/types/district';

export const DEFAULT_DISTRICT_ID = 'dist-gasabo';
export const DEFAULT_DISTRICT_NAME = 'Gasabo';
export const DEFAULT_SECTOR_NAME = 'Kimironko';
export const DEFAULT_OFFICER_NAME = 'Claudine Mukamana';
export const DEFAULT_OFFICER_EMAIL = 'district@wastrica.rw';

export const KIMIRONKO_ZONES: readonly KimironkoZone[] = [
  'Bibare',
  'Kibagabaga',
  'Nyarutarama',
  'Nyagatovu',
  'Kanserege',
];

export const PAYMENT_STATUS_CONFIG: Record<
  PaymentStatus,
  { label: string; color: string; tone: 'green' | 'amber' | 'red' | 'neutral' }
> = {
  paid: { label: 'Paid', color: '#01402E', tone: 'green' },
  partial: { label: 'Partial', color: '#10B981', tone: 'amber' },
  overdue: { label: 'Overdue', color: '#B91C1C', tone: 'red' },
  pending: { label: 'Pending', color: '#94A3B8', tone: 'neutral' },
};

export const COLLECTION_VERIFICATION_CONFIG: Record<
  CollectionVerificationStatus,
  { label: string; color: string; tone: 'green' | 'amber' | 'red' }
> = {
  verified: { label: 'Payment verified', color: '#01402E', tone: 'green' },
  unverified: { label: 'Needs check', color: '#D97706', tone: 'amber' },
  held: { label: 'Held (Overdue)', color: '#DC2626', tone: 'red' },
};

export const DISTRICT_COLLECTION_STATUS_CONFIG: Record<
  DistrictCollectionStatus,
  { label: string; color: string; tone: 'green' | 'blue' | 'amber' | 'red' | 'neutral' }
> = {
  completed: { label: 'Completed', color: '#01402E', tone: 'green' },
  in_progress: { label: 'In progress', color: '#2563EB', tone: 'blue' },
  pending: { label: 'Pending', color: '#D97706', tone: 'amber' },
  blocked: { label: 'Blocked', color: '#DC2626', tone: 'red' },
};

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  'MoMo',
  'Airtel Money',
  'Bank Transfer',
  'Cash',
];

export const REPORT_TYPE_LABELS: Record<DistrictReportType, string> = {
  payment_summary: 'Monthly Payment Summary',
  collection_log: 'District Collection Log',
  overdue_audit: 'Overdue & Hold Audit',
  zone_analytics: 'Zone Performance Analytics',
};

export const NOTIFICATION_CATEGORY_LABELS: Record<DistrictNotificationCategory, string> = {
  overdue: 'Overdue Alert',
  reminder: 'Payment Reminder',
  collection: 'Collection Update',
  system: 'System Notice',
};

export function formatRwf(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} RWF`;
}


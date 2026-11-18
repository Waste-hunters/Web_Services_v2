import type { WasteType } from '@/types/admin';

export type Verification = 'pending' | 'verified' | 'rejected';
export type ListingStatus = 'draft' | 'active' | 'paused' | 'sold_out' | 'expired' | 'closed';
export type InquiryStatus = 'pending' | 'responded' | 'confirmed' | 'declined' | 'withdrawn';
export type SaleStatus = 'scheduled' | 'completed' | 'cancelled';
export type ObligationStatus = 'met' | 'due_soon' | 'at_risk' | 'overdue';
export type OrgRole = 'admin' | 'manager' | 'viewer';
export type MaterialGrade = 'clean' | 'light' | 'mixed';
export type AvailabilityType = 'one_off' | 'weekly' | 'monthly';

export interface Organization {
  id: string;
  name: string;
  type: 'hotel' | 'hospital' | 'factory' | 'office' | 'supermarket' | 'public_office' | 'other';
  rdbLicenseNo: string;
  tin: string;
  districtId: string;
  sector: string;
  address: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  sizeLabel: string;
  verification: Verification;
  rejectionReason?: string;
  payerId?: string;
  marketplaceProfile: {
    displayName: string;
    description: string;
    materials: string[];
    pickupGuidelines: string;
    showContact: boolean;
  };
  targets: {
    monthlyKg: number;
    dailyKg: number;
    recyclingPct: number;
  };
  createdAt: string;
}

export interface WasteEvent {
  id: string;
  orgId: string;
  binId: string;
  locationLabel: string;
  occurredAt: string;
  wasteType: WasteType;
  weightKg: number;
  confidence: number;
  cloudReclassified: boolean;
  modelVersion: string;
  imageKey?: string;
  edgePrediction?: WasteType;
  finalType?: WasteType;
  labelSource?: 'edge' | 'cloud' | 'human';
  inferenceMs?: number;
  hasError?: boolean;
  errorType?: string;
  reportedByOrg?: boolean;
}

export interface MisclassificationReport {
  id: string;
  eventId: string;
  reportedType: WasteType;
  note?: string;
  createdAt: string;
  status?: 'open' | 'confirmed' | 'rejected' | 'needs_info';
  resolvedAt?: string;
}

export interface Listing {
  id: string;
  orgId: string;
  title: string;
  description?: string;
  wasteType: WasteType;
  subtype?: string;
  materialSubtype?: string;
  grade?: MaterialGrade;
  materialGrade?: MaterialGrade;
  contaminationPct?: number;
  packaging?: string;
  volumeKg?: number;
  availableKg?: number;
  availability?: AvailabilityType;
  availabilityType?: AvailabilityType;
  minOrderKg?: number;
  pricePerKgRwf?: number;
  pricePerKg?: number;
  currency?: string;
  negotiable?: boolean;
  pickup?: {
    location?: string;
    days?: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
    from?: string;
    to?: string;
    transport?: 'buyer' | 'seller';
  };
  locationAddress?: string;
  pickupGuidelines?: string;
  pickupHours?: string;
  visibility?: 'verified' | 'selected';
  selectedBuyerIds?: string[];
  status: ListingStatus;
  views?: number;
  photos: string[];
  createdAt: string;
  updatedAt?: string;
  publishedAt?: string;
  expiresAt?: string;
  closeReason?: string;
}

export interface Inquiry {
  id: string;
  listingId: string;
  orgId?: string;
  buyerId: string;
  buyerName: string;
  quantityKg: number;
  offeredPricePerKgRwf: number;
  preferredPickupDate?: string;
  status: InquiryStatus;
  unreadForOrg: boolean;
  unreadForBuyer?: boolean;
  confirmedBy?: 'buyer' | 'organization';
  lastActivityAt?: string;
  linkedPreviousInquiryId?: string;
  pickup?: {
    date?: string;
    window?: string;
    transport?: 'buyer' | 'seller';
  };
  createdAt: string;
  declineReason?: string;
}

export interface InquiryMessage {
  id: string;
  inquiryId: string;
  from: 'buyer' | 'organization' | 'system';
  kind: 'text' | 'offer' | 'counter' | 'accept' | 'decline' | 'system';
  text?: string;
  offer?: {
    quantityKg: number;
    pricePerKgRwf: number;
    pickupDate?: string;
    pickupWindow?: string;
    transport?: 'buyer' | 'seller';
  };
  at: string;
}

export interface Sale {
  id: string;
  orgId?: string;
  inquiryId: string;
  listingId: string;
  buyerId?: string;
  buyerName: string;
  quantityKg: number;
  pricePerKgRwf: number;
  actualKg?: number;
  totalRwf: number;
  pickupAt: string;
  pickupWindow?: string;
  transport?: 'buyer' | 'seller';
  status: SaleStatus;
  completedAt?: string;
  rating?: number;
}

export interface ComplianceFactors {
  diversionScore: number;
  segregationScore: number;
  obligationsScore: number;
  hazardousScore: number;
  totalScore: number;
  band: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk';
}

export interface ComplianceReport {
  id: string;
  orgId: string;
  reportNumber?: string;
  periodStart: string;
  periodEnd: string;
  periodLabel: string;
  periodMonth?: string;
  totalKg: number;
  recyclablePct: number;
  score: number;
  band?: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk';
  status: 'generating' | 'ready' | 'submitted' | 'accepted';
  generatedAt: string;
  submittedAt?: string;
  remaAck?: {
    submissionId: string;
    receivedAt: string;
    officerNotes?: string;
  };
  summary?: {
    totalGeneratedKg: number;
    soldKg: number;
    recycledKg: number;
    compostedKg: number;
    landfilledKg: number;
    hazardousKg: number;
    diversionRatePct: number;
    byType: {
      type: WasteType;
      weightKg: number;
      pct: number;
    }[];
  };
}

export interface Obligation {
  id: string;
  orgId: string;
  title: string;
  reference: string;
  frequency: string;
  dueAt: string;
  status: ObligationStatus;
  evidenceUrl?: string;
}

export interface OrgTeamUser {
  id: string;
  orgId: string;
  name: string;
  email: string;
  role: OrgRole;
  status: 'active' | 'inactive';
  lastLoginAt?: string;
  createdAt: string;
}

export interface OrgNotification {
  id: string;
  orgId: string;
  title: string;
  description: string;
  category: 'inquiry' | 'report' | 'compliance' | 'fee' | 'system';
  createdAt: string;
  read: boolean;
  href?: string;
}

export interface OutcomeBreakdown {
  soldKg: number;
  recycledKg: number;
  compostedKg: number;
  landfilledKg: number;
  hazardousKg: number;
  totalKg: number;
  diversionRatePct: number;
}

export interface WasteTypeBreakdown {
  type: WasteType;
  label: string;
  kg: number;
  sharePct: number;
  color: string;
}

export interface PerformanceInsight {
  id: string;
  type: 'opportunity' | 'risk' | 'achievement' | 'tip';
  title: string;
  description: string;
  evidence?: string;
  estimatedMonthlyImpact?: string;
  impactLabel?: string;
  severity?: 'low' | 'medium' | 'high';
  actionLabel?: string;
  actionUrl?: string;
  actionHref?: string;
  iconName?: 'sparkles' | 'trending-up' | 'scale' | 'alert-triangle' | 'tag';
}

export type InsightItem = PerformanceInsight;


export type Role =
  | 'admin'
  | 'district'
  | 'company'
  | 'organization'
  | 'buyer'
  | 'driver'
  | 'developer';

export type UserStatus = 'active' | 'inactive' | 'suspended';

export type WasteType =
  | 'plastic'
  | 'organic'
  | 'paper'
  | 'metal'
  | 'glass'
  | 'ewaste'
  | 'hazardous';

export type Language = 'en' | 'rw';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface District {
  id: string;
  name: string;
  province: string;
  status: 'active' | 'pending';
  sectors: string[];
  lat: number;
  lng: number;
}

export interface UserActivity {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: UserStatus;
  districtId?: string;
  sector?: string;
  companyId?: string;
  organizationId?: string;
  organizationName?: string;
  orgRole?: 'admin' | 'manager' | 'viewer';
  buyerId?: string;
  buyerCompanyName?: string;
  createdAt: string;
  lastLoginAt?: string;
  mustChangePassword: boolean;
}

export interface CompanyDriver {
  id: string;
  name: string;
  phone: string;
  status: 'available' | 'on_route' | 'off_duty';
  collections: number;
}

export interface CompanyActivity {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

export interface Company {
  id: string;
  name: string;
  registrationNo: string;
  tin?: string;
  description?: string;
  districtId: string;
  sector: string;
  address: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  wasteTypes: WasteType[];
  verification: 'verified' | 'pending' | 'rejected';
  status: 'active' | 'deactivated';
  drivers: number;
  collectionsThisMonth: number;
  collectionsPrevMonth: number;
  collectionsTotal: number;
  onTimeRate: number;
  monthlyCollections: { month: string; count: number }[];
  driverList: CompanyDriver[];
  activities: CompanyActivity[];
  createdAt: string;
}

export interface BinArea {
  id: string;
  name: string;
  districtId: string;
  sector: string;
  status: 'active' | 'inactive';
  lat?: number;
  lng?: number;
  binCount: number;
  description?: string;
  createdAt: string;
}

export interface BinEvent {
  id: string;
  type: 'emptied' | 'reading' | 'offline' | 'online' | 'maintenance';
  message: string;
  fillPct?: number;
  timestamp: string;
}

export interface Bin {
  id: string;
  code: string;
  areaId: string | null;
  orgId?: string;
  wasteType: WasteType;
  capacityL: number;
  fillPct: number;
  online: boolean;
  lastReadingAt: string;
  status: 'active' | 'maintenance' | 'retired';
  note?: string;
  history24h: number[];
  events: BinEvent[];
  createdAt: string;
}

export interface AlertSource {
  kind: 'bin' | 'area' | 'company' | 'user' | 'system';
  id?: string;
  label: string;
}

export interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  type:
    | 'bin_overflow'
    | 'bin_offline'
    | 'company_pending_verification'
    | 'district_portal_pending'
    | 'failed_logins'
    | 'service_degraded'
    | 'org_pending_verification'
    | 'bin_requested'
    | 'org_compliance_at_risk';
  title: string;
  description: string;
  source: AlertSource;
  status: 'open' | 'acknowledged' | 'resolved';
  read: boolean;
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  note?: string;
}

export interface SystemSettings {
  general: {
    systemName: string;
    tagline: string;
    defaultLanguage: Language;
    timezone: string;
    dateFormat: 'dd MMM yyyy' | 'yyyy-MM-dd' | 'dd/MM/yyyy';
    currency: string;
    weightUnit: 'kg' | 'tons';
  };
  security: {
    minPasswordLength: number;
    generatedPasswordLength: number;
    requirePasswordChangeFirstLogin: boolean;
    sessionTimeoutMinutes: 15 | 30 | 60 | 120;
    failedLoginsBeforeLock: number;
    twoFactorEnabled: boolean;
  };
  alerts: {
    warningFillPct: number;
    criticalFillPct: number;
    offlineMinutesThreshold: number;
    channels: {
      inApp: boolean;
      email: boolean;
      sms: boolean;
    };
    digestFrequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
  };
  maps: {
    defaultLat: number;
    defaultLng: number;
    defaultZoom: number;
    markerClustering: boolean;
  };
  appearance: {
    theme: ThemeMode;
    compactDensity: boolean;
    sidebarCollapsedByDefault: boolean;
  };
}

export interface AdminSession {
  backendRole?: string;
  locationId?: string | null;
  emailVerified?: boolean;
  userId: string;
  name: string;
  email: string;
  role: Role;
  companyId?: string;
  companyName?: string;
  districtId?: string;
  sector?: string;
  organizationId?: string;
  organizationName?: string;
  buyerId?: string;
  buyerCompanyName?: string;
  mustChangePassword: boolean;
  rememberMe: boolean;
  signedInAt: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DashboardSummary {
  totalUsers: number;
  userGrowthPct: number;
  activeCompanies: number;
  companiesDelta: number;
  districtPortalsTotal: number;
  districtPortalsActive: number;
  districtPortalsPending: number;
  totalBinAreas: number;
  binAreasDelta: number;
  totalBins: number;
  onlineBins: number;
  offlineBins: number;
  openAlerts: number;
  criticalAlerts: number;
  sparklines: {
    users: number[];
    companies: number[];
    districts: number[];
    areas: number[];
    bins: number[];
    alerts: number[];
  };
  userGrowthSeries: Record<'all' | 'district' | 'company' | 'organization' | 'buyer' | 'driver', { month: string; value: number }[]>;
  newRegistrationsThisWeek: number;
  weeklyGrowthPct: number;
  usersByRole: {
    role: 'district' | 'company' | 'organization' | 'driver' | 'buyer' | 'other';
    count: number;
    share: number;
    color: string;
  }[];
  topDistrictsByAreas: {
    districtId: string;
    districtName: string;
    areaCount: number;
    binCount: number;
  }[];
  latestOpenAlerts: Alert[];
}


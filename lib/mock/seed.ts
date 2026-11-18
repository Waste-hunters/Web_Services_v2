export { simulateNetwork } from '@/lib/api/client';
import {
  ALL_WASTE_TYPES,
  BIN_CAPACITIES_L,
  RWANDA_DISTRICTS,
} from '@/lib/constants/admin';
import type {
  Alert,
  Bin,
  BinArea,
  BinEvent,
  Company,
  CompanyActivity,
  CompanyDriver,
  District,
  Role,
  SystemSettings,
  User,
  UserStatus,
  WasteType,
} from '@/types/admin';
import type {
  CollectionRoute,
  CompanyCollection,
  CompanyDriverProfile,
  CompanyNotification,
  DriverShift,
  WasteHotspot,
} from '@/types/company';
import type {
  DistrictCollectionLink,
  DistrictNotification,
  DistrictPayer,
  DistrictPayment,
  DistrictReportRecord,
  DistrictSettings,
} from '@/types/district';
import { createCompanySeedSlices } from './companySeed';
import { createDistrictSeedSlices } from './districtSeed';
import { createOrganizationSeedSlices, UMUTUZO_ORG_ID } from './organizationSeed';
import { createBuyerSeedSlices } from './buyerSeed';
import { createDeveloperSeedSlices } from './developerSeed';
import type { Buyer, SellerRating, BuyerNotification } from '@/types/buyer';
import type {
  DeveloperModelVersion,
  DeveloperTrainingJob,
  DeveloperErrorIssue,
  DeveloperService,
  DeveloperIncident,
  DeveloperIntegration,
  DeveloperEndpoint,
  DeveloperWebhook,
} from '@/types/developer';
import type {
  Organization,
  WasteEvent,
  MisclassificationReport,
  Listing,
  Inquiry,
  InquiryMessage,
  Sale,
  ComplianceReport,
  Obligation,
  OrgTeamUser,
  OrgNotification,
  OutcomeBreakdown,
} from '@/types/organization';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES = [
  'Eric', 'Jean', 'Marie', 'Alice', 'Patrick', 'Grace', 'Claude', 'Chantal',
  'Emmanuel', 'Claudine', 'Innocent', 'Diane', 'Olivier', 'Sandrine', 'Fabrice',
  'Solange', 'Theogene', 'Jeanne', 'Bosco', 'Esperance', 'David', 'Vestine',
  'Pacifique', 'Josiane', 'Cedric', 'Aline', 'Samuel', 'Beata', 'Kevin', 'Nadia',
];

const LAST_NAMES = [
  'Mugisha', 'Uwimana', 'Niyonzima', 'Ingabire', 'Habimana', 'Mukamana',
  'Nshuti', 'Iradukunda', 'Kamanzi', 'Umutoni', 'Bizimana', 'Hakizimana',
  'Tuyisenge', 'Ndayishimiye', 'Mukeshimana', 'Nkusi', 'Nkurunziza', 'Uwase',
  'Kayitesi', 'Nsengimana', 'Rugamba', 'Twahirwa', 'Gasana', 'Kalisa',
];

const INVENTED_COMPANY_PREFIXES = [
  'Umucyo', 'Kigali Green', 'Isuku', 'Nyungwe Eco', 'Muhazi Clean', 'Akagera Waste',
  'Karisimbi Loop', 'Ubwiza', 'Impala', 'Rwanda Circular', 'Intare', 'Inkingi',
  'Amahoro Eco', 'Urwego Clean', 'Virunga', 'Kivu Loop', 'Rusizi Green', 'Huye Eco',
  'Musanze Clean', 'Rwamagana Cycle', 'Bugesera Care', 'Gisozi', 'Nyarugenge Eco',
  'Gasabo Loop', 'Kicukiro Green', 'Umutara', 'Nyabarongo', 'Mukungwa', 'Rubavu Clean',
  'Kayonza Eco', 'Nyanza Clean', 'Kamonyi Loop', 'Muhanga Green', 'Rulindo',
  'Gicumbi Clean', 'Karongi Eco', 'Ngoma Green', 'Kirehe Loop', 'Nyagatare Care',
  'Gatsibo Eco', 'Burera Clean',
];

const COMPANY_SUFFIXES = [
  'Collectors Ltd', 'Waste Solutions', 'Environmental Services', 'Recycling Co.',
  'Sanitation Ltd', 'Resource Recovery',
];

const ORG_NAMES = [
  'Horizon View Lodge', 'Ubumwe Medical Center', 'Kigali Heights Complex',
  'Nyarutarama International Academy', 'Muhazi Lakeside Resort', 'Amahoro Polytech',
  'Gisenyi Heritage Suites', 'Rwanda Craft Textiles', 'Inyange Agro Processing',
  'Kacyiru Civic Center', 'Huye Teaching Clinic', 'Musanze Mountain Inn',
];

const AREA_SUFFIXES = [
  'Market Hub', 'Commercial Zone', 'Residential Block A', 'Transit Terminal',
  'Business Park', 'Civic Square', 'Industrial Strip', 'Community Center',
  'Health Post', 'School Precinct', 'Hillside Terrace', 'Greenway Station',
];

// Anchor date keeps deterministic timestamps realistic relative to current seed year 2025/2026
const BASE_ANCHOR_MS = new Date('2026-11-10T10:00:00.000Z').getTime();

function isoMinusMinutes(minutes: number): string {
  return new Date(BASE_ANCHOR_MS - minutes * 60_000).toISOString();
}

function isoMinusHours(hours: number): string {
  return new Date(BASE_ANCHOR_MS - hours * 3_600_000).toISOString();
}

function isoMinusDays(days: number): string {
  return new Date(BASE_ANCHOR_MS - days * 86_400_000).toISOString();
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export interface MockDatabase {
  districts: District[];
  users: User[];
  companies: Company[];
  areas: BinArea[];
  bins: Bin[];
  alerts: Alert[];
  settings: SystemSettings;
  userGrowthSeries: Record<
    'all' | 'district' | 'company' | 'organization' | 'buyer' | 'driver',
    { month: string; value: number }[]
  >;
  companyDrivers: CompanyDriverProfile[];
  companyCollections: CompanyCollection[];
  companyRoutes: CollectionRoute[];
  companyHotspots: WasteHotspot[];
  companyShifts: DriverShift[];
  companyNotifications: CompanyNotification[];
  districtPayers: DistrictPayer[];
  districtPayments: DistrictPayment[];
  districtCollections: DistrictCollectionLink[];
  districtReports: DistrictReportRecord[];
  districtNotifications: DistrictNotification[];
  districtSettings: DistrictSettings;
  organizations: Organization[];
  orgWasteEvents: WasteEvent[];
  orgMisclassifications: MisclassificationReport[];
  orgListings: Listing[];
  orgInquiries: Inquiry[];
  orgInquiryMessages: InquiryMessage[];
  orgSales: Sale[];
  orgComplianceReports: ComplianceReport[];
  orgObligations: Obligation[];
  orgTeamUsers: OrgTeamUser[];
  orgNotifications: OrgNotification[];
  orgOutcomes: Record<string, OutcomeBreakdown>;
  buyers: Buyer[];
  sellerRatings: SellerRating[];
  buyerNotifications: BuyerNotification[];
  developerModels: DeveloperModelVersion[];
  developerTrainingJobs: DeveloperTrainingJob[];
  developerErrorIssues: DeveloperErrorIssue[];
  developerServices: DeveloperService[];
  developerIncidents: DeveloperIncident[];
  developerIntegrations: DeveloperIntegration[];
  developerEndpoints: DeveloperEndpoint[];
  developerWebhooks: DeveloperWebhook[];
}

export const DEFAULT_SETTINGS: SystemSettings = {
  general: {
    systemName: 'Wastrica Admin Portal',
    tagline: 'Know your waste, grow your value.',
    defaultLanguage: 'en',
    timezone: 'Africa/Kigali',
    dateFormat: 'dd MMM yyyy',
    currency: 'RWF',
    weightUnit: 'kg',
  },
  security: {
    minPasswordLength: 10,
    generatedPasswordLength: 12,
    requirePasswordChangeFirstLogin: true,
    sessionTimeoutMinutes: 60,
    failedLoginsBeforeLock: 5,
    twoFactorEnabled: false,
  },
  alerts: {
    warningFillPct: 80,
    criticalFillPct: 95,
    offlineMinutesThreshold: 30,
    channels: {
      inApp: true,
      email: true,
      sms: false,
    },
    digestFrequency: 'daily',
  },
  maps: {
    defaultLat: -1.9403,
    defaultLng: 29.8739,
    defaultZoom: 8,
    markerClustering: true,
  },
  appearance: {
    theme: 'light',
    compactDensity: false,
    sidebarCollapsedByDefault: false,
  },
};

export function createSeedDatabase(): MockDatabase {
  const rng = mulberry32(2025);
  const districts: District[] = RWANDA_DISTRICTS.map((d) => ({ ...d, sectors: [...d.sectors] }));

  // 1. Seed 41 companies (36 verified+active, 3 pending+active, 2 verified+deactivated)
  const companies: Company[] = [];
  for (let i = 0; i < 41; i += 1) {
    const district = districts[i < 12 ? i % 3 : i % districts.length];
    const sector = pick(rng, district.sectors);
    const prefix = INVENTED_COMPANY_PREFIXES[i % INVENTED_COMPANY_PREFIXES.length];
    const suffix = COMPANY_SUFFIXES[i % COMPANY_SUFFIXES.length];
    const name = `${prefix} ${suffix}`;
    const contactName = `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
    const slug = prefix.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const verification: Company['verification'] =
      i >= 36 && i < 39 ? 'pending' : 'verified';
    const status: Company['status'] = i >= 39 ? 'deactivated' : 'active';
    const typeCount = 1 + Math.floor(rng() * 4);
    const wasteTypes: WasteType[] = [];
    for (let t = 0; t < typeCount; t += 1) {
      const candidate = pick(rng, ALL_WASTE_TYPES);
      if (!wasteTypes.includes(candidate)) wasteTypes.push(candidate);
    }
    const driversCount = status === 'deactivated' ? 2 : 4 + Math.floor(rng() * 14);
    const collectionsThisMonth =
      status === 'deactivated' ? 0 : 32 + Math.floor(rng() * 165);
    const collectionsPrevMonth =
      status === 'deactivated'
        ? 18
        : Math.max(12, collectionsThisMonth + Math.floor((rng() - 0.45) * 30));
    const collectionsTotal = collectionsThisMonth * (6 + Math.floor(rng() * 14));
    const onTimeRate = Math.round(78 + rng() * 21);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const monthlyCollections = months.map((month, idx) => ({
      month,
      count: Math.max(
        10,
        Math.round(collectionsThisMonth * (0.68 + idx * 0.06 + (rng() - 0.5) * 0.14))
      ),
    }));

    const driverList: CompanyDriver[] = Array.from(
      { length: Math.min(driversCount, 8) },
      (_, dIdx) => ({
        id: `drv-${i + 1}-${dIdx + 1}`,
        name: `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`,
        phone: `+250 78${Math.floor(1 + rng() * 8)} ${String(
          Math.floor(100 + rng() * 899)
        )} ${String(Math.floor(100 + rng() * 899))}`,
        status: dIdx % 3 === 0 ? 'on_route' : dIdx % 4 === 3 ? 'off_duty' : 'available',
        collections: 18 + Math.floor(rng() * 90),
      })
    );

    const activities: CompanyActivity[] = [
      {
        id: `act-${i + 1}-1`,
        title: 'Monthly route manifest synced',
        description: `${collectionsThisMonth} scheduled pickups logged in ${district.name}`,
        timestamp: isoMinusHours(4 + i * 2),
      },
      {
        id: `act-${i + 1}-2`,
        title: 'Driver shift completed',
        description: `${driverList[0]?.name ?? 'Lead driver'} completed ${sector} zone`,
        timestamp: isoMinusDays(1 + (i % 4)),
      },
      {
        id: `act-${i + 1}-3`,
        title:
          verification === 'pending'
            ? 'Submitted RDB compliance documents'
            : 'Compliance inspection passed',
        description: `RDB Reg ${`RDB-WC-2024-${1040 + i}`}`,
        timestamp: isoMinusDays(5 + (i % 10)),
      },
    ];

    companies.push({
      id: `comp-${String(i + 1).padStart(3, '0')}`,
      name,
      registrationNo: `RDB-WC-${2022 + (i % 4)}-${1040 + i}`,
      tin: `10${String(4120800 + i * 137)}`,
      description: `Licensed waste collection operator serving ${sector} and neighboring sectors in ${district.name}.`,
      districtId: district.id,
      sector,
      address: `KN ${12 + i} Ave, ${sector}`,
      contactName,
      contactEmail: `ops@${slug}${i}.rw`,
      contactPhone: `+250 78${Math.floor(1 + rng() * 8)} ${String(
        Math.floor(100 + rng() * 899)
      )} ${String(Math.floor(100 + rng() * 899))}`,
      wasteTypes,
      verification,
      status,
      drivers: driversCount,
      collectionsThisMonth,
      collectionsPrevMonth,
      collectionsTotal,
      onTimeRate,
      monthlyCollections,
      driverList,
      activities,
      createdAt: isoMinusDays(18 + i * 7),
    });
  }

  // 2. Seed 1,248 users with exact role & status totals
  // Role breakdown: district 356, company 288, organization 242, driver 186, buyer 128, other 48 (12 admin + 36 developer)
  // Status breakdown: 1102 active, 96 inactive, 50 suspended
  const rolePool: Role[] = [
    ...Array<Role>(12).fill('admin'),
    ...Array<Role>(356).fill('district'),
    ...Array<Role>(288).fill('company'),
    ...Array<Role>(242).fill('organization'),
    ...Array<Role>(186).fill('driver'),
    ...Array<Role>(128).fill('buyer'),
    ...Array<Role>(36).fill('developer'),
  ];

  // Shuffle non-admin slots deterministically while keeping index 0 as Eric Mugisha
  for (let i = rolePool.length - 1; i > 1; i -= 1) {
    const j = 1 + Math.floor(rng() * i);
    [rolePool[i], rolePool[j]] = [rolePool[j], rolePool[i]];
  }

  const statusPool: UserStatus[] = [
    ...Array<UserStatus>(1102).fill('active'),
    ...Array<UserStatus>(96).fill('inactive'),
    ...Array<UserStatus>(50).fill('suspended'),
  ];
  for (let i = statusPool.length - 1; i > 1; i -= 1) {
    const j = 1 + Math.floor(rng() * i);
    [statusPool[i], statusPool[j]] = [statusPool[j], statusPool[i]];
  }

  const users: User[] = rolePool.map((role, idx) => {
    if (idx === 0) {
      return {
        id: 'usr-0001',
        name: 'Eric Mugisha',
        email: 'admin@wastrica.rw',
        phone: '+250 788 120 450',
        role: 'admin',
        status: 'active',
        createdAt: isoMinusDays(320),
        lastLoginAt: isoMinusMinutes(14),
        mustChangePassword: false,
      };
    }

    const first = FIRST_NAMES[(idx + Math.floor(rng() * 5)) % FIRST_NAMES.length];
    const last = LAST_NAMES[(idx * 3 + Math.floor(rng() * 7)) % LAST_NAMES.length];
    const name = `${first} ${last}`;
    const emailSlug = `${first.toLowerCase()}.${last.toLowerCase()}.${idx}`;
    const district = districts[idx % districts.length];
    const sector = district.sectors[idx % district.sectors.length];
    const company = companies[idx % companies.length];
    const status = statusPool[idx];

    return {
      id: `usr-${String(idx + 1).padStart(4, '0')}`,
      name,
      email:
        idx === 1
          ? 'pending.admin@wastrica.rw'
          : `${emailSlug}@${role === 'district' ? `${district.name.toLowerCase()}.gov.rw` : 'wastrica.rw'}`,
      phone: `+250 78${(idx % 8) + 1} ${String(100 + ((idx * 37) % 900))} ${String(
        100 + ((idx * 73) % 900)
      )}`,
      role,
      status,
      districtId: role === 'district' ? district.id : undefined,
      sector: role === 'district' ? sector : undefined,
      companyId: role === 'company' || role === 'driver' ? company.id : undefined,
      organizationName:
        role === 'organization' ? ORG_NAMES[idx % ORG_NAMES.length] : undefined,
      createdAt: isoMinusDays(1 + Math.floor(rng() * 300)),
      lastLoginAt:
        status === 'inactive' && idx % 3 === 0
          ? undefined
          : isoMinusHours(1 + Math.floor(rng() * 720)),
      mustChangePassword: idx === 1,
    };
  });

  // 3. Seed 214 bin areas (201 active, 13 inactive) across all 30 districts
  const areaDistrictAssignments: District[] = [];
  // Ensure every single one of the 30 districts has at least 3 areas, weighted higher for Kigali & major cities
  for (const d of districts) {
    areaDistrictAssignments.push(d);
  }
  const topUrbanIds = [
    'dist-gasabo', 'dist-kicukiro', 'dist-nyarugenge', 'dist-musanze',
    'dist-huye', 'dist-rubavu', 'dist-rwamagana', 'dist-muhanga',
  ];
  while (areaDistrictAssignments.length < 214) {
    const i = areaDistrictAssignments.length;
    if (i < 130) {
      const id = topUrbanIds[i % topUrbanIds.length];
      const found = districts.find((d) => d.id === id) ?? districts[0];
      areaDistrictAssignments.push(found);
    } else {
      areaDistrictAssignments.push(districts[i % districts.length]);
    }
  }

  const areas: BinArea[] = areaDistrictAssignments.map((district, idx) => {
    const sector = district.sectors[idx % district.sectors.length];
    const suffix = AREA_SUFFIXES[idx % AREA_SUFFIXES.length];
    const status: BinArea['status'] = idx >= 201 ? 'inactive' : 'active';
    const jitterLat = (rng() - 0.5) * 0.07;
    const jitterLng = (rng() - 0.5) * 0.07;
    return {
      id: `area-${String(idx + 1).padStart(3, '0')}`,
      name: idx === 0 ? 'Kimironko Market' : idx === 1 ? 'Nyamirambo Hub' : `${sector} ${suffix}`,
      districtId: district.id,
      sector,
      status,
      lat: Number((district.lat + jitterLat).toFixed(5)),
      lng: Number((district.lng + jitterLng).toFixed(5)),
      binCount: 0, // computed right after bins are generated
      description: `Managed waste collection zone in ${sector}, ${district.name} District.`,
      createdAt: isoMinusDays(5 + Math.floor(rng() * 240)),
    };
  });

  // 4. Seed 1,962 bins (1,874 online, 88 offline; 41 with fillPct >= 90)
  const onlineFlags: boolean[] = [
    ...Array<boolean>(1874).fill(true),
    ...Array<boolean>(88).fill(false),
  ];
  for (let i = onlineFlags.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [onlineFlags[i], onlineFlags[j]] = [onlineFlags[j], onlineFlags[i]];
  }

  const bins: Bin[] = [];
  for (let i = 0; i < 1962; i += 1) {
    const area = areas[i % areas.length];
    const sectorCode = area.sector.slice(0, 3).toUpperCase();
    const isCriticalFill = i < 41;
    const fillPct =
      i === 0
        ? 98
        : isCriticalFill
          ? 90 + Math.floor(rng() * 10)
          : Math.floor(rng() * 88);
    const online = i === 0 ? true : i >= 1 && i <= 12 ? false : onlineFlags[i];
    const status: Bin['status'] =
      !online && i % 4 === 0 ? 'maintenance' : i > 1954 ? 'retired' : 'active';
    const wasteType = ALL_WASTE_TYPES[i % ALL_WASTE_TYPES.length];
    const capacityL = BIN_CAPACITIES_L[i % BIN_CAPACITIES_L.length];

    const history24h = Array.from({ length: 12 }, (_, h) => {
      const base = Math.max(5, fillPct - (11 - h) * 4 + Math.round((rng() - 0.5) * 8));
      return Math.min(100, Math.max(0, h === 11 ? fillPct : base));
    });

    const events: BinEvent[] = [
      {
        id: `ev-${i + 1}-1`,
        type: online ? 'reading' : 'offline',
        message: online
          ? `Sensor telemetry reported ${fillPct}% fill`
          : 'Gateway signal lost; bin marked offline',
        fillPct,
        timestamp: isoMinusMinutes(online ? 5 + (i % 45) : 45 + (i % 180)),
      },
      {
        id: `ev-${i + 1}-2`,
        type: 'reading',
        message: `Routine check — ${Math.max(0, fillPct - 11)}% fill`,
        fillPct: Math.max(0, fillPct - 11),
        timestamp: isoMinusHours(4),
      },
      {
        id: `ev-${i + 1}-3`,
        type: 'emptied',
        message: `Collection truck emptied ${capacityL}L bin`,
        fillPct: 4,
        timestamp: isoMinusDays(1),
      },
      {
        id: `ev-${i + 1}-4`,
        type: 'online',
        message: 'IoT ultrasonic sensor heartbeat healthy',
        timestamp: isoMinusDays(2),
      },
      {
        id: `ev-${i + 1}-5`,
        type: 'reading',
        message: 'Daily calibration completed',
        timestamp: isoMinusDays(3),
      },
    ];

    bins.push({
      id: `bin-${String(i + 1).padStart(4, '0')}`,
      code: `BIN-${sectorCode}-${String(i + 1).padStart(4, '0')}`,
      areaId: area.id,
      wasteType,
      capacityL,
      fillPct,
      online,
      lastReadingAt: online
        ? isoMinusMinutes(2 + (i % 25))
        : isoMinusHours(2 + (i % 18)),
      status,
      note:
        i === 0
          ? 'Main produce lane entrance, high daily throughput'
          : `Placed near ${area.sector} main collection point`,
      history24h,
      events,
      createdAt: isoMinusDays(10 + Math.floor(rng() * 200)),
    });
  }

  // Recompute area.binCount from bins
  const countsByArea = new Map<string, number>();
  for (const bin of bins) {
    if (bin.areaId) {
      countsByArea.set(bin.areaId, (countsByArea.get(bin.areaId) ?? 0) + 1);
    }
  }
  for (const area of areas) {
    area.binCount = countsByArea.get(area.id) ?? 0;
  }

  // 5. Seed 25 alerts: 7 open (exact Section 6.6) + 18 acknowledged/resolved
  const pendingCompany = companies.find((c) => c.verification === 'pending') ?? companies[36];
  const secondPendingCompany =
    companies.filter((c) => c.verification === 'pending')[1] ?? companies[37];
  const pendingDistrict = districts.find((d) => d.status === 'pending') ?? districts[8];
  const districtUser = users.find((u) => u.role === 'district') ?? users[2];

  const openAlerts: Alert[] = [
    {
      id: 'alt-001',
      severity: 'critical',
      type: 'bin_overflow',
      title: 'Bin overflow at 98% in Kimironko',
      description: `${bins[0].code} at Kimironko Market reached 98% capacity and requires immediate pickup.`,
      source: { kind: 'bin', id: bins[0].id, label: bins[0].code },
      status: 'open',
      read: false,
      createdAt: isoMinusMinutes(18),
    },
    {
      id: 'alt-002',
      severity: 'critical',
      type: 'bin_offline',
      title: '12 bins offline in Nyamirambo after gateway loss',
      description: 'LoRaWAN gateway NYA-GW-03 stopped transmitting telemetry 42 minutes ago.',
      source: { kind: 'area', id: areas[1].id, label: areas[1].name },
      status: 'open',
      read: false,
      createdAt: isoMinusMinutes(42),
    },
    {
      id: 'alt-003',
      severity: 'critical',
      type: 'failed_logins',
      title: 'Repeated failed logins on a district account',
      description: `7 consecutive failed sign-in attempts detected for ${districtUser.email}.`,
      source: { kind: 'user', id: districtUser.id, label: districtUser.name },
      status: 'open',
      read: false,
      createdAt: isoMinusHours(2),
    },
    {
      id: 'alt-004',
      severity: 'warning',
      type: 'company_pending_verification',
      title: 'Company awaiting verification for over 72 hours',
      description: `${pendingCompany.name} submitted RDB registration documents 4 days ago.`,
      source: { kind: 'company', id: pendingCompany.id, label: pendingCompany.name },
      status: 'open',
      read: false,
      createdAt: isoMinusHours(5),
    },
    {
      id: 'alt-005',
      severity: 'warning',
      type: 'district_portal_pending',
      title: 'District portal pending activation for 5 days',
      description: `${pendingDistrict.name} District portal onboarding checklist is awaiting admin review.`,
      source: { kind: 'area', id: areas[10].id, label: `${pendingDistrict.name} District` },
      status: 'open',
      read: false,
      createdAt: isoMinusHours(9),
    },
    {
      id: 'alt-006',
      severity: 'info',
      type: 'company_pending_verification',
      title: 'New company registered',
      description: `${secondPendingCompany.name} completed onboarding profile and awaits verification.`,
      source: {
        kind: 'company',
        id: secondPendingCompany.id,
        label: secondPendingCompany.name,
      },
      status: 'open',
      read: false,
      createdAt: isoMinusHours(14),
    },
    {
      id: 'alt-007',
      severity: 'info',
      type: 'service_degraded',
      title: 'Scheduled maintenance notice',
      description: 'Telemetry ingestion cluster maintenance scheduled for Sunday 02:00–03:00 CAT.',
      source: { kind: 'system', label: 'Telemetry Core' },
      status: 'open',
      read: false,
      createdAt: isoMinusDays(1),
    },
  ];

  const historicalAlerts: Alert[] = Array.from({ length: 18 }, (_, i) => {
    const resolved = i < 12;
    const resolvedToday = i < 4;
    const severities: Alert['severity'][] = ['critical', 'warning', 'info'];
    const types: Alert['type'][] = [
      'bin_overflow',
      'bin_offline',
      'company_pending_verification',
      'district_portal_pending',
      'failed_logins',
      'service_degraded',
    ];
    const targetBin = bins[(i + 15) * 11];
    return {
      id: `alt-${String(i + 8).padStart(3, '0')}`,
      severity: severities[i % severities.length],
      type: types[i % types.length],
      title:
        i % 3 === 0
          ? `High fill threshold cleared on ${targetBin.code}`
          : i % 3 === 1
            ? `Gateway reconnected in ${districts[(i + 2) % districts.length].name}`
            : `Company compliance review completed`,
      description: `Automated audit record for operational alert #${i + 8}.`,
      source: { kind: 'bin', id: targetBin.id, label: targetBin.code },
      status: resolved ? 'resolved' : 'acknowledged',
      read: true,
      createdAt: isoMinusDays(resolvedToday ? 0 : 1 + (i % 10)),
      acknowledgedAt: isoMinusHours(resolvedToday ? 3 : 24 + i * 2),
      acknowledgedBy: 'Eric Mugisha',
      resolvedAt: resolved ? isoMinusHours(resolvedToday ? 1 + (i % 2) : 20 + i * 2) : undefined,
      resolvedBy: resolved ? 'Eric Mugisha' : undefined,
      note: resolved ? 'Verified collection truck dispatch and confirmed sensor reset.' : 'Assigned to regional supervisor.',
    };
  });

  // 6. User growth series (exact seed for All: 604, 688, 812, 866, 982, 1148)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const allSeries = [604, 688, 812, 866, 982, 1148];
  const scaleRoleSeries = (share: number) =>
    months.map((month, idx) => ({
      month,
      value: Math.round(allSeries[idx] * share),
    }));

  const userGrowthSeries: MockDatabase['userGrowthSeries'] = {
    all: months.map((month, idx) => ({ month, value: allSeries[idx] })),
    district: scaleRoleSeries(356 / 1248),
    company: scaleRoleSeries(288 / 1248),
    organization: scaleRoleSeries(242 / 1248),
    buyer: scaleRoleSeries(128 / 1248),
    driver: scaleRoleSeries(186 / 1248),
  };

  // Ensure primary demo company (comp-002) matches Kigali Green Collect Ltd
  const kigaliGreen = companies.find((c) => c.id === 'comp-002');
  if (kigaliGreen) {
    kigaliGreen.name = 'Kigali Green Collect Ltd';
    kigaliGreen.districtId = 'dist-gasabo';
    kigaliGreen.sector = 'Kimironko';
    kigaliGreen.contactName = 'Aline Uwase';
    kigaliGreen.contactEmail = 'company@wastrica.rw';
    kigaliGreen.contactPhone = '+250 788 412 900';
    kigaliGreen.verification = 'verified';
    kigaliGreen.status = 'active';
    kigaliGreen.drivers = 24;
    kigaliGreen.onTimeRate = 92;
  }

  const companySlices = createCompanySeedSlices(areas, bins);
  const districtSlices = createDistrictSeedSlices(companySlices.companyCollections);
  const orgSlices = createOrganizationSeedSlices();
  const buyerSlices = createBuyerSeedSlices();
  const developerSlices = createDeveloperSeedSlices();

  // Combine organizations so all 42 verified sellers are present
  const orgMap = new Map<string, Organization>();
  for (const org of orgSlices.organizations) orgMap.set(org.id, org);
  for (const org of buyerSlices.verifiedOrganizations) orgMap.set(org.id, org);
  const combinedOrganizations = Array.from(orgMap.values());

  // Assign 5 smart bins to primary seed organization (Umutuzo Grand Hotel)
  bins.slice(0, 5).forEach((b) => {
    b.orgId = UMUTUZO_ORG_ID;
  });

  // Seed developer, organization & buyer demo accounts in users list
  users.unshift(
    {
      id: 'usr-dev-001',
      name: 'Didier Habimana',
      email: 'developer@wastrica.rw',
      phone: '+250 788 889 900',
      role: 'developer',
      status: 'active',
      districtId: 'dist-gasabo',
      sector: 'Kacyiru',
      createdAt: isoMinusDays(350),
      mustChangePassword: false,
    },
    {
      id: 'usr-buyer-001',
      name: 'Jean Paul Nkurunziza',
      email: 'buyer@wastrica.rw',
      phone: '+250 788 345 678',
      role: 'buyer',
      status: 'active',
      districtId: 'dist-gasabo',
      sector: 'Gisozi',
      buyerId: 'byr-001',
      buyerCompanyName: 'Isoko Recycling Ltd',
      createdAt: isoMinusDays(280),
      mustChangePassword: false,
    },
    {
      id: 'usr-buyer-002',
      name: 'Diane Uwase',
      email: 'newbuyer@wastrica.rw',
      phone: '+250 788 654 321',
      role: 'buyer',
      status: 'active',
      districtId: 'dist-kicukiro',
      sector: 'Gikondo',
      buyerId: 'byr-002',
      buyerCompanyName: 'EcoPlast Rwanda Ltd',
      createdAt: isoMinusDays(3),
      mustChangePassword: false,
    },
    {
      id: 'usr-org-001',
      name: 'Amina Ingabire',
      email: 'organization@wastrica.rw',
      phone: '+250 788 123 456',
      role: 'organization',
      status: 'active',
      districtId: 'dist-gasabo',
      sector: 'Kimironko',
      organizationId: UMUTUZO_ORG_ID,
      organizationName: 'Umutuzo Grand Hotel',
      orgRole: 'admin',
      createdAt: isoMinusDays(300),
      lastLoginAt: isoMinusMinutes(5),
      mustChangePassword: false,
    },
    {
      id: 'usr-org-pending',
      name: 'Jean Bosco Nshimiyimana',
      email: 'neworg@wastrica.rw',
      phone: '+250 788 990 011',
      role: 'organization',
      status: 'active',
      districtId: 'dist-gasabo',
      sector: 'Remera',
      organizationId: 'org-pending-001',
      organizationName: 'Kigali Logistics Hub Ltd',
      orgRole: 'admin',
      createdAt: isoMinusDays(2),
      mustChangePassword: false,
    }
  );

  return {
    districts,
    users,
    companies,
    areas,
    bins,
    alerts: [...openAlerts, ...historicalAlerts],
    settings: structuredClone(DEFAULT_SETTINGS),
    userGrowthSeries,
    ...companySlices,
    ...districtSlices,
    ...orgSlices,
    organizations: combinedOrganizations,
    orgListings: buyerSlices.buyerListings,
    orgInquiries: buyerSlices.buyerInquiries,
    orgInquiryMessages: buyerSlices.buyerInquiryMessages,
    orgSales: buyerSlices.buyerSales,
    buyers: buyerSlices.buyers,
    sellerRatings: buyerSlices.sellerRatings,
    buyerNotifications: buyerSlices.buyerNotifications,
    ...developerSlices,
  };
}


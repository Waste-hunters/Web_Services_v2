import { ALL_WASTE_TYPES, DISTRICT_MAP } from '@/lib/constants/admin';
import {
  COMPANY_SERVICE_DISTRICT_IDS,
  DAYS_OF_WEEK,
  DEFAULT_COMPANY_ID,
  VEHICLE_TYPE_CONFIG,
} from '@/lib/constants/company';
import type { Bin, BinArea, WasteType } from '@/types/admin';
import type {
  CollectionRoute,
  CompanyCollection,
  CompanyDriverProfile,
  CompanyDriverStatus,
  CompanyNotification,
  DayOfWeek,
  DriverShift,
  RouteStop,
  ShiftType,
  VehicleType,
  WasteHotspot,
} from '@/types/company';

export interface CompanySeedSlices {
  companyDrivers: CompanyDriverProfile[];
  companyCollections: CompanyCollection[];
  companyRoutes: CollectionRoute[];
  companyHotspots: WasteHotspot[];
  companyShifts: DriverShift[];
  companyNotifications: CompanyNotification[];
}

function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toIsoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.min(23, n))).padStart(2, '0');
}

const DRIVER_NAMES: readonly string[] = [
  'Jean Bosco Mugabo',
  'Patrick Nkusi',
  'Marie Claire Uwase',
  'Eric Habimana',
  'Emmanuel Niyonzima',
  'Claude Tuyisenge',
  'Olivier Kamanzi',
  'Chantal Mukamana',
  'Innocent Bizimana',
  'Diane Ingabire',
  'Theogene Hakizimana',
  'Sandrine Umutoni',
  'Fabrice Ndayishimiye',
  'Jeanne Kayitesi',
  'Pacifique Nsengimana',
  'Vestine Uwimana',
  'Cedric Twahirwa',
  'Josiane Nkurunziza',
  'Samuel Gasana',
  'Beata Mukeshimana',
  'David Rugamba',
  'Grace Iradukunda',
  'Kevin Kalisa',
  'Solange Nyirahabimana',
];

const VEHICLE_PLATES: readonly string[] = [
  'RAD 104 A', 'RAD 218 B', 'RAE 309 C', 'RAE 442 D', 'RAF 517 E', 'RAF 603 F',
  'RAG 712 G', 'RAG 845 H', 'RAH 190 J', 'RAH 274 K', 'RAD 581 L', 'RAE 632 M',
  'RAF 749 N', 'RAG 815 P', 'RAH 902 Q', 'RAD 338 R', 'RAE 467 S', 'RAF 591 T',
  'RAG 624 U', 'RAH 705 V', 'RAD 882 W', 'RAE 914 X', 'RAF 156 Y', 'RAG 289 Z',
];

const VEHICLE_TYPES: readonly VehicleType[] = [
  'truck', 'truck', 'pickup', 'truck', 'tricycle', 'truck',
  'pickup', 'truck', 'tricycle', 'handcart', 'truck', 'pickup',
  'truck', 'tricycle', 'pickup', 'handcart', 'truck', 'pickup',
  'tricycle', 'handcart', 'truck', 'pickup', 'tricycle', 'pickup',
];

const HOTSPOT_DEFS: ReadonlyArray<{
  areaName: string;
  districtId: string;
  sector: string;
  severity: 'high' | 'medium';
  avgFillPct: number;
  overflows7d: number;
  lat: number;
  lng: number;
}> = [
  {
    areaName: 'Kimironko Market',
    districtId: 'dist-gasabo',
    sector: 'Kimironko',
    severity: 'high',
    avgFillPct: 98,
    overflows7d: 4,
    lat: -1.9296,
    lng: 30.1258,
  },
  {
    areaName: 'Nyabugogo Bus Park',
    districtId: 'dist-nyarugenge',
    sector: 'Kimisagara',
    severity: 'high',
    avgFillPct: 96,
    overflows7d: 3,
    lat: -1.9394,
    lng: 30.0442,
  },
  {
    areaName: 'Remera Taxi Park',
    districtId: 'dist-gasabo',
    sector: 'Remera',
    severity: 'medium',
    avgFillPct: 91,
    overflows7d: 2,
    lat: -1.9562,
    lng: 30.1165,
  },
  {
    areaName: 'Gikondo Industrial Zone',
    districtId: 'dist-kicukiro',
    sector: 'Gikondo',
    severity: 'medium',
    avgFillPct: 88,
    overflows7d: 2,
    lat: -1.9698,
    lng: 30.0752,
  },
  {
    areaName: 'Nyamirambo Market',
    districtId: 'dist-nyarugenge',
    sector: 'Nyamirambo',
    severity: 'medium',
    avgFillPct: 87,
    overflows7d: 2,
    lat: -1.9776,
    lng: 30.0462,
  },
  {
    areaName: 'Kicukiro Centre',
    districtId: 'dist-kicukiro',
    sector: 'Kicukiro',
    severity: 'medium',
    avgFillPct: 86,
    overflows7d: 2,
    lat: -1.9888,
    lng: 30.1034,
  },
  {
    areaName: 'Nyamata Town',
    districtId: 'dist-bugesera',
    sector: 'Nyamata',
    severity: 'medium',
    avgFillPct: 85,
    overflows7d: 1,
    lat: -2.1456,
    lng: 30.0928,
  },
];

const SITE_NAMES: Record<string, { name: string; sector: string; lat: number; lng: number; address: string }[]> = {
  'dist-gasabo': [
    { name: 'Kimironko Market', sector: 'Kimironko', lat: -1.9296, lng: 30.1258, address: 'KG 11 Ave, Kimironko' },
    { name: 'Remera Taxi Park', sector: 'Remera', lat: -1.9562, lng: 30.1165, address: 'KN 5 Rd, Remera' },
    { name: 'Kacyiru Civic Hub', sector: 'Kacyiru', lat: -1.9422, lng: 30.0875, address: 'KG 7 Ave, Kacyiru' },
    { name: 'Kimihurura Heights', sector: 'Kimihurura', lat: -1.9524, lng: 30.0954, address: 'KG 624 St, Kimihurura' },
    { name: 'Gisozi Trade Strip', sector: 'Gisozi', lat: -1.9248, lng: 30.0684, address: 'KG 14 Ave, Gisozi' },
    { name: 'Kibagabaga Hospital Block', sector: 'Kimironko', lat: -1.9301, lng: 30.1142, address: 'KG 19 Ave, Kibagabaga' },
  ],
  'dist-kicukiro': [
    { name: 'Gikondo Industrial Zone', sector: 'Gikondo', lat: -1.9698, lng: 30.0752, address: 'KK 3 Rd, Gikondo' },
    { name: 'Kicukiro Centre', sector: 'Kicukiro', lat: -1.9888, lng: 30.1034, address: 'KK 15 Rd, Kicukiro' },
    { name: 'Kanombe Airport Gate', sector: 'Kanombe', lat: -1.9686, lng: 30.1352, address: 'KN 5 Rd, Kanombe' },
    { name: 'Niboye Residential Cluster', sector: 'Niboye', lat: -1.9765, lng: 30.0982, address: 'KK 21 Ave, Niboye' },
    { name: 'Sonatube Junction', sector: 'Kicukiro', lat: -1.9702, lng: 30.1046, address: 'KK 10 Ave, Kicukiro' },
  ],
  'dist-nyarugenge': [
    { name: 'Nyabugogo Bus Park', sector: 'Kimisagara', lat: -1.9394, lng: 30.0442, address: 'KN 1 Rd, Nyabugogo' },
    { name: 'Nyamirambo Market', sector: 'Nyamirambo', lat: -1.9776, lng: 30.0462, address: 'KN 243 St, Nyamirambo' },
    { name: 'CBD Downtown Plaza', sector: 'Nyarugenge', lat: -1.9488, lng: 30.0596, address: 'KN 4 Ave, Nyarugenge' },
    { name: 'Muhima Transit Hub', sector: 'Muhima', lat: -1.9445, lng: 30.0528, address: 'KN 7 Rd, Muhima' },
    { name: 'Kiyovu Diplomatic Zone', sector: 'Nyarugenge', lat: -1.9542, lng: 30.0625, address: 'KN 3 Ave, Kiyovu' },
  ],
  'dist-bugesera': [
    { name: 'Nyamata Town', sector: 'Nyamata', lat: -2.1456, lng: 30.0928, address: 'RN 15 Main Rd, Nyamata' },
    { name: 'Mayange Agro Park', sector: 'Mayange', lat: -2.1825, lng: 30.1140, address: 'Sector Rd, Mayange' },
    { name: 'Ntarama Market', sector: 'Ntarama', lat: -2.0965, lng: 30.0695, address: 'RN 15, Ntarama' },
    { name: 'Rilima Civic Center', sector: 'Rilima', lat: -2.1642, lng: 30.1815, address: 'District Ave, Rilima' },
  ],
};

export function createCompanySeedSlices(areas: BinArea[], bins: Bin[]): CompanySeedSlices {
  const rng = seededRng(202607);
  const companyId = DEFAULT_COMPANY_ID;
  const todayStr = toIsoDate(0);
  const serviceAreas = areas.filter((a) =>
    (COMPANY_SERVICE_DISTRICT_IDS as readonly string[]).includes(a.districtId)
  );
  const serviceBins = bins.filter((b) =>
    serviceAreas.some((a) => a.id === b.areaId)
  );

  // 1. Seed 24 Drivers: 12 on_route, 6 available, 3 on_break, 3 off_duty
  const driverStatuses: CompanyDriverStatus[] = [
    ...Array<CompanyDriverStatus>(12).fill('on_route'),
    ...Array<CompanyDriverStatus>(6).fill('available'),
    ...Array<CompanyDriverStatus>(3).fill('on_break'),
    ...Array<CompanyDriverStatus>(3).fill('off_duty'),
  ];

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const companyDrivers: CompanyDriverProfile[] = DRIVER_NAMES.map((name, idx) => {
    const status = driverStatuses[idx];
    const distId = COMPANY_SERVICE_DISTRICT_IDS[idx % COMPANY_SERVICE_DISTRICT_IDS.length];
    const secondDistId = COMPANY_SERVICE_DISTRICT_IDS[(idx + 1) % COMPANY_SERVICE_DISTRICT_IDS.length];
    const distInfo = DISTRICT_MAP[distId];
    const vType = VEHICLE_TYPES[idx];
    const vCfg = VEHICLE_TYPE_CONFIG[vType];
    const slug = name.toLowerCase().replace(/[^a-z]+/g, '.');
    const stopsAssignedToday =
      status === 'on_route' ? 8 : status === 'available' ? 5 : status === 'on_break' ? 6 : 0;
    const stopsCompletedToday =
      status === 'on_route'
        ? 3 + (idx % 4)
        : status === 'available'
          ? 2 + (idx % 3)
          : status === 'on_break'
            ? 3
            : 0;
    const onTimeRate = idx === 1 ? 97.4 : idx === 0 ? 96.2 : Number((86 + rng() * 11).toFixed(1));
    const completionRate = Number((92 + rng() * 7.5).toFixed(1));
    const avgStopMinutes = Math.round(14 + rng() * 12);
    const collectionsThisMonth = 38 + Math.floor(rng() * 44);
    const tonsThisMonth = Number((collectionsThisMonth * (0.42 + rng() * 0.25)).toFixed(1));

    return {
      id: `cdrv-${String(idx + 1).padStart(3, '0')}`,
      companyId,
      name,
      phone: `+250 78${(idx % 7) + 2} ${String(210 + idx * 17).padStart(3, '0')} ${String(
        310 + idx * 23
      ).padStart(3, '0')}`,
      email: `${slug}@kigaligreen.rw`,
      licenseNumber: `RW-DL-${2019 + (idx % 5)}-${String(4100 + idx * 37)}`,
      hireDate: `202${1 + (idx % 4)}-${String((idx % 9) + 1).padStart(2, '0')}-14`,
      status,
      active: true,
      vehicle: {
        id: `veh-${String(idx + 1).padStart(3, '0')}`,
        plate: VEHICLE_PLATES[idx],
        type: vType,
        capacityKg: vCfg.defaultCapacityKg,
        status: 'active',
      },
      assignedRegions: distId === secondDistId ? [distId] : [distId, secondDistId],
      stopsAssignedToday,
      stopsCompletedToday,
      onTimeRate,
      completionRate,
      avgStopMinutes,
      collectionsThisMonth,
      tonsThisMonth,
      lat: (distInfo?.lat ?? -1.9441) + ((rng() - 0.5) * 0.032),
      lng: (distInfo?.lng ?? 30.0619) + ((rng() - 0.5) * 0.036),
      monthlyPerformance: months.map((month, mIdx) => ({
        month,
        onTimeRate: Number(Math.min(99.5, Math.max(80, onTimeRate - 2.5 + mIdx * 0.5 + (rng() - 0.5) * 2)).toFixed(1)),
        collections: Math.max(24, Math.round(collectionsThisMonth * (0.78 + mIdx * 0.045))),
      })),
    };
  });

  // 2. Seed 6 Routes
  const routeDefs: Array<{
    name: string;
    districtId: string;
    status: CollectionRoute['status'];
    scheduleDays: DayOfWeek[];
    startTime: string;
    driverIdx?: number;
  }> = [
    {
      name: 'Gasabo North Circuit',
      districtId: 'dist-gasabo',
      status: 'active',
      scheduleDays: ['Mon', 'Wed', 'Fri'],
      startTime: '06:30',
      driverIdx: 0,
    },
    {
      name: 'Kicukiro Industrial Loop',
      districtId: 'dist-kicukiro',
      status: 'active',
      scheduleDays: ['Mon', 'Tue', 'Thu', 'Sat'],
      startTime: '07:00',
      driverIdx: 1,
    },
    {
      name: 'Nyarugenge Central Express',
      districtId: 'dist-nyarugenge',
      status: 'active',
      scheduleDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      startTime: '06:00',
      driverIdx: 2,
    },
    {
      name: 'Bugesera Corridor',
      districtId: 'dist-bugesera',
      status: 'active',
      scheduleDays: ['Tue', 'Thu', 'Sat'],
      startTime: '07:30',
      driverIdx: 3,
    },
    {
      name: 'Kimironko–Remera Evening Loop',
      districtId: 'dist-gasabo',
      status: 'scheduled',
      scheduleDays: ['Mon', 'Wed', 'Fri', 'Sun'],
      startTime: '14:00',
      driverIdx: 4,
    },
    {
      name: 'Southern Zone Overflow Sweep',
      districtId: 'dist-kicukiro',
      status: 'scheduled',
      scheduleDays: ['Wed', 'Sat'],
      startTime: '13:00',
      driverIdx: 5,
    },
  ];

  const companyRoutes: CollectionRoute[] = routeDefs.map((rd, rIdx) => {
    const sites = SITE_NAMES[rd.districtId] ?? SITE_NAMES['dist-gasabo'];
    const stops: RouteStop[] = sites.map((s, sIdx) => ({
      id: `stop-${rIdx + 1}-${sIdx + 1}`,
      areaId: serviceAreas.find((a) => a.districtId === rd.districtId)?.id ?? `area-${rIdx + 1}-${sIdx + 1}`,
      areaName: s.name,
      districtId: rd.districtId,
      sector: s.sector,
      estimatedFillPct: Math.min(98, 68 + ((sIdx * 9 + rIdx * 5) % 30)),
      estimatedKg: 420 + sIdx * 135,
      eta: `${pad2(Number(rd.startTime.slice(0, 2)) + Math.floor(sIdx * 0.6))}:${String((sIdx * 30) % 60).padStart(2, '0')}`,
      status:
        rd.status === 'active'
          ? sIdx < 2
            ? 'completed'
            : sIdx === 2
              ? 'in_progress'
              : 'pending'
          : 'pending',
      lat: s.lat,
      lng: s.lng,
    }));

    const driver = rd.driverIdx !== undefined ? companyDrivers[rd.driverIdx] : undefined;
    const routeId = `rt-${String(rIdx + 1).padStart(3, '0')}`;
    if (driver) {
      driver.currentRouteId = routeId;
    }

    return {
      id: routeId,
      code: `RT-${String(rIdx + 1).padStart(3, '0')}`,
      companyId,
      name: rd.name,
      districtId: rd.districtId,
      driverId: driver?.id,
      status: rd.status,
      scheduleDays: rd.scheduleDays,
      startTime: rd.startTime,
      distanceKm: Number((14.2 + stops.length * 2.8 + rIdx * 1.4).toFixed(1)),
      estimatedDurationMin: 95 + stops.length * 16,
      efficiencyScore: 86 + ((rIdx * 3) % 12),
      lastOptimizedAt: toIsoDate(-2),
      stops,
    };
  });

  // 3. Seed 7 Hotspots matching exact names & metrics
  const companyHotspots: WasteHotspot[] = HOTSPOT_DEFS.map((hs, idx) => {
    const matchedArea = serviceAreas.find((a) => a.districtId === hs.districtId);
    return {
      id: `hs-${String(idx + 1).padStart(3, '0')}`,
      companyId,
      areaId: matchedArea?.id ?? `hs-area-${idx + 1}`,
      areaName: hs.areaName,
      districtId: hs.districtId,
      sector: hs.sector,
      severity: hs.severity,
      avgFillPct: hs.avgFillPct,
      overflows7d: hs.overflows7d,
      assignedDriverId: idx >= 4 ? companyDrivers[idx - 2]?.id : undefined,
      lat: hs.lat,
      lng: hs.lng,
      flaggedAt: new Date(Date.now() - (idx + 1) * 2_400_000).toISOString(),
    };
  });

  // Helper to build a collection record
  const now = new Date();
  const buildCollection = (params: {
    seq: number;
    date: string;
    status: CompanyCollection['status'];
    districtId: string;
    driver?: CompanyDriverProfile;
    routeId?: string;
    startHour: number;
    delayedMinutes?: number;
    priority?: 'normal' | 'high';
    siteIdx?: number;
  }): CompanyCollection => {
    const sites = SITE_NAMES[params.districtId] ?? SITE_NAMES['dist-gasabo'];
    const site = sites[(params.siteIdx ?? params.seq) % sites.length];
    const code = `COL-2026-${String(params.seq).padStart(5, '0')}`;
    const wtCount = 1 + (params.seq % 3);
    const wasteTypes: WasteType[] = [];
    for (let k = 0; k < wtCount; k += 1) {
      const wt = ALL_WASTE_TYPES[(params.seq + k * 2) % ALL_WASTE_TYPES.length];
      if (!wasteTypes.includes(wt)) wasteTypes.push(wt);
    }

    const areaObj = serviceAreas.find((a) => a.districtId === params.districtId);
    const matchingBins = serviceBins.filter((b) => b.areaId === areaObj?.id).slice(0, 3);
    const estimatedKg = 340 + ((params.seq * 73) % 780);
    const collectedKg = params.status === 'completed' ? Math.round(estimatedKg * (0.92 + (params.seq % 15) * 0.01)) : 0;

    const binItems =
      matchingBins.length > 0
        ? matchingBins.map((b, bIdx) => ({
            binId: b.id,
            code: b.code,
            wasteType: wasteTypes[bIdx % wasteTypes.length],
            fillAtSchedule: Math.min(99, Math.max(58, b.fillPct || 78)),
            collectedKg:
              params.status === 'completed'
                ? Math.round(collectedKg / matchingBins.length)
                : 0,
          }))
        : [
            {
              binId: `bin-sim-${params.seq}-1`,
              code: `BIN-${params.districtId.slice(5, 8).toUpperCase()}-${String(100 + (params.seq % 90))}`,
              wasteType: wasteTypes[0],
              fillAtSchedule: 82 + (params.seq % 16),
              collectedKg: params.status === 'completed' ? Math.round(collectedKg * 0.6) : 0,
            },
            {
              binId: `bin-sim-${params.seq}-2`,
              code: `BIN-${params.districtId.slice(5, 8).toUpperCase()}-${String(200 + (params.seq % 90))}`,
              wasteType: wasteTypes[wasteTypes.length - 1],
              fillAtSchedule: 74 + (params.seq % 20),
              collectedKg: params.status === 'completed' ? Math.round(collectedKg * 0.4) : 0,
            },
          ];

    const h = Math.max(6, Math.min(18, params.startHour));
    const windowStart = `${pad2(h)}:00`;
    const windowEnd = `${pad2(h + 2)}:00`;
    const isDelayed = (params.delayedMinutes ?? 0) > 0;

    const timeline: CompanyCollection['timeline'] = [
      { id: 'st-1', label: 'Scheduled', timestamp: `${params.date} 05:30`, status: 'done' },
      {
        id: 'st-2',
        label: 'Driver assigned',
        timestamp: params.driver ? `${params.date} ${pad2(Math.max(5, h - 1))}:40` : undefined,
        status: params.driver ? 'done' : 'upcoming',
        detail: params.driver?.name,
      },
      {
        id: 'st-3',
        label: 'Started route',
        timestamp:
          params.status === 'in_progress' || params.status === 'completed'
            ? `${params.date} ${pad2(h)}:05`
            : undefined,
        status:
          isDelayed && params.status !== 'completed'
            ? 'delayed'
            : params.status === 'in_progress' || params.status === 'completed'
              ? 'done'
              : 'upcoming',
        detail: isDelayed ? `+${params.delayedMinutes} min behind schedule` : undefined,
      },
      {
        id: 'st-4',
        label: 'Arrived on site',
        timestamp: params.status === 'completed' ? `${params.date} ${pad2(h)}:28` : undefined,
        status:
          params.status === 'completed'
            ? 'done'
            : params.status === 'in_progress'
              ? 'current'
              : 'upcoming',
      },
      {
        id: 'st-5',
        label: 'Bins collected',
        timestamp: params.status === 'completed' ? `${params.date} ${pad2(h + 1)}:04` : undefined,
        status: params.status === 'completed' ? 'done' : 'upcoming',
      },
      {
        id: 'st-6',
        label: 'Completed & weighed',
        timestamp: params.status === 'completed' ? `${params.date} ${pad2(h + 1)}:18` : undefined,
        status: params.status === 'completed' ? 'done' : 'upcoming',
        detail: params.status === 'completed' ? `${collectedKg} kg logged` : undefined,
      },
    ];

    return {
      id: `col-${String(params.seq).padStart(4, '0')}`,
      code,
      companyId,
      districtId: params.districtId,
      sector: site.sector,
      areaId: areaObj?.id ?? `area-${params.seq}`,
      areaName: site.name,
      address: site.address,
      contactPerson: ['Jean Paul Nshuti', 'Beata Uwineza', 'Eric Mugabe', 'Clarisse Mukiza'][params.seq % 4],
      contactPhone: `+250 78${(params.seq % 7) + 2} ${String(110 + (params.seq % 800)).padStart(3, '0')} ${String(
        220 + (params.seq % 700)
      ).padStart(3, '0')}`,
      wasteTypes,
      bins: binItems,
      scheduledDate: params.date,
      windowStart,
      windowEnd,
      priority: params.priority ?? (params.seq % 4 === 0 ? 'high' : 'normal'),
      status: params.status,
      delayedMinutes: params.delayedMinutes,
      driverId: params.driver?.id,
      routeId: params.routeId ?? params.driver?.currentRouteId,
      progressPct:
        params.status === 'completed'
          ? 100
          : params.status === 'in_progress'
            ? 25 + ((params.seq * 17) % 62)
            : 0,
      estimatedKg,
      collectedKg,
      durationMinutes: params.status === 'completed' ? 18 + (params.seq % 26) : undefined,
      recurrence: params.seq % 5 === 0 ? 'weekly' : 'once',
      recurrenceDays: params.seq % 5 === 0 ? ['Mon', 'Thu'] : undefined,
      notes:
        params.priority === 'high'
          ? 'High-fill alert triggered pickup before evening peak.'
          : 'Standard gate access code: #402.',
      timeline,
      proofPhotos:
        params.status === 'completed'
          ? ['Gate weighbridge receipt', 'Cleared bin bay photo']
          : [],
      lat: site.lat + ((params.seq % 5) - 2) * 0.0028,
      lng: site.lng + (((params.seq * 3) % 5) - 2) * 0.0031,
      createdAt: new Date(now.getTime() - (params.seq % 12) * 3_600_000).toISOString(),
    };
  };

  // 4. Today's 90 collections: 41 completed, 12 in_progress, 37 pending
  //    Within those: 9 unassigned pending due in the next 2 hours, and 3 flagged delayed (delayedMinutes > 0).
  const companyCollections: CompanyCollection[] = [];
  let seq = 1;

  // 41 completed today
  for (let i = 0; i < 41; i += 1) {
    const distId = COMPANY_SERVICE_DISTRICT_IDS[i % COMPANY_SERVICE_DISTRICT_IDS.length];
    const driver = companyDrivers[i % 18];
    companyCollections.push(
      buildCollection({
        seq: seq++,
        date: todayStr,
        status: 'completed',
        districtId: distId,
        driver,
        startHour: 6 + (i % 5),
        siteIdx: i,
      })
    );
  }

  // 12 in_progress today (1 of them delayed by 25 min)
  for (let i = 0; i < 12; i += 1) {
    const distId = COMPANY_SERVICE_DISTRICT_IDS[i % COMPANY_SERVICE_DISTRICT_IDS.length];
    const driver = companyDrivers[i]; // 12 on_route drivers
    const col = buildCollection({
      seq: seq++,
      date: todayStr,
      status: 'in_progress',
      districtId: distId,
      driver,
      startHour: Math.max(6, now.getHours() - 1),
      delayedMinutes: i === 0 ? 25 : undefined,
      priority: i < 3 ? 'high' : 'normal',
      siteIdx: i,
    });
    driver.currentCollectionId = col.id;
    companyCollections.push(col);
  }

  // 37 pending today: first 9 unassigned due within 2 hours, next 2 delayed, remaining 26 assigned upcoming today
  const nextHour = Math.min(18, Math.max(8, now.getHours() + 1));
  for (let i = 0; i < 37; i += 1) {
    const distId = COMPANY_SERVICE_DISTRICT_IDS[i % COMPANY_SERVICE_DISTRICT_IDS.length];
    const isUnassigned = i < 9;
    const driver = isUnassigned ? undefined : companyDrivers[12 + (i % 6)];
    const delayedMinutes = i === 9 ? 18 : i === 10 ? 32 : undefined;
    companyCollections.push(
      buildCollection({
        seq: seq++,
        date: todayStr,
        status: 'pending',
        districtId: distId,
        driver,
        startHour: isUnassigned ? nextHour : Math.min(18, nextHour + 1 + (i % 4)),
        delayedMinutes,
        priority: i < 4 || delayedMinutes ? 'high' : 'normal',
        siteIdx: i + 2,
      })
    );
  }

  // Upcoming 24 collections across next 5 days (for Upcoming tab & WeekCalendar)
  for (let i = 0; i < 24; i += 1) {
    const distId = COMPANY_SERVICE_DISTRICT_IDS[i % COMPANY_SERVICE_DISTRICT_IDS.length];
    const driver = i % 5 === 0 ? undefined : companyDrivers[i % 18];
    companyCollections.push(
      buildCollection({
        seq: seq++,
        date: toIsoDate(1 + (i % 5)),
        status: 'pending',
        districtId: distId,
        driver,
        startHour: 7 + (i % 9),
        siteIdx: i,
      })
    );
  }

  // Historical 80 completed/cancelled collections over last 28 days (History tab)
  for (let i = 0; i < 80; i += 1) {
    const distId = COMPANY_SERVICE_DISTRICT_IDS[i % COMPANY_SERVICE_DISTRICT_IDS.length];
    const driver = companyDrivers[i % 20];
    const cancelled = i % 16 === 15;
    const item = buildCollection({
      seq: seq++,
      date: toIsoDate(-(1 + (i % 27))),
      status: cancelled ? 'cancelled' : 'completed',
      districtId: distId,
      driver,
      startHour: 7 + (i % 8),
      siteIdx: i,
    });
    if (cancelled) {
      item.cancelReason = 'Customer site closed for renovation';
      item.collectedKg = 0;
    }
    companyCollections.push(item);
  }

  // 5. Weekly Shifts for all 24 drivers (Mon - Sun)
  const companyShifts: DriverShift[] = companyDrivers.map((drv, idx) => {
    const shifts = {} as Record<DayOfWeek, ShiftType>;
    DAYS_OF_WEEK.forEach((day, dIdx) => {
      if ((idx + dIdx) % 7 === 6 || (idx % 6 === 5 && dIdx >= 5)) {
        shifts[day] = 'off';
      } else if ((idx + dIdx) % 3 === 1) {
        shifts[day] = 'afternoon';
      } else {
        shifts[day] = 'morning';
      }
    });
    return {
      driverId: drv.id,
      companyId,
      shifts,
    };
  });

  // 6. Company Notifications (matching topbar spec)
  const companyNotifications: CompanyNotification[] = [
    {
      id: 'cnot-001',
      companyId,
      type: 'delay',
      title: 'Collection running 25 minutes late',
      description: 'Kimironko Market pickup (Jean Bosco Mugabo) delayed due to morning traffic.',
      href: '/company/collections?status=delayed',
      read: false,
      createdAt: new Date(now.getTime() - 12 * 60_000).toISOString(),
    },
    {
      id: 'cnot-002',
      companyId,
      type: 'hotspot',
      title: 'New high-severity hotspot flagged',
      description: 'Nyabugogo Bus Park reached 96% average fill across 3 recent overflows.',
      href: '/company',
      read: false,
      createdAt: new Date(now.getTime() - 38 * 60_000).toISOString(),
    },
    {
      id: 'cnot-003',
      companyId,
      type: 'driver_status',
      title: 'Driver status changed to Off duty',
      description: 'Grace Iradukunda completed morning shift and signed off.',
      href: '/company/drivers',
      read: false,
      createdAt: new Date(now.getTime() - 95 * 60_000).toISOString(),
    },
    {
      id: 'cnot-004',
      companyId,
      type: 'route_optimized',
      title: 'Route RT-001 optimized (-4.2 km)',
      description: 'Reordered Gasabo North Circuit stops saved an estimated 22 minutes.',
      href: '/company/routes',
      read: true,
      createdAt: new Date(now.getTime() - 4 * 3_600_000).toISOString(),
    },
  ];

  return {
    companyDrivers,
    companyCollections,
    companyRoutes,
    companyHotspots,
    companyShifts,
    companyNotifications,
  };
}


import type { CompanyCollection } from '@/types/company';
import type {
  DistrictCollectionLink,
  DistrictCollectionStatus,
  DistrictNotification,
  DistrictPayer,
  DistrictPayment,
  DistrictReportRecord,
  DistrictSettings,
  KimironkoZone,
  PayerCategory,
  PayerType,
  PaymentMethod,
  PaymentStatus,
} from '@/types/district';
import {
  DEFAULT_DISTRICT_ID,
  DEFAULT_OFFICER_EMAIL,
  DEFAULT_OFFICER_NAME,
  DEFAULT_SECTOR_NAME,
  KIMIRONKO_ZONES,
} from '@/lib/constants/district';

const BASE_MS = new Date('2026-11-10T10:00:00.000Z').getTime();

function isoDaysAgo(days: number, hourOffset = 0): string {
  return new Date(BASE_MS - days * 86_400_000 + hourOffset * 3_600_000).toISOString();
}

function isoDateOffset(days: number): string {
  return new Date(BASE_MS + days * 86_400_000).toISOString().slice(0, 10);
}

const PAYER_SPECS: Array<{
  name: string;
  type: PayerType;
  category: PayerCategory;
  zone: KimironkoZone;
  address: string;
  phone: string;
  monthlyFeeRwf: number;
  paidThisMonthRwf: number;
  status: PaymentStatus;
  overdueDays: number;
}> = [
  { name: 'Jean Paul Habimana', type: 'resident', category: 'Household', zone: 'Bibare', address: 'KG 15 Ave, Plot 42', phone: '+250 788 412 101', monthlyFeeRwf: 5000, paidThisMonthRwf: 5000, status: 'paid', overdueDays: 0 },
  { name: 'Kimironko Fresh Market Co-op', type: 'business', category: 'Commercial', zone: 'Bibare', address: 'KG 11 Ave, Stall Block A', phone: '+250 788 520 202', monthlyFeeRwf: 45000, paidThisMonthRwf: 45000, status: 'paid', overdueDays: 0 },
  { name: 'Aline Uwimana', type: 'resident', category: 'Household', zone: 'Kibagabaga', address: 'KG 28 St, House 14', phone: '+250 788 614 303', monthlyFeeRwf: 5000, paidThisMonthRwf: 0, status: 'overdue', overdueDays: 22 },
  { name: 'Kibagabaga Hill Suites', type: 'business', category: 'Hospitality', zone: 'Kibagabaga', address: 'KG 32 Ave, Plot 8', phone: '+250 788 730 404', monthlyFeeRwf: 65000, paidThisMonthRwf: 35000, status: 'partial', overdueDays: 8 },
  { name: 'Eric Nshimiyimana', type: 'resident', category: 'Household', zone: 'Nyarutarama', address: 'KG 9 Ave, Villa 19', phone: '+250 788 815 505', monthlyFeeRwf: 7500, paidThisMonthRwf: 7500, status: 'paid', overdueDays: 0 },
  { name: 'Green Leaf Bistro', type: 'business', category: 'Hospitality', zone: 'Nyarutarama', address: 'KG 7 Ave, Unit 3', phone: '+250 788 912 606', monthlyFeeRwf: 55000, paidThisMonthRwf: 0, status: 'overdue', overdueDays: 19 },
  { name: 'Grace Mukeshimana', type: 'resident', category: 'Household', zone: 'Nyagatovu', address: 'KG 21 St, Plot 77', phone: '+250 788 304 707', monthlyFeeRwf: 5000, paidThisMonthRwf: 5000, status: 'paid', overdueDays: 0 },
  { name: 'Nyagatovu Pharmacy & Clinic', type: 'business', category: 'Commercial', zone: 'Nyagatovu', address: 'KG 19 Ave, Suite 2', phone: '+250 788 441 808', monthlyFeeRwf: 35000, paidThisMonthRwf: 35000, status: 'paid', overdueDays: 0 },
  { name: 'Patrick Mugisha', type: 'resident', category: 'Household', zone: 'Kanserege', address: 'KG 44 St, House 5', phone: '+250 788 552 909', monthlyFeeRwf: 5000, paidThisMonthRwf: 2500, status: 'partial', overdueDays: 6 },
  { name: 'St. Luke Primary School', type: 'business', category: 'Institution', zone: 'Bibare', address: 'KG 14 Ave, Campus 1', phone: '+250 788 663 110', monthlyFeeRwf: 80000, paidThisMonthRwf: 80000, status: 'paid', overdueDays: 0 },
  { name: 'Diane Ingabire', type: 'resident', category: 'Household', zone: 'Bibare', address: 'KG 16 St, Plot 11', phone: '+250 788 774 111', monthlyFeeRwf: 5000, paidThisMonthRwf: 0, status: 'pending', overdueDays: 0 },
  { name: 'Kibagabaga Bakery Ltd', type: 'business', category: 'Commercial', zone: 'Kibagabaga', address: 'KG 29 Ave, Shop 9', phone: '+250 788 885 112', monthlyFeeRwf: 40000, paidThisMonthRwf: 40000, status: 'paid', overdueDays: 0 },
  { name: 'Samuel Tuyisenge', type: 'resident', category: 'Household', zone: 'Kanserege', address: 'KG 41 St, Plot 23', phone: '+250 788 996 113', monthlyFeeRwf: 5000, paidThisMonthRwf: 0, status: 'overdue', overdueDays: 28 },
  { name: 'Nyarutarama Tennis Club', type: 'business', category: 'Hospitality', zone: 'Nyarutarama', address: 'KG 5 Ave, Plot 2', phone: '+250 788 210 114', monthlyFeeRwf: 70000, paidThisMonthRwf: 70000, status: 'paid', overdueDays: 0 },
  { name: 'Beatrice Nyiraneza', type: 'resident', category: 'Household', zone: 'Nyagatovu', address: 'KG 22 St, House 31', phone: '+250 788 321 115', monthlyFeeRwf: 5000, paidThisMonthRwf: 5000, status: 'paid', overdueDays: 0 },
  { name: 'Kimironko Hardware Plaza', type: 'business', category: 'Commercial', zone: 'Bibare', address: 'KG 12 Ave, Block C', phone: '+250 788 432 116', monthlyFeeRwf: 50000, paidThisMonthRwf: 25000, status: 'partial', overdueDays: 11 },
  { name: 'Emmanuel Bizimana', type: 'resident', category: 'Household', zone: 'Kibagabaga', address: 'KG 30 St, Plot 18', phone: '+250 788 543 117', monthlyFeeRwf: 5000, paidThisMonthRwf: 5000, status: 'paid', overdueDays: 0 },
  { name: 'Horizon Heights Apartments', type: 'business', category: 'Institution', zone: 'Nyarutarama', address: 'KG 10 Ave, Block B', phone: '+250 788 654 118', monthlyFeeRwf: 95000, paidThisMonthRwf: 0, status: 'overdue', overdueDays: 17 },
  { name: 'Solange Mukantwari', type: 'resident', category: 'Household', zone: 'Kanserege', address: 'KG 43 St, Plot 8', phone: '+250 788 765 119', monthlyFeeRwf: 5000, paidThisMonthRwf: 0, status: 'pending', overdueDays: 0 },
  { name: 'Nyagatovu Agro Supply', type: 'business', category: 'Commercial', zone: 'Nyagatovu', address: 'KG 20 Ave, Unit 6', phone: '+250 788 876 120', monthlyFeeRwf: 30000, paidThisMonthRwf: 30000, status: 'paid', overdueDays: 0 },
  { name: 'Fabrice Karekezi', type: 'resident', category: 'Household', zone: 'Bibare', address: 'KG 17 St, Plot 30', phone: '+250 788 987 121', monthlyFeeRwf: 5000, paidThisMonthRwf: 5000, status: 'paid', overdueDays: 0 },
  { name: 'Kanserege Guest House', type: 'business', category: 'Hospitality', zone: 'Kanserege', address: 'KG 40 Ave, Plot 15', phone: '+250 788 108 122', monthlyFeeRwf: 45000, paidThisMonthRwf: 0, status: 'overdue', overdueDays: 25 },
  { name: 'Chantal Uwineza', type: 'resident', category: 'Household', zone: 'Nyarutarama', address: 'KG 8 Ave, House 22', phone: '+250 788 209 123', monthlyFeeRwf: 7500, paidThisMonthRwf: 7500, status: 'paid', overdueDays: 0 },
  { name: 'Gasabo Vocational Center', type: 'business', category: 'Institution', zone: 'Kibagabaga', address: 'KG 31 Ave, Campus 4', phone: '+250 788 319 124', monthlyFeeRwf: 75000, paidThisMonthRwf: 75000, status: 'paid', overdueDays: 0 },
];

const METHODS: PaymentMethod[] = ['MoMo', 'Airtel Money', 'Bank Transfer', 'Cash'];

export interface DistrictSeedSlices {
  districtPayers: DistrictPayer[];
  districtPayments: DistrictPayment[];
  districtCollections: DistrictCollectionLink[];
  districtReports: DistrictReportRecord[];
  districtNotifications: DistrictNotification[];
  districtSettings: DistrictSettings;
}

export function createDistrictSeedSlices(
  companyCollections: CompanyCollection[]
): DistrictSeedSlices {
  const districtPayers: DistrictPayer[] = PAYER_SPECS.map((spec, idx) => {
    const balanceRwf = Math.max(0, spec.monthlyFeeRwf - spec.paidThisMonthRwf);
    const holdActive = spec.status === 'overdue' && spec.overdueDays >= 15;
    return {
      id: `payer-${String(idx + 1).padStart(3, '0')}`,
      code: `PAY-KIM-${String(101 + idx)}`,
      name: spec.name,
      type: spec.type,
      category: spec.category,
      phone: spec.phone,
      email:
        spec.type === 'business'
          ? `${spec.name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '')}@kigali.rw`
          : undefined,
      zone: spec.zone,
      address: spec.address,
      districtId: DEFAULT_DISTRICT_ID,
      sector: DEFAULT_SECTOR_NAME,
      monthlyFeeRwf: spec.monthlyFeeRwf,
      paidThisMonthRwf: spec.paidThisMonthRwf,
      balanceRwf,
      paymentStatus: spec.status,
      holdActive,
      overdueDays: spec.overdueDays,
      lastPaymentAt:
        spec.paidThisMonthRwf > 0
          ? isoDaysAgo((idx % 9) + 1, idx % 5)
          : isoDaysAgo(32 + spec.overdueDays),
      registeredAt: isoDaysAgo(45 + idx * 4),
      linkedCollectionsCount: idx % 3 === 0 ? 2 : 1,
    };
  });

  const districtPayments: DistrictPayment[] = [];
  let receiptSeq = 2401;
  districtPayers.forEach((payer, idx) => {
    if (payer.paidThisMonthRwf > 0) {
      districtPayments.push({
        id: `pay-${String(districtPayments.length + 1).padStart(3, '0')}`,
        receiptNo: `RCP-KIM-${receiptSeq++}`,
        payerId: payer.id,
        payerName: payer.name,
        zone: payer.zone,
        amountRwf: payer.paidThisMonthRwf,
        method: METHODS[idx % METHODS.length],
        monthLabel: 'Nov 2026',
        recordedBy: DEFAULT_OFFICER_NAME,
        recordedAt: payer.lastPaymentAt ?? isoDaysAgo(3),
        reference: `TXN-${880100 + idx * 17}`,
        note: payer.paymentStatus === 'partial' ? 'Partial installment recorded at sector desk' : undefined,
      });
    }
    // Prior month history for most payers
    if (idx % 2 === 0 || payer.paymentStatus === 'paid') {
      districtPayments.push({
        id: `pay-${String(districtPayments.length + 1).padStart(3, '0')}`,
        receiptNo: `RCP-KIM-${receiptSeq++}`,
        payerId: payer.id,
        payerName: payer.name,
        zone: payer.zone,
        amountRwf: payer.monthlyFeeRwf,
        method: METHODS[(idx + 1) % METHODS.length],
        monthLabel: 'Oct 2026',
        recordedBy: DEFAULT_OFFICER_NAME,
        recordedAt: isoDaysAgo(34 + (idx % 6)),
        reference: `TXN-${770100 + idx * 19}`,
      });
    }
  });

  const mapCompanyStatus = (
    status: CompanyCollection['status'],
    holdActive: boolean
  ): DistrictCollectionStatus => {
    if (holdActive && status !== 'completed') return 'blocked';
    if (status === 'completed') return 'completed';
    if (status === 'in_progress') return 'in_progress';
    return 'pending';
  };

  const sourceCollections = companyCollections.slice(0, 14);
  const districtCollections: DistrictCollectionLink[] = sourceCollections.map((col, idx) => {
    const linkedPayer = idx < 12 ? districtPayers[idx % districtPayers.length] : undefined;
    const isHeld = linkedPayer?.holdActive ?? false;
    const paymentVerified = !linkedPayer
      ? 'unverified'
      : isHeld
        ? 'held'
        : linkedPayer.paymentStatus === 'paid' || linkedPayer.paymentStatus === 'partial'
          ? 'verified'
          : 'unverified';

    const status = mapCompanyStatus(col.status, isHeld);
    return {
      id: `dcol-${String(idx + 1).padStart(3, '0')}`,
      code: col.code,
      companyCollectionId: col.id,
      payerId: linkedPayer?.id,
      payerName: linkedPayer?.name,
      zone: linkedPayer?.zone ?? KIMIRONKO_ZONES[idx % KIMIRONKO_ZONES.length],
      scheduledDate: col.scheduledDate,
      windowStart: col.windowStart,
      windowEnd: col.windowEnd,
      wasteType: col.wasteTypes[0] ?? 'general',
      estimatedKg: col.estimatedKg,
      collectedKg: col.collectedKg,
      paymentVerified,
      status,
      driverName: col.driverId ? `Driver ${col.driverId.replace('cdrv-', '#')}` : 'Unassigned',
      verifiedBy: paymentVerified === 'verified' ? DEFAULT_OFFICER_NAME : undefined,
      verifiedAt: paymentVerified === 'verified' ? isoDaysAgo(idx % 4) : undefined,
    };
  });

  // Add 2 unlinked Kimironko sector requests so officer can link payers directly
  districtCollections.push(
    {
      id: 'dcol-015',
      code: 'COL-KIM-901',
      zone: 'Bibare',
      scheduledDate: isoDateOffset(1),
      windowStart: '07:30',
      windowEnd: '09:30',
      wasteType: 'organic',
      estimatedKg: 210,
      collectedKg: 0,
      paymentVerified: 'unverified',
      status: 'pending',
      driverName: 'Jean Bosco Ndayisenga',
    },
    {
      id: 'dcol-016',
      code: 'COL-KIM-902',
      zone: 'Kanserege',
      scheduledDate: isoDateOffset(1),
      windowStart: '10:00',
      windowEnd: '12:00',
      wasteType: 'recyclable',
      estimatedKg: 145,
      collectedKg: 0,
      paymentVerified: 'unverified',
      status: 'pending',
      driverName: 'Claire Uwera',
    }
  );

  const totalRevenueRwf = districtPayments
    .filter((p) => p.monthLabel === 'Nov 2026')
    .reduce((sum, p) => sum + p.amountRwf, 0);

  const districtReports: DistrictReportRecord[] = [
    {
      id: 'rep-001',
      title: 'Kimironko Monthly Payment Summary — Nov 2026',
      type: 'payment_summary',
      periodLabel: 'Nov 2026',
      generatedBy: DEFAULT_OFFICER_NAME,
      generatedAt: isoDaysAgo(1),
      rowsCount: districtPayers.length,
      totalRevenueRwf,
      collectionRatePct: 76,
    },
    {
      id: 'rep-002',
      title: 'Overdue Accounts & Collection Hold Audit',
      type: 'overdue_audit',
      periodLabel: 'Nov 2026',
      generatedBy: DEFAULT_OFFICER_NAME,
      generatedAt: isoDaysAgo(4),
      rowsCount: districtPayers.filter((p) => p.paymentStatus === 'overdue').length,
      totalRevenueRwf: 240000,
      collectionRatePct: 68,
    },
    {
      id: 'rep-003',
      title: 'Sector Collection Verification Log — Week 45',
      type: 'collection_log',
      periodLabel: '01–07 Nov 2026',
      generatedBy: DEFAULT_OFFICER_NAME,
      generatedAt: isoDaysAgo(7),
      rowsCount: districtCollections.length,
      totalRevenueRwf: 525000,
      collectionRatePct: 81,
    },
    {
      id: 'rep-004',
      title: 'Zone Performance Analytics — Oct 2026',
      type: 'zone_analytics',
      periodLabel: 'Oct 2026',
      generatedBy: DEFAULT_OFFICER_NAME,
      generatedAt: isoDaysAgo(14),
      rowsCount: KIMIRONKO_ZONES.length,
      totalRevenueRwf: 685000,
      collectionRatePct: 84,
    },
  ];

  const districtNotifications: DistrictNotification[] = [
    {
      id: 'dnot-001',
      title: '5 accounts exceed 15-day grace period',
      description: 'Automatic collection holds are active for overdue payers in Kibagabaga, Nyarutarama, and Kanserege.',
      category: 'overdue',
      read: false,
      createdAt: isoDaysAgo(0, -2),
      payerId: 'payer-003',
      href: '/district/payers',
    },
    {
      id: 'dnot-002',
      title: '2 unlinked collection requests awaiting verification',
      description: 'COL-KIM-901 (Bibare) and COL-KIM-902 (Kanserege) need payer assignment before dispatch.',
      category: 'collection',
      read: false,
      createdAt: isoDaysAgo(0, -5),
      href: '/district/collections',
    },
    {
      id: 'dnot-003',
      title: 'Horizon Heights Apartments payment overdue (17 days)',
      description: 'Outstanding balance of 95,000 RWF for Nov 2026. Pickup hold enforced.',
      category: 'overdue',
      read: false,
      createdAt: isoDaysAgo(1),
      payerId: 'payer-018',
      href: '/district/payers/payer-018',
    },
    {
      id: 'dnot-004',
      title: 'Batch SMS reminders dispatched to Bibare & Kanserege',
      description: '6 payment reminders sent via sector gateway for Nov 2026 cycle.',
      category: 'reminder',
      read: true,
      createdAt: isoDaysAgo(2),
      href: '/district/payers',
    },
    {
      id: 'dnot-005',
      title: 'Company fleet synced 14 Kimironko pickups',
      description: 'Completed route weights and timestamps updated from EcoCollect Rwanda.',
      category: 'collection',
      read: true,
      createdAt: isoDaysAgo(3),
      href: '/district/collections',
    },
    {
      id: 'dnot-006',
      title: 'November fee schedule active',
      description: 'Residential tariff 5,000 RWF and Commercial baseline 30,000+ RWF confirmed.',
      category: 'system',
      read: true,
      createdAt: isoDaysAgo(6),
      href: '/district/settings',
    },
  ];

  const districtSettings: DistrictSettings = {
    districtId: DEFAULT_DISTRICT_ID,
    sectorName: DEFAULT_SECTOR_NAME,
    officerName: DEFAULT_OFFICER_NAME,
    officerEmail: DEFAULT_OFFICER_EMAIL,
    officerPhone: '+250 788 300 415',
    residentialFeeRwf: 5000,
    businessFeeRwf: 35000,
    gracePeriodDays: 15,
    autoHoldOverdue: true,
    requirePaymentBeforePickup: true,
    smsRemindersEnabled: true,
    reminderDayOfMonth: 5,
  };

  return {
    districtPayers,
    districtPayments,
    districtCollections,
    districtReports,
    districtNotifications,
    districtSettings,
  };
}

import type { WasteType } from '@/types/admin';
import type {
  CompanyCollectionStatus,
  CompanyDriverStatus,
  DayOfWeek,
  HotspotSeverity,
  ShiftType,
  VehicleType,
  WasteStackedPoint,
} from '@/types/company';

export const DEFAULT_COMPANY_ID = 'comp-002';
export const DEFAULT_COMPANY_NAME = 'Kigali Green Collect Ltd';
export const COMPANY_SERVICE_DISTRICT_IDS = [
  'dist-gasabo',
  'dist-kicukiro',
  'dist-nyarugenge',
  'dist-bugesera',
] as const;

export const DAYS_OF_WEEK: readonly DayOfWeek[] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

export const COLLECTION_STATUS_CONFIG: Record<
  CompanyCollectionStatus,
  { label: string; color: string; dotClass: string; badgeClass: string }
> = {
  pending: {
    label: 'Pending',
    color: '#D97706',
    dotClass: 'bg-[#D97706]',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  },
  in_progress: {
    label: 'In progress',
    color: '#2563EB',
    dotClass: 'bg-[#2563EB]',
    badgeClass:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60',
  },
  completed: {
    label: 'Completed',
    color: '#16A34A',
    dotClass: 'bg-[#16A34A]',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  delayed: {
    label: 'Delayed',
    color: '#DC2626',
    dotClass: 'bg-[#DC2626]',
    badgeClass:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60',
  },
  cancelled: {
    label: 'Cancelled',
    color: '#94A09A',
    dotClass: 'bg-[#94A09A]',
    badgeClass:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700',
  },
};

export const DRIVER_STATUS_CONFIG: Record<
  CompanyDriverStatus,
  { label: string; color: string; dotClass: string; badgeClass: string }
> = {
  available: {
    label: 'Available',
    color: '#16A34A',
    dotClass: 'bg-[#16A34A]',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  on_route: {
    label: 'On route',
    color: '#2563EB',
    dotClass: 'bg-[#2563EB]',
    badgeClass:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/60',
  },
  on_break: {
    label: 'On break',
    color: '#D97706',
    dotClass: 'bg-[#D97706]',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  },
  off_duty: {
    label: 'Off duty',
    color: '#94A09A',
    dotClass: 'bg-[#94A09A]',
    badgeClass:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700',
  },
};

export const HOTSPOT_SEVERITY_CONFIG: Record<
  HotspotSeverity,
  { label: string; color: string; badgeClass: string }
> = {
  high: {
    label: 'High',
    color: '#DC2626',
    badgeClass:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60',
  },
  medium: {
    label: 'Medium',
    color: '#D97706',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  },
};

export const VEHICLE_TYPE_CONFIG: Record<
  VehicleType,
  { label: string; defaultCapacityKg: number; speedKmh: number }
> = {
  truck: { label: 'Compactor Truck', defaultCapacityKg: 6500, speedKmh: 28 },
  pickup: { label: 'Utility Pickup', defaultCapacityKg: 2200, speedKmh: 34 },
  tricycle: { label: 'Cargo Tricycle', defaultCapacityKg: 650, speedKmh: 22 },
  handcart: { label: 'Push Handcart', defaultCapacityKg: 240, speedKmh: 6 },
};

export const SHIFT_CONFIG: Record<
  ShiftType,
  { label: string; hours: string; pillClass: string }
> = {
  morning: {
    label: 'Morning',
    hours: '06:00–14:00',
    pillClass:
      'border-[#01402E]/30 bg-[#E6F0EC] text-[#01402E] dark:border-[#10B981]/30 dark:bg-[#10B981]/15 dark:text-[#6EE7B7]',
  },
  afternoon: {
    label: 'Afternoon',
    hours: '12:00–20:00',
    pillClass:
      'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300',
  },
  off: {
    label: 'Off',
    hours: 'Rest day',
    pillClass:
      'border-[#E6ECE9] bg-[#F7F9F8] text-[#7D9188] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#748E82]',
  },
};

// Exact monthly waste mix percentages matching 482.6 tons seed total:
// Organic 228.4, Plastic 96.2, Paper 71.5, Metal 38.9, Glass 29.3, E-Waste 11.2, Hazardous 7.1
export const BASE_WASTE_MIX_TONS: Record<WasteType, number> = {
  organic: 228.4,
  plastic: 96.2,
  paper: 71.5,
  metal: 38.9,
  glass: 29.3,
  ewaste: 11.2,
  hazardous: 7.1,
};

function distributeByTotal(label: string, total: number): WasteStackedPoint {
  const sum = 482.6;
  const round1 = (v: number) => Number(((total * v) / sum).toFixed(1));
  const organic = round1(BASE_WASTE_MIX_TONS.organic);
  const plastic = round1(BASE_WASTE_MIX_TONS.plastic);
  const paper = round1(BASE_WASTE_MIX_TONS.paper);
  const metal = round1(BASE_WASTE_MIX_TONS.metal);
  const glass = round1(BASE_WASTE_MIX_TONS.glass);
  const ewaste = round1(BASE_WASTE_MIX_TONS.ewaste);
  const hazardous = Math.max(
    0.1,
    Number((total - (organic + plastic + paper + metal + glass + ewaste)).toFixed(1))
  );
  return {
    label,
    organic,
    plastic,
    paper,
    metal,
    glass,
    ewaste,
    hazardous,
    total,
  };
}

// Seed totals from spec 6.1:
// 6 months: 351.2, 372.8, 410.4, 428.1, 454.6, 482.6
export const SEED_WASTE_6M: WasteStackedPoint[] = [
  distributeByTotal('Jan', 351.2),
  distributeByTotal('Feb', 372.8),
  distributeByTotal('Mar', 410.4),
  distributeByTotal('Apr', 428.1),
  distributeByTotal('May', 454.6),
  distributeByTotal('Jun', 482.6),
];

// 7 days: 14.2, 16.8, 15.1, 17.9, 18.6, 12.4, 6.3
export const SEED_WASTE_7D: WasteStackedPoint[] = [
  distributeByTotal('Wed', 14.2),
  distributeByTotal('Thu', 16.8),
  distributeByTotal('Fri', 15.1),
  distributeByTotal('Sat', 17.9),
  distributeByTotal('Sun', 18.6),
  distributeByTotal('Mon', 12.4),
  distributeByTotal('Tue', 6.3),
];

// 30 days broken into 4 weekly totals summing near ~482.6t
export const SEED_WASTE_30D: WasteStackedPoint[] = [
  distributeByTotal('Wk 1', 112.4),
  distributeByTotal('Wk 2', 118.9),
  distributeByTotal('Wk 3', 124.7),
  distributeByTotal('Wk 4', 126.6),
];


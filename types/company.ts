import type { WasteType } from './admin';

export type CompanyCollectionStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'delayed'
  | 'cancelled';

export type CompanyDriverStatus = 'available' | 'on_route' | 'on_break' | 'off_duty';

export type VehicleType = 'truck' | 'pickup' | 'tricycle' | 'handcart';

export type HotspotSeverity = 'high' | 'medium';

export type ShiftType = 'morning' | 'afternoon' | 'off';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface CompanyVehicle {
  id: string;
  plate: string;
  type: VehicleType;
  capacityKg: number;
  status: 'active' | 'maintenance';
}

export interface CompanyDriverProfile {
  id: string;
  companyId: string;
  name: string;
  phone: string;
  email: string;
  licenseNumber: string;
  hireDate: string;
  status: CompanyDriverStatus;
  active: boolean;
  vehicle: CompanyVehicle;
  assignedRegions: string[];
  currentCollectionId?: string;
  currentRouteId?: string;
  stopsAssignedToday: number;
  stopsCompletedToday: number;
  onTimeRate: number;
  completionRate: number;
  avgStopMinutes: number;
  collectionsThisMonth: number;
  tonsThisMonth: number;
  lat: number;
  lng: number;
  monthlyPerformance: { month: string; onTimeRate: number; collections: number }[];
}

export interface CollectionBinItem {
  binId: string;
  code: string;
  wasteType: WasteType;
  fillAtSchedule: number;
  collectedKg: number;
}

export interface CollectionTimelineStep {
  id: string;
  label: string;
  timestamp?: string;
  status: 'done' | 'current' | 'upcoming' | 'delayed';
  detail?: string;
}

export interface CompanyCollection {
  id: string;
  code: string;
  companyId: string;
  districtId: string;
  sector: string;
  areaId: string;
  areaName: string;
  address: string;
  contactPerson: string;
  contactPhone: string;
  wasteTypes: WasteType[];
  bins: CollectionBinItem[];
  scheduledDate: string; // YYYY-MM-DD
  windowStart: string; // HH:mm
  windowEnd: string; // HH:mm
  priority: 'normal' | 'high';
  status: CompanyCollectionStatus;
  delayedMinutes?: number;
  driverId?: string;
  routeId?: string;
  progressPct: number;
  estimatedKg: number;
  collectedKg: number;
  durationMinutes?: number;
  recurrence: 'once' | 'daily' | 'weekly';
  recurrenceDays?: DayOfWeek[];
  notes?: string;
  cancelReason?: string;
  timeline: CollectionTimelineStep[];
  proofPhotos: string[];
  lat: number;
  lng: number;
  createdAt: string;
}

export interface RouteStop {
  id: string;
  areaId: string;
  areaName: string;
  districtId: string;
  sector: string;
  estimatedFillPct: number;
  estimatedKg: number;
  eta: string;
  status: 'completed' | 'in_progress' | 'pending';
  lat: number;
  lng: number;
}

export interface CollectionRoute {
  id: string;
  code: string;
  companyId: string;
  name: string;
  districtId: string;
  driverId?: string;
  status: 'active' | 'scheduled' | 'completed' | 'draft';
  scheduleDays: DayOfWeek[];
  startTime: string;
  distanceKm: number;
  estimatedDurationMin: number;
  efficiencyScore: number;
  lastOptimizedAt?: string;
  stops: RouteStop[];
}

export interface WasteHotspot {
  id: string;
  companyId: string;
  areaId: string;
  areaName: string;
  districtId: string;
  sector: string;
  severity: HotspotSeverity;
  avgFillPct: number;
  overflows7d: number;
  assignedDriverId?: string;
  lat: number;
  lng: number;
  flaggedAt: string;
}

export interface DriverShift {
  driverId: string;
  companyId: string;
  shifts: Record<DayOfWeek, ShiftType>;
}

export interface CompanyNotification {
  id: string;
  companyId: string;
  type: 'delay' | 'driver_status' | 'hotspot' | 'route_optimized';
  title: string;
  description: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface WasteStackedPoint {
  label: string;
  organic: number;
  plastic: number;
  paper: number;
  metal: number;
  glass: number;
  ewaste: number;
  hazardous: number;
  total: number;
}

export interface CompanySimulationState {
  lastTickAt: string;
  tickCount: number;
  paused: boolean;
}

export interface CompanyPortalStatus {
  companyId: string;
  companyName: string;
  verification: 'verified' | 'pending' | 'rejected';
  status: 'active' | 'deactivated';
  readOnly: boolean;
  canSchedule: boolean;
  bannerMessage?: string;
}


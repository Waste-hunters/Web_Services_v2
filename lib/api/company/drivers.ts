// TODO(backend): Replace mock Company driver & shift APIs with REST endpoints under /api/company/drivers.

import { simulateNetwork } from '../client';
import { getStore, mutateStore } from '@/lib/mock/store';
import { generatePassword } from '@/lib/utils';
import {
  DAYS_OF_WEEK,
  DEFAULT_COMPANY_ID,
} from '@/lib/constants/company';
import { getCompanyPortalStatusSync, getCompanyTodayIso } from './dashboard';
import type {
  CompanyDriverProfile,
  CompanyDriverStatus,
  DayOfWeek,
  DriverShift,
  ShiftType,
  VehicleType,
} from '@/types/company';

export interface ListCompanyDriversParams {
  status?: CompanyDriverStatus | 'all';
  districtId?: string;
  vehicleType?: VehicleType | 'all';
  search?: string;
}

export function computeDriverPerformanceScore(driver: CompanyDriverProfile): number {
  // Formula (inferred): 50% on-time rate + 30% completion rate + 20% speed efficiency (<=20 min = 100, >=45 min = 50)
  const speedScore = Math.max(50, Math.min(100, Math.round(100 - (driver.avgStopMinutes - 20) * 2)));
  return Math.round(
    driver.onTimeRate * 0.5 + driver.completionRate * 0.3 + speedScore * 0.2
  );
}

function assertNotDeactivated() {
  const portal = getCompanyPortalStatusSync();
  if (portal.readOnly) {
    throw new Error('Company account is deactivated (read-only mode).');
  }
}

export async function listCompanyDrivers(params: ListCompanyDriversParams = {}) {
  await simulateNetwork(90, 170);
  const db = getStore();
  let items = db.companyDrivers.filter((d) => d.active);

  const stats = {
    total: items.length,
    available: items.filter((d) => d.status === 'available').length,
    onRoute: items.filter((d) => d.status === 'on_route').length,
    onBreak: items.filter((d) => d.status === 'on_break').length,
    offDuty: items.filter((d) => d.status === 'off_duty').length,
  };

  if (params.status && params.status !== 'all') {
    items = items.filter((d) => d.status === params.status);
  }
  if (params.districtId && params.districtId !== 'all') {
    items = items.filter((d) => d.assignedRegions.includes(params.districtId!));
  }
  if (params.vehicleType && params.vehicleType !== 'all') {
    items = items.filter((d) => d.vehicle.type === params.vehicleType);
  }
  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    items = items.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q) ||
        d.vehicle.plate.toLowerCase().includes(q)
    );
  }

  return {
    items,
    allDrivers: db.companyDrivers.filter((d) => d.active),
    stats,
  };
}

export async function getCompanyDriverById(driverId: string) {
  await simulateNetwork(90, 160);
  const db = getStore();
  const driver = db.companyDrivers.find((d) => d.id === driverId);
  if (!driver) return null;

  const today = getCompanyTodayIso();
  const collections = db.companyCollections.filter((c) => c.driverId === driverId);
  const todayCollections = collections
    .filter((c) => c.scheduledDate === today)
    .sort((a, b) => a.windowStart.localeCompare(b.windowStart));
  const historyCollections = collections
    .filter((c) => c.scheduledDate <= today && (c.status === 'completed' || c.status === 'cancelled'))
    .sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));

  const assignedRoutes = db.companyRoutes.filter((r) => r.driverId === driverId);
  const shift = db.companyShifts.find((s) => s.driverId === driverId) ?? null;

  return {
    driver,
    performanceScore: computeDriverPerformanceScore(driver),
    todayCollections,
    historyCollections,
    assignedRoutes,
    shift,
  };
}

export interface SaveCompanyDriverInput {
  name: string;
  phone: string;
  email: string;
  licenseNumber: string;
  vehicleType: VehicleType;
  vehiclePlate: string;
  vehicleCapacityKg: number;
  assignedRegions: string[];
}

export async function createCompanyDriver(input: SaveCompanyDriverInput) {
  assertNotDeactivated();
  await simulateNetwork(150, 260);
  if (!input.name.trim()) throw new Error('Driver name is required.');
  if (!input.phone.trim()) throw new Error('Phone number is required.');
  if (!input.vehiclePlate.trim()) throw new Error('Vehicle plate is required.');
  if (input.assignedRegions.length === 0) throw new Error('Assign at least one service region.');

  const temporaryPassword = generatePassword(12);
  let created!: CompanyDriverProfile;

  mutateStore((db) => {
    const id = `drv-${Date.now()}-${Math.floor(Math.random() * 100)}`;
    const today = getCompanyTodayIso();
    created = {
      id,
      companyId: DEFAULT_COMPANY_ID,
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email.trim() || `${input.name.toLowerCase().replace(/[^a-z]/g, '.')}@wastrica.rw`,
      licenseNumber: input.licenseNumber.trim() || 'RW-DL-NEW',
      hireDate: today,
      status: 'available',
      active: true,
      vehicle: {
        id: `veh-${Date.now()}`,
        plate: input.vehiclePlate.trim().toUpperCase(),
        type: input.vehicleType,
        capacityKg: input.vehicleCapacityKg,
        status: 'active',
      },
      assignedRegions: input.assignedRegions,
      stopsAssignedToday: 0,
      stopsCompletedToday: 0,
      onTimeRate: 94,
      completionRate: 98,
      avgStopMinutes: 25,
      collectionsThisMonth: 0,
      tonsThisMonth: 0,
      lat: -1.9441,
      lng: 30.0885,
      monthlyPerformance: [
        { month: 'Jan', onTimeRate: 90, collections: 28 },
        { month: 'Feb', onTimeRate: 91, collections: 31 },
        { month: 'Mar', onTimeRate: 92, collections: 34 },
        { month: 'Apr', onTimeRate: 93, collections: 36 },
        { month: 'May', onTimeRate: 94, collections: 38 },
        { month: 'Jun', onTimeRate: 94, collections: 0 },
      ],
    };

    db.companyDrivers.unshift(created);
    db.companyShifts.push({
      driverId: id,
      companyId: DEFAULT_COMPANY_ID,
      shifts: {
        Mon: 'morning',
        Tue: 'morning',
        Wed: 'morning',
        Thu: 'morning',
        Fri: 'morning',
        Sat: 'off',
        Sun: 'off',
      },
    });

    // Also add corresponding Driver user into Admin db.users so role counts stay synced
    db.users.unshift({
      id: `usr-${id}`,
      name: created.name,
      email: created.email,
      phone: created.phone,
      role: 'driver',
      districtId: input.assignedRegions[0],
      status: 'active',
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    });
  });

  return { driver: created, temporaryPassword };
}

export async function updateCompanyDriver(driverId: string, input: SaveCompanyDriverInput) {
  assertNotDeactivated();
  await simulateNetwork(130, 220);
  let updated!: CompanyDriverProfile;

  mutateStore((db) => {
    const drv = db.companyDrivers.find((d) => d.id === driverId);
    if (!drv) throw new Error('Driver not found.');
    drv.name = input.name.trim();
    drv.phone = input.phone.trim();
    drv.email = input.email.trim();
    drv.licenseNumber = input.licenseNumber.trim();
    drv.vehicle = {
      ...drv.vehicle,
      plate: input.vehiclePlate.trim().toUpperCase(),
      type: input.vehicleType,
      capacityKg: input.vehicleCapacityKg,
    };
    drv.assignedRegions = input.assignedRegions;
    updated = { ...drv };
  });

  return updated;
}

export async function setCompanyDriverStatus(
  driverId: string,
  nextStatus: CompanyDriverStatus,
  reassignToDriverId?: string
) {
  assertNotDeactivated();
  await simulateNetwork(110, 190);
  const db = getStore();
  const today = getCompanyTodayIso();
  const activeCols = db.companyCollections.filter(
    (c) =>
      c.driverId === driverId &&
      c.scheduledDate === today &&
      (c.status === 'in_progress' || c.status === 'pending')
  );

  if (nextStatus === 'off_duty' && activeCols.length > 0 && !reassignToDriverId) {
    const err = new Error(
      `Driver has ${activeCols.length} active collection(s) today. Reassign before going off duty.`
    ) as Error & { activeCount?: number };
    err.activeCount = activeCols.length;
    throw err;
  }

  mutateStore((store) => {
    const drv = store.companyDrivers.find((d) => d.id === driverId);
    if (!drv) throw new Error('Driver not found.');
    drv.status = nextStatus;

    if (nextStatus === 'off_duty' && reassignToDriverId) {
      const targetDrv = store.companyDrivers.find((d) => d.id === reassignToDriverId);
      for (const col of store.companyCollections) {
        if (
          col.driverId === driverId &&
          col.scheduledDate === today &&
          (col.status === 'in_progress' || col.status === 'pending')
        ) {
          col.driverId = reassignToDriverId;
          if (targetDrv) {
            targetDrv.stopsAssignedToday += 1;
            if (targetDrv.status === 'available') targetDrv.status = 'on_route';
          }
        }
      }
      drv.stopsAssignedToday = drv.stopsCompletedToday;
    }
  });
}

export async function deactivateCompanyDriver(driverId: string) {
  assertNotDeactivated();
  await simulateNetwork(120, 200);
  mutateStore((db) => {
    const drv = db.companyDrivers.find((d) => d.id === driverId);
    if (!drv) throw new Error('Driver not found.');
    drv.active = false;
    drv.status = 'off_duty';
    for (const col of db.companyCollections) {
      if (col.driverId === driverId && col.status === 'pending') {
        col.driverId = undefined;
      }
    }
  });
}

export async function getWeeklyShifts(): Promise<DriverShift[]> {
  await simulateNetwork(80, 150);
  const db = getStore();
  return db.companyShifts.map((s) => ({
    ...s,
    shifts: { ...s.shifts },
  }));
}

export async function saveWeeklyShifts(shifts: DriverShift[]) {
  assertNotDeactivated();
  await simulateNetwork(130, 220);
  mutateStore((db) => {
    db.companyShifts = shifts.map((s) => ({
      ...s,
      shifts: { ...s.shifts },
    }));
  });
  return { saved: shifts.length };
}

export async function copyPreviousWeekShifts(): Promise<DriverShift[]> {
  assertNotDeactivated();
  await simulateNetwork(110, 180);
  const db = getStore();
  // Seed balanced schedule rotating shifts deterministically from last week's template
  const updated: DriverShift[] = db.companyDrivers
    .filter((d) => d.active)
    .map((d, idx) => {
      const shiftMap = {} as Record<DayOfWeek, ShiftType>;
      for (let dayIdx = 0; dayIdx < DAYS_OF_WEEK.length; dayIdx++) {
        const day = DAYS_OF_WEEK[dayIdx];
        if (dayIdx === 6 && idx % 3 !== 0) {
          shiftMap[day] = 'off';
        } else if (dayIdx === 5 && idx % 2 === 1) {
          shiftMap[day] = 'off';
        } else {
          shiftMap[day] = (idx + dayIdx) % 3 === 1 ? 'afternoon' : 'morning';
        }
      }
      return {
        driverId: d.id,
        companyId: DEFAULT_COMPANY_ID,
        shifts: shiftMap,
      };
    });

  mutateStore((store) => {
    store.companyShifts = updated;
  });
  return updated;
}


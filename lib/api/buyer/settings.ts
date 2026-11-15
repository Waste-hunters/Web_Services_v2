import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import type { Buyer } from '@/types/buyer';
import type { WasteType } from '@/types/organization';

export interface BuyerLogisticsSettings {
  fleetVehiclesCount: number;
  vehicleTypes: string[];
  scaleCalibrationDate: string;
  scaleCalibrationCert: string;
  collectionHours: string;
  autoDispatch: boolean;
  minPurityPct: number;
  maxLeadTimeHours: number;
  monthlyCapacityKg: number;
}

export interface BuyerPreferencesSettings {
  emailAlerts: boolean;
  smsAlerts: boolean;
  newLotNotifications: boolean;
  counterOfferNotifications: boolean;
  weighbridgeAlerts: boolean;
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'fr' | 'rw';
}

const DEFAULT_LOGISTICS: BuyerLogisticsSettings = {
  fleetVehiclesCount: 4,
  vehicleTypes: ['3.5T Tipper Truck', '5T Flatbed', '10T Compactor', 'Heavy Axle Trailer'],
  scaleCalibrationDate: '2026-10-15',
  scaleCalibrationCert: 'RSB/SCALE/2026-4402',
  collectionHours: '07:00 - 17:00 (Mon - Sat)',
  autoDispatch: true,
  minPurityPct: 85,
  maxLeadTimeHours: 48,
  monthlyCapacityKg: 15000,
};

const DEFAULT_PREFERENCES: BuyerPreferencesSettings = {
  emailAlerts: true,
  smsAlerts: true,
  newLotNotifications: true,
  counterOfferNotifications: true,
  weighbridgeAlerts: true,
  theme: 'system',
  language: 'en',
};

export async function getBuyerSettings(buyerId = 'byr-001') {
  await simulateNetwork(120, 240);
  const db = getStore();
  const buyer = db.buyers?.find((b) => b.id === buyerId) || db.buyers?.[0];

  return {
    buyer: buyer || {
      id: buyerId,
      name: 'Isoko Recycling Ltd',
      type: 'recycler' as const,
      rdbLicenseNo: 'RDB-REC-2023-018',
      tin: '102938475',
      districtId: 'dist-gasabo',
      sector: 'Gisozi',
      address: 'KG 684 St, Plot 14, Gisozi Light Industrial Park',
      contactName: 'Jean Paul Nkurunziza',
      contactTitle: 'Procurement & Sourcing Director',
      contactEmail: 'buyer@wastrica.rw',
      contactPhone: '+250 788 345 678',
      capacityBand: 'gt100' as const,
      materials: ['plastic', 'paper', 'metal', 'glass', 'ewaste', 'organic'] as WasteType[],
      ewasteLicenceNo: 'REMA-EWASTE-2024-009',
      ewasteLicensed: true,
      verification: 'verified' as const,
      savedSellerIds: [],
      createdAt: new Date().toISOString(),
    },
    logistics: DEFAULT_LOGISTICS,
    preferences: DEFAULT_PREFERENCES,
  };
}

export async function updateBuyerProfile(buyerId: string, updates: Partial<Buyer>): Promise<Buyer> {
  await simulateNetwork(150, 300);
  let updatedBuyer: Buyer | undefined;

  mutateStore((db) => {
    if (!db.buyers) db.buyers = [];
    const idx = db.buyers.findIndex((b) => b.id === buyerId);
    if (idx >= 0) {
      db.buyers[idx] = { ...db.buyers[idx], ...updates };
      updatedBuyer = db.buyers[idx];
    } else {
      const b: Buyer = {
        id: buyerId,
        name: updates.name || 'Isoko Recycling Ltd',
        type: updates.type || 'recycler',
        rdbLicenseNo: updates.rdbLicenseNo || 'RDB-REC-2023-018',
        tin: updates.tin || '102938475',
        districtId: updates.districtId || 'dist-gasabo',
        sector: updates.sector || 'Gisozi',
        address: updates.address || 'KG 684 St, Plot 14, Gisozi',
        contactName: updates.contactName || 'Jean Paul Nkurunziza',
        contactTitle: updates.contactTitle || 'Procurement Director',
        contactEmail: updates.contactEmail || 'buyer@wastrica.rw',
        contactPhone: updates.contactPhone || '+250 788 345 678',
        capacityBand: updates.capacityBand || 'gt100',
        materials: updates.materials || ['plastic', 'paper', 'organic'],
        ewasteLicenceNo: updates.ewasteLicenceNo,
        ewasteLicensed: updates.ewasteLicensed ?? true,
        verification: 'verified',
        savedSellerIds: [],
        createdAt: new Date().toISOString(),
      };
      db.buyers.push(b);
      updatedBuyer = b;
    }
  });

  return updatedBuyer!;
}


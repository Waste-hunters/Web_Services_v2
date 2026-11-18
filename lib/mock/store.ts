import { createSeedDatabase, type MockDatabase } from './seed';
import { createCompanySeedSlices } from './companySeed';
import { createDistrictSeedSlices } from './districtSeed';
import { createOrganizationSeedSlices, UMUTUZO_ORG_ID } from './organizationSeed';
import { createBuyerSeedSlices } from './buyerSeed';
import { createDeveloperSeedSlices } from './developerSeed';
import type { Organization } from '@/types/organization';

const STORAGE_KEY = 'wastrica.admin.store.v1';

let memoryDb: MockDatabase | null = null;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getStore(): MockDatabase {
  if (memoryDb) return memoryDb;

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MockDatabase;
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.alerts)) {
          if (
            !Array.isArray(parsed.companyCollections) ||
            !Array.isArray(parsed.companyDrivers) ||
            !Array.isArray(parsed.companyRoutes)
          ) {
            const slices = createCompanySeedSlices(parsed.areas ?? [], parsed.bins ?? []);
            parsed.companyDrivers = slices.companyDrivers;
            parsed.companyCollections = slices.companyCollections;
            parsed.companyRoutes = slices.companyRoutes;
            parsed.companyHotspots = slices.companyHotspots;
            parsed.companyShifts = slices.companyShifts;
            parsed.companyNotifications = slices.companyNotifications;
            const kigaliGreen = parsed.companies?.find((c) => c.id === 'comp-002');
            if (kigaliGreen) {
              kigaliGreen.name = 'Kigali Green Collect Ltd';
              kigaliGreen.contactName = 'Aline Uwase';
              kigaliGreen.contactEmail = 'company@wastrica.rw';
            }
          }
          if (
            !Array.isArray(parsed.districtPayers) ||
            !Array.isArray(parsed.districtPayments) ||
            !Array.isArray(parsed.districtCollections) ||
            !Array.isArray(parsed.districtReports) ||
            !Array.isArray(parsed.districtNotifications) ||
            !parsed.districtSettings
          ) {
            Object.assign(parsed, createDistrictSeedSlices(parsed.companyCollections ?? []));
          }
          if (
            !Array.isArray(parsed.organizations) ||
            !Array.isArray(parsed.orgWasteEvents) ||
            !Array.isArray(parsed.orgListings) ||
            !Array.isArray(parsed.orgInquiries) ||
            !Array.isArray(parsed.orgSales) ||
            !Array.isArray(parsed.orgComplianceReports) ||
            !Array.isArray(parsed.orgObligations)
          ) {
            Object.assign(parsed, createOrganizationSeedSlices());
            parsed.bins.slice(0, 5).forEach((b) => {
              b.orgId = UMUTUZO_ORG_ID;
            });
          }
          if (!parsed.users.some((u) => u.email === 'organization@wastrica.rw')) {
            parsed.users.unshift(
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
                createdAt: new Date().toISOString(),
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
                createdAt: new Date().toISOString(),
                mustChangePassword: false,
              }
            );
          }
          if (Array.isArray(parsed.orgListings)) {
            const seedListings = createOrganizationSeedSlices().orgListings;
            parsed.orgListings = parsed.orgListings.map((l) => {
              const seed = seedListings.find((s) => s.id === l.id);
              if (
                (!l.photos || l.photos.length === 0 || !l.photos[0]?.startsWith('http')) &&
                seed?.photos?.length
              ) {
                return { ...l, photos: seed.photos };
              }
              return l;
            });
          }
          if (!Array.isArray(parsed.orgObligations)) {
            parsed.orgObligations = createOrganizationSeedSlices().orgObligations;
          }
          if (!Array.isArray(parsed.orgComplianceReports)) {
            parsed.orgComplianceReports = createOrganizationSeedSlices().orgComplianceReports;
          }
          if (
            !Array.isArray(parsed.buyers) ||
            parsed.buyers.length === 0 ||
            !Array.isArray(parsed.sellerRatings) ||
            !Array.isArray(parsed.buyerNotifications) ||
            (Array.isArray(parsed.orgListings) && parsed.orgListings.length < 50)
          ) {
            const buyerSlices = createBuyerSeedSlices();
            parsed.buyers = buyerSlices.buyers;
            parsed.sellerRatings = buyerSlices.sellerRatings;
            parsed.buyerNotifications = buyerSlices.buyerNotifications;
            parsed.orgListings = buyerSlices.buyerListings;
            parsed.orgInquiries = buyerSlices.buyerInquiries;
            parsed.orgInquiryMessages = buyerSlices.buyerInquiryMessages;
            parsed.orgSales = buyerSlices.buyerSales;

            const orgMap = new Map<string, Organization>();
            for (const org of parsed.organizations ?? []) orgMap.set(org.id, org);
            for (const org of buyerSlices.verifiedOrganizations) orgMap.set(org.id, org);
            parsed.organizations = Array.from(orgMap.values());
          }
          if (!parsed.users.some((u) => u.email === 'buyer@wastrica.rw')) {
            parsed.users.unshift(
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
                createdAt: new Date().toISOString(),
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
                createdAt: new Date().toISOString(),
                mustChangePassword: false,
              }
            );
          }
          if (!Array.isArray(parsed.developerModels) || !Array.isArray(parsed.developerServices)) {
            Object.assign(parsed, createDeveloperSeedSlices());
          }
          if (!parsed.users.some((u) => u.email === 'developer@wastrica.rw')) {
            parsed.users.unshift({
              id: 'usr-dev-001',
              name: 'Didier Habimana',
              email: 'developer@wastrica.rw',
              phone: '+250 788 889 900',
              role: 'developer',
              status: 'active',
              districtId: 'dist-gasabo',
              sector: 'Kacyiru',
              createdAt: new Date().toISOString(),
              mustChangePassword: false,
            });
          }
          memoryDb = parsed;
          return memoryDb;
        }
      }
    } catch {
      // Fallback to fresh seed if localStorage is corrupted or unavailable
    }
  }

  memoryDb = createSeedDatabase();
  persistStore();
  return memoryDb;
}

export function persistStore(): void {
  if (!memoryDb) return;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
    } catch {
      // Ignore quota exceeded errors in private browsing
    }
  }
  notifyListeners();
}

export function mutateStore(updater: (db: MockDatabase) => void): MockDatabase {
  const db = getStore();
  updater(db);
  // Keep area binCounts in sync whenever bins or areas change
  const counts = new Map<string, number>();
  for (const bin of db.bins) {
    if (bin.areaId) counts.set(bin.areaId, (counts.get(bin.areaId) ?? 0) + 1);
  }
  for (const area of db.areas) {
    area.binCount = counts.get(area.id) ?? 0;
  }
  persistStore();
  return db;
}

export function resetMockStore(): MockDatabase {
  memoryDb = createSeedDatabase();
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
    } catch {
      // Ignore storage error
    }
  }
  notifyListeners();
  return memoryDb;
}


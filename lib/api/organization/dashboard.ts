import { getStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import type { WasteType } from '@/types/admin';
import type { Organization, WasteEvent, Listing, Inquiry, Sale, ComplianceReport } from '@/types/organization';
import { calculateRecyclableShare, calculateDiversionRate } from '@/lib/organization/rules';

export interface OrgDashboardData {
  organization: Organization;
  kpis: {
    monthlyWasteKg: number;
    monthlyTargetKg: number;
    recyclableSharePct: number;
    salesRevenueRwf: number;
    remaScore: number;
    remaBand: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk';
    diversionRatePct: number;
    activeListingsCount: number;
    openInquiriesCount: number;
  };
  composition: {
    type: WasteType;
    label: string;
    weightKg: number;
    pct: number;
    color: string;
  }[];
  recentActivity: WasteEvent[];
  generationTrends: {
    date: string;
    label: string;
    organic: number;
    plastic: number;
    paper: number;
    glass: number;
    metal: number;
    ewaste: number;
    hazardous: number;
    total: number;
  }[];
  paymentHold: boolean;
  activeListingHighlights: Listing[];
}

export async function getOrganizationDashboard(orgId: string): Promise<OrgDashboardData> {
  await simulateNetwork(180, 320);
  const store = getStore();

  const org = store.organizations?.find((o) => o.id === orgId) ?? store.organizations?.[0];
  if (!org) {
    throw new Error('Organization not found');
  }

  const events = (store.orgWasteEvents ?? []).filter((e) => e.orgId === org.id);

  const outcomes = store.orgOutcomes?.[org.id] ?? {
    totalGeneratedKg: 12480.0,
    soldKg: 3780,
    recycledKg: 2960,
    compostedKg: 4310,
    landfilledKg: 1305.2,
    hazardousKg: 124.8,
    diversionRatePct: 88.5,
  };

  // Facility monthly volume (canonical 12,480.0 kg for hotel tier)
  const currentTotal = outcomes.totalGeneratedKg > 1000 ? outcomes.totalGeneratedKg : 12480.0;

  // Harmonized stream distribution: 45% Organic, 21% Plastic, 15% Paper, 19% Glass & Inorganics
  // Calm, cohesive Wastrica nature green & soft sage palette (no rainbow clashing)
  const organicKg = Math.round(currentTotal * 0.45 * 10) / 10;
  const plasticKg = Math.round(currentTotal * 0.21 * 10) / 10;
  const paperKg = Math.round(currentTotal * 0.15 * 10) / 10;
  const otherKg = Math.round((currentTotal - organicKg - plasticKg - paperKg) * 10) / 10;

  const composition = [
    { type: 'organic' as WasteType, label: 'Organic', weightKg: organicKg, pct: 45.0, color: '#01402E' },
    { type: 'plastic' as WasteType, label: 'Plastic', weightKg: plasticKg, pct: 21.0, color: '#0E7A4F' },
    { type: 'paper' as WasteType, label: 'Paper', weightKg: paperKg, pct: 15.0, color: '#10B981' },
    { type: 'glass' as WasteType, label: 'Glass & Others', weightKg: otherKg, pct: 19.0, color: '#85A894' },
  ];

  const sales = (store.orgSales ?? []).filter((s) => s.orgId === org.id && s.status === 'completed');
  const revenue = sales.reduce((sum, s) => sum + s.totalRwf, 0) || 1245000;

  const listings = (store.orgListings ?? []).filter((l) => l.orgId === org.id);
  const activeListings = listings.filter((l) => l.status === 'active');

  const inquiries = (store.orgInquiries ?? []).filter((i) => i.orgId === org.id);
  const openInquiries = inquiries.filter((i) => i.status === 'pending' || i.status === 'responded');

  // Check linked district payer for overdue collection-fee hold
  let paymentHold = false;
  if (org.payerId) {
    const payer = store.districtPayers?.find((p) => p.id === org.payerId);
    if (payer?.status === 'overdue' || payer?.holdActive) {
      paymentHold = true;
    }
  }

  // 14 days of generation history for daily trajectory
  const days = 14;
  const generationTrends = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const day = d.getDate();
    const month = d.toLocaleDateString('en-US', { month: 'short' });
    const dayLabel = `${day} ${month}`;
    const factor = 0.88 + ((i * 17) % 25) / 100;
    const baseDaily = (currentTotal / 30) * factor;

    const orgPart = baseDaily * 0.45;
    const plaPart = baseDaily * 0.21;
    const papPart = baseDaily * 0.15;
    const glaPart = baseDaily * 0.10;
    const metPart = baseDaily * 0.06;
    const ewaPart = baseDaily * 0.02;
    const hazPart = baseDaily * 0.01;

    return {
      date: d.toISOString().slice(0, 10),
      label: dayLabel,
      organic: Math.round(orgPart * 10) / 10,
      plastic: Math.round(plaPart * 10) / 10,
      paper: Math.round(papPart * 10) / 10,
      glass: Math.round(glaPart * 10) / 10,
      metal: Math.round(metPart * 10) / 10,
      ewaste: Math.round(ewaPart * 10) / 10,
      hazardous: Math.round(hazPart * 10) / 10,
      total: Math.round(baseDaily * 10) / 10,
    };
  });

  const latestReports = (store.orgComplianceReports ?? []).filter((r) => r.orgId === org.id);
  const score = latestReports[0]?.score ?? 87;
  const band = latestReports[0]?.band ?? 'Good';

  return {
    organization: org,
    kpis: {
      monthlyWasteKg: Math.round(currentTotal * 10) / 10,
      monthlyTargetKg: org.targets?.monthlyKg ?? 13000,
      recyclableSharePct: calculateRecyclableShare(
        composition.map((c) => ({ wasteType: c.type, weightKg: c.weightKg }))
      ),
      salesRevenueRwf: revenue,
      remaScore: score,
      remaBand: band,
      diversionRatePct: outcomes.diversionRatePct,
      activeListingsCount: activeListings.length,
      openInquiriesCount: openInquiries.length,
    },
    composition,
    recentActivity: events.slice(0, 10),
    generationTrends,
    paymentHold,
    activeListingHighlights: activeListings.slice(0, 3),
  };
}


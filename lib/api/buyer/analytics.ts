import { getStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import { catalogByType, estimatedMonthlyVolume, topSellers } from '@/lib/selectors';
import type { WasteType } from '@/types/organization';

export interface BuyerAnalyticsData {
  range: '7d' | '30d' | '90d' | 'year';
  kpis: {
    totalSourcedKg: number;
    totalSpendRwf: number;
    avgPricePerKgRwf: number;
    purityRatePct: number;
    carbonAvoidedTonnes: number;
    activeSuppliersCount: number;
  };
  trajectory: Array<{
    label: string;
    volumeKg: number;
    spendRwf: number;
  }>;
  streamBreakdown: Array<{
    type: WasteType;
    label: string;
    color: string;
    weightKg: number;
    pct: number;
    spendRwf: number;
    avgPrice: number;
  }>;
  districtBreakdown: Array<{
    districtName: string;
    volumeKg: number;
    sellersCount: number;
    sharePct: number;
  }>;
  supplierPerformance: Array<{
    orgId: string;
    name: string;
    sector: string;
    volumeKg: number;
    spendRwf: number;
    onTimeRate: number;
    rating: number;
  }>;
  recentWeighbridgeLogs: Array<{
    id: string;
    timestamp: string;
    sellerName: string;
    wasteType: WasteType;
    netKg: number;
    tareKg: number;
    grossKg: number;
    status: 'verified' | 'flagged';
    variancePct: number;
  }>;
}

export async function getBuyerAnalytics(
  buyerId = 'byr-001',
  range: '7d' | '30d' | '90d' | 'year' = '30d'
): Promise<BuyerAnalyticsData> {
  await simulateNetwork(180, 350);
  const store = getStore();

  const volume = estimatedMonthlyVolume(store);
  const sellers = topSellers(store, 6);

  const multiplier = range === '7d' ? 0.25 : range === '90d' ? 2.8 : range === 'year' ? 11.2 : 1;

  const totalSourcedKg = Math.round(12480 * multiplier);
  const totalSpendRwf = Math.round(2150000 * multiplier);
  const avgPricePerKgRwf = Math.round(totalSpendRwf / totalSourcedKg);

  // Generate Trajectory Points
  const days = range === '7d' ? 7 : range === '30d' ? 14 : range === '90d' ? 12 : 12;
  const trajectory: BuyerAnalyticsData['trajectory'] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000 * (range === '90d' ? 7 : range === 'year' ? 30 : 1));
    const label = range === 'year'
      ? d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' })
      : `${d.getDate()} ${d.toLocaleDateString(undefined, { month: 'short' })}`;

    const baseVol = Math.round(750 + Math.sin(i * 0.8) * 220 + (i % 3) * 60);
    const vol = Math.round(baseVol * (range === 'year' ? 14 : 1));
    const spend = Math.round(vol * (avgPricePerKgRwf + (i % 4) * 8));

    trajectory.push({
      label,
      volumeKg: vol,
      spendRwf: spend,
    });
  }

  const STREAM_COLORS: Record<WasteType, string> = {
    organic: '#10B981',
    plastic: '#2563EB',
    paper: '#F59E0B',
    glass: '#06B6D4',
    metal: '#64748B',
    ewaste: '#8B5CF6',
    hazardous: '#DC2626',
  };

  const streamBreakdown: BuyerAnalyticsData['streamBreakdown'] = [
    {
      type: 'plastic',
      label: 'Plastic (PET/HDPE)',
      color: STREAM_COLORS.plastic,
      weightKg: Math.round(totalSourcedKg * 0.34),
      pct: 34,
      spendRwf: Math.round(totalSpendRwf * 0.42),
      avgPrice: 285,
    },
    {
      type: 'paper',
      label: 'Paper & Cardboard',
      color: STREAM_COLORS.paper,
      weightKg: Math.round(totalSourcedKg * 0.28),
      pct: 28,
      spendRwf: Math.round(totalSpendRwf * 0.18),
      avgPrice: 115,
    },
    {
      type: 'organic',
      label: 'Organic Compost',
      color: STREAM_COLORS.organic,
      weightKg: Math.round(totalSourcedKg * 0.22),
      pct: 22,
      spendRwf: Math.round(totalSpendRwf * 0.08),
      avgPrice: 42,
    },
    {
      type: 'glass',
      label: 'Glass Cullet',
      color: STREAM_COLORS.glass,
      weightKg: Math.round(totalSourcedKg * 0.10),
      pct: 10,
      spendRwf: Math.round(totalSpendRwf * 0.05),
      avgPrice: 68,
    },
    {
      type: 'metal',
      label: 'Scrap Metal',
      color: STREAM_COLORS.metal,
      weightKg: Math.round(totalSourcedKg * 0.04),
      pct: 4,
      spendRwf: Math.round(totalSpendRwf * 0.15),
      avgPrice: 1220,
    },
    {
      type: 'ewaste',
      label: 'Electronic Waste',
      color: STREAM_COLORS.ewaste,
      weightKg: Math.round(totalSourcedKg * 0.02),
      pct: 2,
      spendRwf: Math.round(totalSpendRwf * 0.12),
      avgPrice: 1140,
    },
  ];

  const districtBreakdown: BuyerAnalyticsData['districtBreakdown'] = [
    { districtName: 'Gasabo District', volumeKg: Math.round(totalSourcedKg * 0.44), sellersCount: 18, sharePct: 44 },
    { districtName: 'Kicukiro District', volumeKg: Math.round(totalSourcedKg * 0.24), sellersCount: 10, sharePct: 24 },
    { districtName: 'Rubavu District', volumeKg: Math.round(totalSourcedKg * 0.14), sellersCount: 6, sharePct: 14 },
    { districtName: 'Rwamagana District', volumeKg: Math.round(totalSourcedKg * 0.10), sellersCount: 4, sharePct: 10 },
    { districtName: 'Nyarugenge District', volumeKg: Math.round(totalSourcedKg * 0.08), sellersCount: 4, sharePct: 8 },
  ];

  const supplierPerformance: BuyerAnalyticsData['supplierPerformance'] = sellers.map((s, idx) => ({
    orgId: s.orgId,
    name: s.name,
    sector: s.sector,
    volumeKg: Math.round((s.monthlyKg * 0.4) * multiplier),
    spendRwf: Math.round((s.monthlyKg * 0.4 * s.priceMin * 1.1) * multiplier),
    onTimeRate: 94 + (idx % 5),
    rating: s.rating,
  }));

  const recentWeighbridgeLogs: BuyerAnalyticsData['recentWeighbridgeLogs'] = [
    {
      id: 'WB-2026-0912',
      timestamp: 'Today, 14:20',
      sellerName: 'Kigali Heights Complex',
      wasteType: 'paper',
      netKg: 4000,
      tareKg: 3200,
      grossKg: 7200,
      status: 'verified',
      variancePct: 0.2,
    },
    {
      id: 'WB-2026-0911',
      timestamp: 'Yesterday, 11:45',
      sellerName: 'Inyange Industries Masaka',
      wasteType: 'plastic',
      netKg: 3800,
      tareKg: 3180,
      grossKg: 6980,
      status: 'verified',
      variancePct: 0.1,
    },
    {
      id: 'WB-2026-0910',
      timestamp: '11 Nov 2026, 09:15',
      sellerName: 'Umutuzo Grand Hotel',
      wasteType: 'plastic',
      netKg: 2200,
      tareKg: 3190,
      grossKg: 5390,
      status: 'verified',
      variancePct: 0.4,
    },
    {
      id: 'WB-2026-0909',
      timestamp: '08 Nov 2026, 16:30',
      sellerName: 'Rutsiro Specialty Tea Factory',
      wasteType: 'plastic',
      netKg: 1560,
      tareKg: 3200,
      grossKg: 4760,
      status: 'verified',
      variancePct: 0.3,
    },
    {
      id: 'WB-2026-0908',
      timestamp: '05 Nov 2026, 10:10',
      sellerName: 'King Faisal Hospital Rwanda',
      wasteType: 'paper',
      netKg: 3200,
      tareKg: 3210,
      grossKg: 6410,
      status: 'verified',
      variancePct: 0.2,
    },
  ];

  return {
    range,
    kpis: {
      totalSourcedKg,
      totalSpendRwf,
      avgPricePerKgRwf,
      purityRatePct: 96.8,
      carbonAvoidedTonnes: Number((totalSourcedKg * 0.0012).toFixed(1)),
      activeSuppliersCount: 42,
    },
    trajectory,
    streamBreakdown,
    districtBreakdown,
    supplierPerformance,
    recentWeighbridgeLogs,
  };
}


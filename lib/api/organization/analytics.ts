import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import type { WasteType } from '@/types/admin';
import type {
  OutcomeBreakdown,
  PerformanceInsight,
  WasteEvent,
  MisclassificationReport,
} from '@/types/organization';
import { generateInsights } from '@/lib/organization/rules';

export interface AnalyticsData {
  timeRange: string;
  totalWasteKg: number;
  diversionRatePct: number;
  recyclingRatePct: number;
  outcomes: OutcomeBreakdown;
  byType: {
    type: WasteType;
    label: string;
    weightKg: number;
    pct: number;
    deltaPct: number; // vs previous period
  }[];
  dailyTrends: {
    date: string;
    dayLabel: string;
    organic: number;
    plastic: number;
    paper: number;
    glass: number;
    metal: number;
    ewaste: number;
    hazardous: number;
    total: number;
  }[];
  monthlyTrends: {
    month: string;
    organic: number;
    plastic: number;
    paper: number;
    glass: number;
    metal: number;
    ewaste: number;
    hazardous: number;
    total: number;
  }[];
  heatmap7x24: {
    dayOfWeek: number; // 0 Sun - 6 Sat
    hourOfDay: number; // 0 - 23
    weightKg: number;
    intensity: number; // 0 - 1
  }[];
  insights: PerformanceInsight[];
  activityLog: WasteEvent[];
}

export async function getOrganizationAnalytics(
  orgId: string,
  range: '7d' | '30d' | '90d' | 'year' = '30d'
): Promise<AnalyticsData> {
  await simulateNetwork(200, 350);
  const store = getStore();

  const org = store.organizations?.find((o) => o.id === orgId) ?? store.organizations?.[0];
  const outcomes = store.orgOutcomes?.[org?.id ?? ''] ?? {
    totalGeneratedKg: 12480,
    soldKg: 3780,
    recycledKg: 2960,
    compostedKg: 4310,
    landfilledKg: 1305.2,
    hazardousKg: 124.8,
    diversionRatePct: 88.5,
  };

  const events = (store.orgWasteEvents ?? []).filter((e) => e.orgId === org?.id);

  const byType = [
    { type: 'organic' as WasteType, label: 'Organic', weightKg: 5616.0, pct: 45.0, deltaPct: -3.2 },
    { type: 'plastic' as WasteType, label: 'Plastic', weightKg: 2620.8, pct: 21.0, deltaPct: 4.8 },
    { type: 'paper' as WasteType, label: 'Paper / Cardboard', weightKg: 1872.0, pct: 15.0, deltaPct: 1.5 },
    { type: 'glass' as WasteType, label: 'Glass', weightKg: 1248.0, pct: 10.0, deltaPct: -0.8 },
    { type: 'metal' as WasteType, label: 'Metal', weightKg: 748.8, pct: 6.0, deltaPct: 0.2 },
    { type: 'ewaste' as WasteType, label: 'E-Waste', weightKg: 249.6, pct: 2.0, deltaPct: 0.0 },
    { type: 'hazardous' as WasteType, label: 'Hazardous', weightKg: 124.8, pct: 1.0, deltaPct: -12.5 },
  ];

  // Daily trends for last 30 days
  const dailyTrends = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const factor = 0.8 + ((i * 7) % 40) / 100;
    const dailyBase = (12480 / 30) * factor;

    return {
      date: d.toISOString().slice(0, 10),
      dayLabel: d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      organic: Math.round(dailyBase * 0.45 * 10) / 10,
      plastic: Math.round(dailyBase * 0.21 * 10) / 10,
      paper: Math.round(dailyBase * 0.15 * 10) / 10,
      glass: Math.round(dailyBase * 0.10 * 10) / 10,
      metal: Math.round(dailyBase * 0.06 * 10) / 10,
      ewaste: Math.round(dailyBase * 0.02 * 10) / 10,
      hazardous: Math.round(dailyBase * 0.01 * 10) / 10,
      total: Math.round(dailyBase * 10) / 10,
    };
  });

  // Monthly trends for last 6 months
  const monthlyTrends = [
    { month: 'Jun 2026', organic: 5800, plastic: 2900, paper: 1950, glass: 1300, metal: 800, ewaste: 300, hazardous: 160, total: 13210 },
    { month: 'Jul 2026', organic: 5750, plastic: 2820, paper: 1910, glass: 1280, metal: 780, ewaste: 280, hazardous: 150, total: 12970 },
    { month: 'Aug 2026', organic: 5690, plastic: 2750, paper: 1890, glass: 1260, metal: 760, ewaste: 260, hazardous: 140, total: 12750 },
    { month: 'Sep 2026', organic: 5650, plastic: 2700, paper: 1880, glass: 1250, metal: 750, ewaste: 250, hazardous: 135, total: 12615 },
    { month: 'Oct 2026', organic: 5630, plastic: 2650, paper: 1875, glass: 1250, metal: 750, ewaste: 250, hazardous: 130, total: 12535 },
    { month: 'Nov 2026', organic: 5616, plastic: 2620.8, paper: 1872, glass: 1248, metal: 748.8, ewaste: 249.6, hazardous: 124.8, total: 12480 },
  ];

  // 7x24 heatmap
  const heatmap7x24: { dayOfWeek: number; hourOfDay: number; weightKg: number; intensity: number }[] = [];
  for (let dow = 0; dow < 7; dow++) {
    for (let h = 0; h < 24; h++) {
      const isDaytime = h >= 6 && h <= 21;
      const isMealPeak = (h >= 7 && h <= 9) || (h >= 12 && h <= 14) || (h >= 19 && h <= 21);
      let weight = isDaytime ? 5 + Math.random() * 15 : 0.5 + Math.random() * 2;
      if (isMealPeak) weight += 18 + Math.random() * 12;
      const intensity = Math.min(1, weight / 35);
      heatmap7x24.push({
        dayOfWeek: dow,
        hourOfDay: h,
        weightKg: Math.round(weight * 10) / 10,
        intensity: Math.round(intensity * 100) / 100,
      });
    }
  }

  const insights = generateInsights(events, org?.targets ?? { monthlyKg: 13000, recyclingPct: 35 });

  return {
    timeRange: range,
    totalWasteKg: outcomes.totalGeneratedKg,
    diversionRatePct: outcomes.diversionRatePct,
    recyclingRatePct: 36.0,
    outcomes,
    byType,
    dailyTrends,
    monthlyTrends,
    heatmap7x24,
    insights,
    activityLog: events,
  };
}

export async function reportMisclassification(report: {
  orgId: string;
  eventId: string;
  binId: string;
  detectedType: WasteType;
  correctedType: WasteType;
  notes: string;
}): Promise<MisclassificationReport> {
  await simulateNetwork(200, 400);

  const newReport: MisclassificationReport = {
    id: `misc-${Date.now()}`,
    orgId: report.orgId,
    eventId: report.eventId,
    binId: report.binId,
    detectedType: report.detectedType,
    correctedType: report.correctedType,
    notes: report.notes,
    status: 'submitted',
    reportedAt: new Date().toISOString(),
  };

  mutateStore((store) => {
    store.orgMisclassifications = store.orgMisclassifications ?? [];
    store.orgMisclassifications.unshift(newReport);
  });

  return newReport;
}


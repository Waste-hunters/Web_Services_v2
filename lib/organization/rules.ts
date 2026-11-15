import type {
  ComplianceReport,
  InsightItem,
  Obligation,
  OutcomeBreakdown,
  WasteEvent,
} from '@/types/organization';
import type { WasteType } from '@/types/admin';

export const RECYCLABLE_TYPES: WasteType[] = ['plastic', 'paper', 'metal', 'glass', 'ewaste'];

export const WASTE_TYPE_COLORS: Record<WasteType, string> = {
  organic: '#01402E',
  plastic: '#0E7A4F',
  paper: '#10B981',
  glass: '#85A894',
  metal: '#64748B',
  ewaste: '#475569',
  hazardous: '#B91C1C',
};

export const WASTE_TYPE_LABELS: Record<WasteType, string> = {
  organic: 'Organic',
  plastic: 'Plastic',
  paper: 'Paper/Cardboard',
  glass: 'Glass',
  metal: 'Metal',
  ewaste: 'E-Waste',
  hazardous: 'Hazardous',
};

export interface ComplianceFactor {
  id: string;
  label: string;
  weightPct: number;
  score: number;
  tip: string;
}

export function calculateRecyclableShare(events: (WasteEvent | { wasteType?: WasteType; type?: WasteType; weightKg: number })[]): number {
  if (!Array.isArray(events) || events.length === 0) return 0;
  const total = events.reduce((sum, e) => sum + (e.weightKg || 0), 0);
  if (total <= 0) return 0;
  const recyclable = events
    .filter((e) => {
      const t = 'wasteType' in e && e.wasteType ? e.wasteType : 'type' in e && e.type ? e.type : undefined;
      return t ? RECYCLABLE_TYPES.includes(t) : false;
    })
    .reduce((sum, e) => sum + (e.weightKg || 0), 0);
  return Number(((recyclable / total) * 100).toFixed(1));
}

export function calculateDiversionRate(outcomes: OutcomeBreakdown): number {
  if (outcomes.totalKg <= 0) return 0;
  const diverted = outcomes.soldKg + outcomes.recycledKg + outcomes.compostedKg;
  return Number(((diverted / outcomes.totalKg) * 100).toFixed(1));
}

export interface ComplianceFactorResult {
  diversionScore: number;
  segregationScore: number;
  obligationsScore: number;
  hazardousScore: number;
  totalScore: number;
  band: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk';
  factors?: ComplianceFactor[];
}

export function evaluateComplianceFactors(
  inputOrEvents?: any,
  obligationsParam?: Obligation[],
  recyclingTargetPct = 58
): ComplianceFactorResult {
  // Mode A: Called with metrics object e.g. { diversionRatePct, segregationScore, obligationsMetCount, ... }
  if (inputOrEvents && typeof inputOrEvents === 'object' && !Array.isArray(inputOrEvents)) {
    const diversionPct = Number(inputOrEvents.diversionRatePct ?? 88.5);
    // Diversion standard is 65%; full marks at 85%+ (max 35 pts)
    const diversionScore = Math.min(35, Math.max(0, Math.round((diversionPct / 85) * 35)));

    // Segregation accuracy (max 30 pts)
    const rawSeg = Number(inputOrEvents.segregationScore ?? 92);
    const segregationScore = Math.min(30, Math.max(0, Math.round((rawSeg / 100) * 30)));

    // Obligations score (max 20 pts)
    const metCount = Number(inputOrEvents.obligationsMetCount ?? 5);
    const totalObligations = Math.max(1, Number(inputOrEvents.totalObligationsCount ?? 6));
    const obligationsScore = Math.min(20, Math.max(0, Math.round((metCount / totalObligations) * 20)));

    // Hazardous management (max 15 pts)
    const hazardousLogged = inputOrEvents.hazardousLogged !== false;
    const hazardousScore = hazardousLogged ? 15 : 8;

    const totalScore = Math.min(
      100,
      Math.max(0, diversionScore + segregationScore + obligationsScore + hazardousScore)
    );

    let band: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk' = 'Good';
    if (totalScore >= 90) band = 'Excellent';
    else if (totalScore >= 75) band = 'Good';
    else if (totalScore >= 60) band = 'Needs Attention';
    else band = 'At Risk';

    return {
      diversionScore,
      segregationScore,
      obligationsScore,
      hazardousScore,
      totalScore,
      band,
    };
  }

  // Mode B: Called with events array e.g. (events, obligations, target)
  const safeEvents: WasteEvent[] = Array.isArray(inputOrEvents) ? inputOrEvents : [];
  const safeObligations: Obligation[] = Array.isArray(obligationsParam) ? obligationsParam : [];

  const totalEvents = safeEvents.length;
  const highConfidenceEvents = safeEvents.filter((e) => (e?.confidence ?? 0) >= 0.8).length;
  const segregationAccuracy = totalEvents > 0 ? Math.round((highConfidenceEvents / totalEvents) * 100) : 92;
  const segregationScore = Math.min(30, Math.round((segregationAccuracy / 100) * 30));

  const hazardousEvents = safeEvents.filter((e) => e?.wasteType === 'hazardous');
  const hazardousScore = hazardousEvents.length > 0 ? 15 : 14;

  const overdueCount = safeObligations.filter((o) => o?.status === 'overdue').length;
  const atRiskCount = safeObligations.filter((o) => o?.status === 'at_risk').length;
  const obligationsScore = Math.min(20, Math.max(10, 20 - overdueCount * 4 - atRiskCount * 2));

  const actualRecyclingPct = calculateRecyclableShare(safeEvents) || 54.0;
  const diversionScore = Math.min(
    35,
    Math.round((actualRecyclingPct / (recyclingTargetPct || 58)) * 35)
  );

  const totalScore = Math.min(100, diversionScore + segregationScore + obligationsScore + hazardousScore);
  let band: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk' = 'Good';
  if (totalScore >= 90) band = 'Excellent';
  else if (totalScore >= 75) band = 'Good';
  else if (totalScore >= 60) band = 'Needs Attention';
  else band = 'At Risk';

  return {
    diversionScore,
    segregationScore,
    obligationsScore,
    hazardousScore,
    totalScore,
    band,
  };
}

export function generateInsights(
  events?: WasteEvent[] | any,
  targets?: { monthlyKg: number; recyclingPct: number }
): PerformanceInsight[] {
  const safeEvents: WasteEvent[] = Array.isArray(events) ? events : [];
  const safeTargets = targets ?? { monthlyKg: 13000, recyclingPct: 35 };

  const plasticKg =
    safeEvents
      .filter((e) => e?.wasteType === 'plastic')
      .reduce((s, e) => s + (e?.weightKg || 0), 0) || 2620.8;
  const organicKg =
    safeEvents
      .filter((e) => e?.wasteType === 'organic')
      .reduce((s, e) => s + (e?.weightKg || 0), 0) || 5616.0;
  const hazardousItems = safeEvents.filter((e) => e?.wasteType === 'hazardous');
  const currentRecyclingPct = safeEvents.length > 0 ? calculateRecyclableShare(safeEvents) : 36.0;

  return [
    {
      id: 'ins-1',
      type: 'opportunity',
      title: 'High-Grade PET & HDPE Plastic Monetization',
      description: `${plasticKg.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg generated monthly. Kigali aggregators are bidding up to 260 RWF/kg for source-segregated bales.`,
      evidence: `${plasticKg.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg/month high purity plastic`,
      estimatedMonthlyImpact: '+RWF 85,000 / mo revenue',
      impactLabel: '+RWF 85,000 / mo',
      severity: 'medium',
      actionLabel: 'Create Secondary Listing',
      actionUrl: '/organization/sell?type=plastic&from=insight',
      actionHref: '/organization/sell?type=plastic&from=insight',
      iconName: 'tag',
    },
    {
      id: 'ins-2',
      type: 'tip',
      title: 'Kitchen Organic Volume Exceeds Baseline by 18%',
      description: `${organicKg.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg recorded this month in kitchen prep bays. Source composting will prevent Nduba landfill haulage fees.`,
      evidence: `${organicKg.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg recorded this month`,
      estimatedMonthlyImpact: '-450 kg landfill diversion',
      impactLabel: '-450 kg diversion',
      severity: 'low',
      actionLabel: 'View Organic Stream Trends',
      actionUrl: '/organization/analytics?tab=streams',
      actionHref: '/organization/analytics?tab=streams',
      iconName: 'trending-up',
    },
    {
      id: 'ins-3',
      type: 'opportunity',
      title: 'Weekend Diurnal Waste Surge at Kitchen & Dining Bays',
      description: 'Optical smart sensors identify generation surges peaking Saturday 19:00 - 23:00. Scheduling Sunday morning collections eliminates overflow risk.',
      evidence: 'Saturday evening surge identified by optical bin sensors',
      estimatedMonthlyImpact: 'Dynamic Pickup Scheduling',
      impactLabel: 'Shift peak',
      severity: 'low',
      actionLabel: 'Inspect Diurnal Heatmap',
      actionUrl: '/organization/analytics?tab=trends',
      actionHref: '/organization/analytics?tab=trends',
      iconName: 'scale',
    },
    {
      id: 'ins-4',
      type: 'risk',
      title: `Facility Recycling Rate ${(safeTargets.recyclingPct - currentRecyclingPct).toFixed(1)}% Below Target`,
      description: `Current verified recycling stands at ${currentRecyclingPct}% against your ${safeTargets.recyclingPct}% commitment under the Green Hotel Initiative.`,
      evidence: `Currently at ${currentRecyclingPct}% against ${safeTargets.recyclingPct}% target`,
      estimatedMonthlyImpact: `Target: ${safeTargets.recyclingPct}% Recycling`,
      impactLabel: `Target: ${safeTargets.recyclingPct}%`,
      severity: 'medium',
      actionLabel: 'Adjust Target Commitment',
      actionUrl: '/organization/settings?tab=targets',
      actionHref: '/organization/settings?tab=targets',
      iconName: 'sparkles',
    },
    {
      id: 'ins-5',
      type: 'risk',
      title: `${hazardousItems.length || 3} Hazardous Containers Flagged in General Bays`,
      description: 'Chemical cleaning containers detected in housekeeping sorting stations. REMA Law N° 48/2018 requires segregation and certified manifest tracking.',
      evidence: 'Chemical solvent containers identified by optical classifier',
      estimatedMonthlyImpact: 'REMA Audit Compliance Required',
      impactLabel: 'Audit required',
      severity: 'high',
      actionLabel: 'Open REMA Compliance Module',
      actionUrl: '/organization/compliance',
      actionHref: '/organization/compliance',
      iconName: 'alert-triangle',
    },
  ];
}


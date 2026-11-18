import type { MockDatabase } from '@/lib/mock/seed';
import type { WasteType } from '@/types/admin';
import type {
  DeveloperModelVersion,
  DeveloperErrorIssue,
  DeveloperService,
  DeveloperIncident,
  DeveloperIntegration,
  DeveloperEndpoint,
  DeveloperWebhook,
} from '@/types/developer';

export interface DeveloperKpiData {
  edgeFieldAccuracy: {
    value: number;
    target: number;
    deltaPts: number;
    trend: number[];
  };
  cloudAccuracy: {
    value: number;
    target: number;
    deltaPts: number;
    trend: number[];
  };
  escalationRate: {
    value: number;
    targetMin: number;
    targetMax: number;
    deltaPts: number;
    trend: number[];
  };
  inferenceLatency: {
    averageMs: number;
    p95Ms: number;
    targetMaxMs: number;
    deltaMs: number;
    trend: number[];
  };
  classificationsToday: {
    total: number;
    escalatedPct: number;
    trend: number[];
  };
  openFeedbackReports: {
    total: number;
    olderThan7d: number;
    trend: number[];
  };
}

export function selectDeveloperKpis(db: MockDatabase): DeveloperKpiData {
  return {
    edgeFieldAccuracy: {
      value: 87.4,
      target: 85.0,
      deltaPts: 0.6,
      trend: [86.2, 86.5, 86.8, 86.9, 87.1, 87.3, 87.4],
    },
    cloudAccuracy: {
      value: 94.1,
      target: 93.0,
      deltaPts: 0.3,
      trend: [93.6, 93.7, 93.8, 93.9, 94.0, 94.0, 94.1],
    },
    escalationRate: {
      value: 23.0,
      targetMin: 20.0,
      targetMax: 30.0,
      deltaPts: -1.2,
      trend: [24.5, 24.2, 23.9, 23.6, 23.4, 23.1, 23.0],
    },
    inferenceLatency: {
      averageMs: 214,
      p95Ms: 412,
      targetMaxMs: 500,
      deltaMs: -8,
      trend: [226, 222, 219, 218, 216, 215, 214],
    },
    classificationsToday: {
      total: 31420,
      escalatedPct: 23.0,
      trend: [27800, 28900, 29400, 30100, 30800, 31100, 31420],
    },
    openFeedbackReports: {
      total: 14,
      olderThan7d: 3,
      trend: [18, 17, 16, 16, 15, 15, 14],
    },
  };
}

export interface AccuracyOverTimePoint {
  date: string;
  edgeAccuracy: number;
  cloudAccuracy: number;
  sampleSize: number;
  deploymentMarker?: string;
}

export function selectAccuracyOverTime(
  db: MockDatabase,
  range: '7d' | '30d' | '90d' = '30d'
): AccuracyOverTimePoint[] {
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const result: AccuracyOverTimePoint[] = [];
  const now = new Date('2026-11-16T10:00:00Z');

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const progress = 1 - i / days;
    const edge = Number((85.9 + 1.5 * progress + (Math.sin(i * 0.8) * 0.25)).toFixed(1));
    const cloud = Number((93.5 + 0.6 * progress + (Math.cos(i * 0.6) * 0.2)).toFixed(1));

    let marker: string | undefined = undefined;
    if (i === 15) marker = 'v2.3.1 deployed';

    result.push({
      date: dateStr,
      edgeAccuracy: edge,
      cloudAccuracy: cloud,
      sampleSize: 1400 + Math.floor(Math.sin(i) * 120),
      deploymentMarker: marker,
    });
  }

  return result;
}

export interface AccuracyByWasteTypeItem {
  type: WasteType;
  label: string;
  accuracy: number;
  labeledEvents: number;
  belowTarget: boolean;
  color: string;
}

export function selectAccuracyByWasteType(db: MockDatabase): AccuracyByWasteTypeItem[] {
  return [
    { type: 'organic', label: 'Organic Compost', accuracy: 90.0, labeledEvents: 18420, belowTarget: false, color: '#16A34A' },
    { type: 'plastic', label: 'Plastic (PET/HDPE)', accuracy: 87.0, labeledEvents: 9310, belowTarget: false, color: '#2563EB' },
    { type: 'paper', label: 'Paper & Cardboard', accuracy: 86.5, labeledEvents: 7260, belowTarget: false, color: '#D97706' },
    { type: 'glass', label: 'Glass Cullet', accuracy: 85.0, labeledEvents: 3980, belowTarget: false, color: '#0891B2' },
    { type: 'metal', label: 'Scrap Metal', accuracy: 83.0, labeledEvents: 2870, belowTarget: true, color: '#64748B' },
    { type: 'ewaste', label: 'Electronic & Battery', accuracy: 78.0, labeledEvents: 1060, belowTarget: true, color: '#7C3AED' },
    { type: 'hazardous', label: 'Hazardous Chemicals', accuracy: 75.0, labeledEvents: 420, belowTarget: true, color: '#DC2626' },
  ];
}

export interface ConfusionMatrixCell {
  trueType: WasteType;
  predType: WasteType;
  count: number;
  pct: number;
  isDiagonal: boolean;
}

export function selectConfusionMatrix(db: MockDatabase): {
  types: WasteType[];
  typeLabels: Record<WasteType, string>;
  cells: ConfusionMatrixCell[];
  topConfusions: { trueLabel: string; predLabel: string; pct: number }[];
} {
  const types: WasteType[] = ['organic', 'plastic', 'paper', 'glass', 'metal', 'ewaste', 'hazardous'];
  const typeLabels: Record<WasteType, string> = {
    organic: 'Organic',
    plastic: 'Plastic',
    paper: 'Paper',
    glass: 'Glass',
    metal: 'Metal',
    ewaste: 'E-Waste',
    hazardous: 'Hazardous',
  };

  const matrixPct: Record<WasteType, Record<WasteType, number>> = {
    organic:   { organic: 90.0, plastic: 1.5, paper: 4.1, glass: 1.0, metal: 1.2, ewaste: 1.2, hazardous: 1.0 },
    plastic:   { organic: 1.2, plastic: 87.0, paper: 3.5, glass: 4.0, metal: 2.5, ewaste: 1.0, hazardous: 0.8 },
    paper:     { organic: 6.3, plastic: 2.2, paper: 86.5, glass: 1.5, metal: 1.8, ewaste: 1.0, hazardous: 0.7 },
    glass:     { organic: 1.0, plastic: 5.9, paper: 1.8, glass: 85.0, metal: 4.2, ewaste: 1.1, hazardous: 1.0 },
    metal:     { organic: 1.2, plastic: 6.1, paper: 1.5, glass: 3.5, metal: 83.0, ewaste: 2.8, hazardous: 1.9 },
    ewaste:    { organic: 1.0, plastic: 3.2, paper: 1.4, glass: 2.5, metal: 8.4, ewaste: 78.0, hazardous: 5.5 },
    hazardous: { organic: 2.0, plastic: 7.0, paper: 1.5, glass: 3.2, metal: 5.5, ewaste: 5.8, hazardous: 75.0 },
  };

  const totals: Record<WasteType, number> = {
    organic: 18420,
    plastic: 9310,
    paper: 7260,
    glass: 3980,
    metal: 2870,
    ewaste: 1060,
    hazardous: 420,
  };

  const cells: ConfusionMatrixCell[] = [];
  for (const t of types) {
    for (const p of types) {
      const pct = matrixPct[t][p];
      const count = Math.round((totals[t] * pct) / 100);
      cells.push({
        trueType: t,
        predType: p,
        count,
        pct,
        isDiagonal: t === p,
      });
    }
  }

  const topConfusions = [
    { trueLabel: 'E-Waste', predLabel: 'Metal', pct: 8.4 },
    { trueLabel: 'Hazardous', predLabel: 'Plastic', pct: 7.0 },
    { trueLabel: 'Paper & Cardboard', predLabel: 'Organic', pct: 6.3 },
  ];

  return { types, typeLabels, cells, topConfusions };
}

export interface ConfidenceBin {
  binRange: string;
  minConf: number;
  maxConf: number;
  count: number;
  pct: number;
  isEscalated: boolean;
}

export function selectConfidenceDistribution(db: MockDatabase): {
  bins: ConfidenceBin[];
  escalatedPct: number;
  confidentPct: number;
  medianByWasteType: { type: WasteType; label: string; median: number }[];
} {
  const bins: ConfidenceBin[] = [];
  const rawCounts = [
    120, 180, 240, 310, 420, 560, 710, 890, 1140, 1420, 1680, 1920, 2240, 2680, 3120, 3940, 4820, 5840, 6920, 8210,
  ];
  const total = rawCounts.reduce((a, b) => a + b, 0);

  for (let i = 0; i < 20; i++) {
    const minConf = Number((i * 0.05).toFixed(2));
    const maxConf = Number(((i + 1) * 0.05).toFixed(2));
    const count = rawCounts[i];
    const pct = Number(((count / total) * 100).toFixed(1));
    bins.push({
      binRange: `${minConf.toFixed(2)}-${maxConf.toFixed(2)}`,
      minConf,
      maxConf,
      count,
      pct,
      isEscalated: maxConf <= 0.8,
    });
  }

  return {
    bins,
    escalatedPct: 23.0,
    confidentPct: 77.0,
    medianByWasteType: [
      { type: 'organic', label: 'Organic Compost', median: 0.94 },
      { type: 'plastic', label: 'Plastic (PET/HDPE)', median: 0.91 },
      { type: 'paper', label: 'Paper & Cardboard', median: 0.89 },
      { type: 'glass', label: 'Glass Cullet', median: 0.88 },
      { type: 'metal', label: 'Scrap Metal', median: 0.86 },
      { type: 'ewaste', label: 'Electronic & Battery', median: 0.81 },
      { type: 'hazardous', label: 'Hazardous Chemicals', median: 0.79 },
    ],
  };
}

export interface LatencyPoint {
  timeLabel: string;
  p50Ms: number;
  p95Ms: number;
  avgMs: number;
}

export function selectLatencyTelemetry(db: MockDatabase): {
  points24h: LatencyPoint[];
  avgMs: number;
  p50Ms: number;
  p95Ms: number;
  thresholdMs: number;
} {
  const points24h: LatencyPoint[] = Array.from({ length: 24 }).map((_, i) => {
    const hour = `${String(i).padStart(2, '0')}:00`;
    const p50 = Math.round(195 + Math.sin(i * 0.5) * 14);
    const p95 = Math.round(408 + Math.cos(i * 0.6) * 18);
    const avg = Math.round((p50 + p95) / 2.8);
    return { timeLabel: hour, p50Ms: p50, p95Ms: p95, avgMs: avg };
  });

  return {
    points24h,
    avgMs: 214,
    p50Ms: 198,
    p95Ms: 412,
    thresholdMs: 500,
  };
}

export interface DatasetCoverageItem {
  type: WasteType;
  label: string;
  imagesCount: number;
  targetMinimum: number;
  belowMinimum: boolean;
  color: string;
}

export function selectTrainingDataCoverage(db: MockDatabase): {
  items: DatasetCoverageItem[];
  totalImages: number;
  targetMinimum: number;
} {
  const items: DatasetCoverageItem[] = [
    { type: 'organic', label: 'Organic Compost', imagesCount: 7800, targetMinimum: 5000, belowMinimum: false, color: '#16A34A' },
    { type: 'plastic', label: 'Plastic (PET/HDPE)', imagesCount: 7100, targetMinimum: 5000, belowMinimum: false, color: '#2563EB' },
    { type: 'paper', label: 'Paper & Cardboard', imagesCount: 6200, targetMinimum: 5000, belowMinimum: false, color: '#D97706' },
    { type: 'glass', label: 'Glass Cullet', imagesCount: 5300, targetMinimum: 5000, belowMinimum: false, color: '#0891B2' },
    { type: 'metal', label: 'Scrap Metal', imagesCount: 5150, targetMinimum: 5000, belowMinimum: false, color: '#64748B' },
    { type: 'ewaste', label: 'Electronic & Battery', imagesCount: 4200, targetMinimum: 5000, belowMinimum: true, color: '#7C3AED' },
    { type: 'hazardous', label: 'Hazardous Chemicals', imagesCount: 2350, targetMinimum: 5000, belowMinimum: true, color: '#DC2626' },
  ];

  return {
    items,
    totalImages: items.reduce((sum, item) => sum + item.imagesCount, 0),
    targetMinimum: 5000,
  };
}

export interface LowAccuracyDeviceItem {
  binId: string;
  binCode: string;
  orgName: string;
  locationLabel: string;
  labeledEvents: number;
  fieldAccuracy: number;
  escalationRate: number;
  topConfusion: string;
}

export function selectLowAccuracyDevices(db: MockDatabase): LowAccuracyDeviceItem[] {
  return [
    {
      binId: 'bin-0049',
      binCode: 'BIN-GAS-0049',
      orgName: 'Nyungwe Hypermarket',
      locationLabel: 'Basement Loading Bay 2 (Poor Lighting)',
      labeledEvents: 342,
      fieldAccuracy: 71.2,
      escalationRate: 38.4,
      topConfusion: 'Hazardous -> Plastic (14.2%)',
    },
    {
      binId: 'bin-0018',
      binCode: 'BIN-KIC-0018',
      orgName: 'Inyange Agro Processing',
      locationLabel: 'Bottling Waste Sorter East',
      labeledEvents: 890,
      fieldAccuracy: 79.5,
      escalationRate: 29.1,
      topConfusion: 'Glass -> Plastic (8.2%)',
    },
    {
      binId: 'bin-0072',
      binCode: 'BIN-NYA-0072',
      orgName: 'Kigali Craft Textiles',
      locationLabel: 'Dye Storage Disposal Area',
      labeledEvents: 215,
      fieldAccuracy: 80.4,
      escalationRate: 27.6,
      topConfusion: 'Hazardous -> Metal (6.8%)',
    },
    {
      binId: 'bin-0104',
      binCode: 'BIN-GAS-0104',
      orgName: 'Kigali Heights Complex',
      locationLabel: 'Terrace Food Court B',
      labeledEvents: 640,
      fieldAccuracy: 81.8,
      escalationRate: 26.2,
      topConfusion: 'Paper -> Organic (6.5%)',
    },
    {
      binId: 'bin-0001',
      binCode: 'BIN-KIM-0001',
      orgName: 'Umutuzo Grand Hotel',
      locationLabel: 'Main Kitchen Scullery',
      labeledEvents: 1420,
      fieldAccuracy: 89.2,
      escalationRate: 12.1,
      topConfusion: 'Organic -> Paper (3.1%)',
    },
    {
      binId: 'bin-0002',
      binCode: 'BIN-KIM-0002',
      orgName: 'Umutuzo Grand Hotel',
      locationLabel: 'Guest Wing Recycling Hub',
      labeledEvents: 810,
      fieldAccuracy: 91.0,
      escalationRate: 11.8,
      topConfusion: 'Plastic -> Glass (2.4%)',
    },
    {
      binId: 'bin-0130',
      binCode: 'BIN-MUS-0130',
      orgName: 'Musanze Mountain Inn',
      locationLabel: 'Banquet Hall Waste Station',
      labeledEvents: 412,
      fieldAccuracy: 82.6,
      escalationRate: 24.5,
      topConfusion: 'Glass -> Plastic (5.1%)',
    },
    {
      binId: 'bin-0089',
      binCode: 'BIN-RUB-0089',
      orgName: 'Rubavu Port Depot',
      locationLabel: 'Dockside Sorting Point',
      labeledEvents: 530,
      fieldAccuracy: 83.1,
      escalationRate: 25.0,
      topConfusion: 'E-Waste -> Metal (7.4%)',
    },
  ];
}

export interface FeedbackReportCardItem {
  id: string;
  eventId: string;
  orgName: string;
  locationLabel: string;
  predictedType: WasteType;
  confidencePct: number;
  reportedType: WasteType;
  note: string;
  createdAt: string;
  ageDays: number;
  status: 'open' | 'confirmed' | 'rejected' | 'needs_info';
  imagePlaceholder: string;
}

export function selectFeedbackReports(db: MockDatabase): FeedbackReportCardItem[] {
  const seedReports: FeedbackReportCardItem[] = [
    {
      id: 'fb-01',
      eventId: 'EV-8F3A21C9',
      orgName: 'Umutuzo Grand Hotel',
      locationLabel: 'Kitchen Food Sorter B',
      predictedType: 'plastic',
      confidencePct: 74,
      reportedType: 'organic',
      note: 'Waxed vegetable parchment paper with food residue was classified as plastic film.',
      createdAt: '2026-11-06T11:20:00Z',
      ageDays: 10,
      status: 'open',
      imagePlaceholder: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fb-02',
      eventId: 'EV-4D2A90C1',
      orgName: 'Nyungwe Hypermarket',
      locationLabel: 'Electronics Counter Bin',
      predictedType: 'metal',
      confidencePct: 69,
      reportedType: 'ewaste',
      note: 'Lithium power bank labeled as general scrap metal.',
      createdAt: '2026-11-08T09:15:00Z',
      ageDays: 8,
      status: 'open',
      imagePlaceholder: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fb-03',
      eventId: 'EV-1A9E33F7',
      orgName: 'Inyange Agro Processing',
      locationLabel: 'Packaging Line 3',
      predictedType: 'plastic',
      confidencePct: 76,
      reportedType: 'paper',
      note: 'Poly-coated juice carton detected as rigid HDPE.',
      createdAt: '2026-11-09T14:30:00Z',
      ageDays: 7,
      status: 'open',
      imagePlaceholder: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fb-04',
      eventId: 'EV-7C4E10B2',
      orgName: 'Kigali Heights Complex',
      locationLabel: 'Level 2 Food Court',
      predictedType: 'organic',
      confidencePct: 71,
      reportedType: 'paper',
      note: 'Unbleached cardboard packaging labeled as organic compost.',
      createdAt: '2026-11-13T10:00:00Z',
      ageDays: 3,
      status: 'open',
      imagePlaceholder: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fb-05',
      eventId: 'EV-9D8B44A3',
      orgName: 'Ubumwe Medical Center',
      locationLabel: 'Clinic Logistics Sorting Bay',
      predictedType: 'plastic',
      confidencePct: 64,
      reportedType: 'hazardous',
      note: 'Chemical reagent bottle with hazard symbol mislabeled as PET plastic.',
      createdAt: '2026-11-14T16:20:00Z',
      ageDays: 2,
      status: 'open',
      imagePlaceholder: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=400&q=80',
    },
  ];

  return seedReports;
}

export interface AlertRuleItem {
  id: string;
  name: string;
  description: string;
  condition: string;
  threshold: string;
  status: 'ok' | 'firing';
  lastTriggeredAt?: string;
  firingMessage?: string;
}

export function selectAlertRules(db: MockDatabase): AlertRuleItem[] {
  return [
    {
      id: 'rule-01',
      name: 'Field Accuracy Floor',
      description: 'Overall edge model field accuracy drops below minimum threshold',
      condition: 'Field accuracy < 85% for 3 days',
      threshold: '85.0%',
      status: 'ok',
      lastTriggeredAt: '2026-10-18T04:12:00Z',
    },
    {
      id: 'rule-02',
      name: 'Cloud Escalation Rate Ceiling',
      description: 'Proportion of edge classifications escalated to cloud vision exceeds budget',
      condition: 'Escalation rate > 30% for 6 hours',
      threshold: '30.0%',
      status: 'ok',
      lastTriggeredAt: '2026-11-02T19:00:00Z',
    },
    {
      id: 'rule-03',
      name: 'p95 Latency SLA Budget',
      description: '95th percentile inference latency exceeds edge device budget',
      condition: 'p95 latency > 500 ms for 1 hour',
      threshold: '500 ms',
      status: 'ok',
      lastTriggeredAt: '2026-11-09T14:40:00Z',
    },
    {
      id: 'rule-04',
      name: 'Class-Level Accuracy Drift',
      description: 'Any individual waste category experiences significant accuracy decline',
      condition: 'Any waste type drops > 5.0 pts vs prior week',
      threshold: '5.0 pts drop',
      status: 'firing',
      lastTriggeredAt: '2026-11-16T08:00:00Z',
      firingMessage: 'AI accuracy drift: E-Waste dropped 5.2 points against last week (78.0%).',
    },
  ];
}


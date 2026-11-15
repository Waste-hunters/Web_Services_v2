import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import type {
  ComplianceReport,
  Obligation,
  ComplianceFactors,
} from '@/types/organization';
import { evaluateComplianceFactors } from '@/lib/organization/rules';

export interface ComplianceData {
  score: number;
  band: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk';
  factors: ComplianceFactors;
  obligations: Obligation[];
  reports: ComplianceReport[];
  automation: {
    enabled: boolean;
    autoSubmitToRema: boolean;
    frequency: 'monthly' | 'quarterly';
    notifyEmail: string;
    includeHazardousManifest: boolean;
  };
}

export async function getOrganizationCompliance(orgId: string): Promise<ComplianceData> {
  await simulateNetwork(180, 320);
  const store = getStore();

  const obligations = (store.orgObligations ?? []).filter((o) => o.orgId === orgId);
  const rawReports = (store.orgComplianceReports ?? []).filter((r) => r.orgId === orgId);
  const outcomes = store.orgOutcomes?.[orgId] ?? {
    totalGeneratedKg: 12480,
    soldKg: 3780,
    recycledKg: 2960,
    compostedKg: 4310,
    landfilledKg: 1305.2,
    hazardousKg: 124.8,
    diversionRatePct: 88.5,
  };

  const factors = evaluateComplianceFactors({
    diversionRatePct: outcomes.diversionRatePct,
    segregationScore: 92,
    obligationsMetCount: obligations.filter((o) => o.status === 'met').length,
    totalObligationsCount: obligations.length || 6,
    hazardousLogged: true,
  });

  const reports: ComplianceReport[] = rawReports.map((r, idx) => {
    const totalGen = r.totalKg || outcomes.totalGeneratedKg || 12480;
    const divPct = outcomes.diversionRatePct || 88.5;
    const bandVal: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk' =
      r.score >= 90
        ? 'Excellent'
        : r.score >= 75
        ? 'Good'
        : r.score >= 60
        ? 'Needs Attention'
        : 'At Risk';

    const summary = r.summary ?? {
      totalGeneratedKg: totalGen,
      soldKg: outcomes.soldKg || Math.round(totalGen * 0.303 * 10) / 10,
      recycledKg: outcomes.recycledKg || Math.round(totalGen * 0.237 * 10) / 10,
      compostedKg: outcomes.compostedKg || Math.round(totalGen * 0.345 * 10) / 10,
      landfilledKg: outcomes.landfilledKg || Math.round(totalGen * 0.105 * 10) / 10,
      hazardousKg: outcomes.hazardousKg || Math.round(totalGen * 0.01 * 10) / 10,
      diversionRatePct: divPct,
      byType: [
        { type: 'organic' as const, weightKg: Math.round(totalGen * 0.45 * 10) / 10, pct: 45.0 },
        { type: 'plastic' as const, weightKg: Math.round(totalGen * 0.21 * 10) / 10, pct: 21.0 },
        { type: 'paper' as const, weightKg: Math.round(totalGen * 0.15 * 10) / 10, pct: 15.0 },
        { type: 'glass' as const, weightKg: Math.round(totalGen * 0.10 * 10) / 10, pct: 10.0 },
        { type: 'metal' as const, weightKg: Math.round(totalGen * 0.06 * 10) / 10, pct: 6.0 },
        { type: 'ewaste' as const, weightKg: Math.round(totalGen * 0.02 * 10) / 10, pct: 2.0 },
        { type: 'hazardous' as const, weightKg: Math.round(totalGen * 0.01 * 10) / 10, pct: 1.0 },
      ],
    };

    return {
      ...r,
      reportNumber: r.reportNumber ?? `REMA-AUD-2026-${String(idx + 1).padStart(3, '0')}`,
      periodMonth: r.periodMonth ?? r.periodLabel ?? 'Nov 2026',
      band: r.band ?? bandVal,
      summary,
    };
  });

  const latestReport = reports[0];
  const score = latestReport?.score ?? factors.totalScore;
  const band = latestReport?.band ?? factors.band;

  return {
    score,
    band,
    factors,
    obligations,
    reports,
    automation: {
      enabled: true,
      autoSubmitToRema: false,
      frequency: 'monthly',
      notifyEmail: 'organization@wastrica.rw',
      includeHazardousManifest: true,
    },
  };
}

export async function updateObligation(
  id: string,
  patch: Partial<Obligation>
): Promise<Obligation> {
  await simulateNetwork(150, 300);

  let updated: Obligation | undefined;
  mutateStore((store) => {
    const ob = store.orgObligations?.find((o) => o.id === id);
    if (!ob) throw new Error('Obligation not found');
    Object.assign(ob, patch);
    updated = { ...ob };
  });

  if (!updated) throw new Error('Obligation not found');
  return updated;
}

export async function submitReportToRema(reportId: string): Promise<ComplianceReport> {
  await simulateNetwork(300, 600);

  let updatedReport: ComplianceReport | undefined;
  mutateStore((store) => {
    const rep = store.orgComplianceReports?.find((r) => r.id === reportId);
    if (!rep) throw new Error('Report not found');
    rep.status = 'submitted';
    rep.remaAck = {
      submissionId: `REMA-SUB-${Date.now().toString().slice(-6)}`,
      receivedAt: new Date().toISOString(),
      officerNotes: 'Automated digital audit received and validated through Wastrica API gateway.',
    };
    updatedReport = { ...rep };
  });

  if (!updatedReport) throw new Error('Report not found');
  return updatedReport;
}


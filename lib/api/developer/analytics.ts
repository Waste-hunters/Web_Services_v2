import { getStore, mutateStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import type { WasteType } from '@/types/admin';
import {
  selectDeveloperKpis,
  selectAccuracyOverTime,
  selectAccuracyByWasteType,
  selectConfusionMatrix,
  selectConfidenceDistribution,
  selectLatencyTelemetry,
  selectTrainingDataCoverage,
  selectLowAccuracyDevices,
  selectFeedbackReports,
  selectAlertRules,
  type DeveloperKpiData,
  type AccuracyOverTimePoint,
  type AccuracyByWasteTypeItem,
  type ConfusionMatrixCell,
  type ConfidenceBin,
  type LatencyPoint,
  type DatasetCoverageItem,
  type LowAccuracyDeviceItem,
  type FeedbackReportCardItem,
  type AlertRuleItem,
} from '@/lib/selectors/developer';
import type { DeveloperModelVersion } from '@/types/developer';

export interface DeveloperAnalyticsData {
  kpis: DeveloperKpiData;
  accuracyOverTime: AccuracyOverTimePoint[];
  accuracyByWasteType: AccuracyByWasteTypeItem[];
  confusionMatrix: {
    types: WasteType[];
    typeLabels: Record<WasteType, string>;
    cells: ConfusionMatrixCell[];
    topConfusions: { trueLabel: string; predLabel: string; pct: number }[];
  };
  confidenceDistribution: {
    bins: ConfidenceBin[];
    escalatedPct: number;
    confidentPct: number;
    medianByWasteType: { type: WasteType; label: string; median: number }[];
  };
  latencyTelemetry: {
    points24h: LatencyPoint[];
    avgMs: number;
    p50Ms: number;
    p95Ms: number;
    thresholdMs: number;
  };
  trainingCoverage: {
    items: DatasetCoverageItem[];
    totalImages: number;
    targetMinimum: number;
  };
  modelVersions: DeveloperModelVersion[];
  lowestAccuracyDevices: LowAccuracyDeviceItem[];
  feedbackReports: FeedbackReportCardItem[];
  alertRules: AlertRuleItem[];
}

export async function getDeveloperAnalytics(
  dateRange: '7d' | '30d' | '90d' = '30d',
  modelVersion?: string,
  orgId?: string
): Promise<DeveloperAnalyticsData> {
  const db = getStore();

  return {
    kpis: selectDeveloperKpis(db),
    accuracyOverTime: selectAccuracyOverTime(db, dateRange),
    accuracyByWasteType: selectAccuracyByWasteType(db),
    confusionMatrix: selectConfusionMatrix(db),
    confidenceDistribution: selectConfidenceDistribution(db),
    latencyTelemetry: selectLatencyTelemetry(db),
    trainingCoverage: selectTrainingDataCoverage(db),
    modelVersions: db.developerModels || [],
    lowestAccuracyDevices: selectLowAccuracyDevices(db),
    feedbackReports: selectFeedbackReports(db),
    alertRules: selectAlertRules(db),
  };
}

export async function resolveFeedbackReport(
  reportId: string,
  decision: 'confirm' | 'reject' | 'change_label',
  newLabel?: WasteType,
  reason?: string
): Promise<void> {
  mutateStore((db) => {
    // Locate report
    const targetReport = db.orgMisclassificationReports?.find((r) => r.id === reportId);
    if (targetReport) {
      targetReport.status = decision === 'reject' ? 'rejected' : 'confirmed';
      targetReport.resolvedAt = new Date().toISOString();

      // Find matching waste event and assign human verified label
      const event = db.orgWasteEvents?.find((e) => e.id === targetReport.eventId);
      if (event) {
        if (decision === 'confirm') {
          event.finalType = targetReport.reportedType;
          event.labelSource = 'human';
        } else if (decision === 'change_label' && newLabel) {
          event.finalType = newLabel;
          event.labelSource = 'human';
        }
      }
    }
  });

  emitPortalEvent({
    id: `ev-fb-${Date.now()}`,
    type: 'feedback.resolved',
    sourcePortal: 'admin',
    timestamp: new Date().toISOString(),
    payload: { reportId, decision, newLabel, reason },
  });
}


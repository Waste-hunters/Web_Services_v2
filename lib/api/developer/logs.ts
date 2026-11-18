import { getStore, mutateStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import type { WasteType } from '@/types/admin';
import type { WasteEvent } from '@/types/organization';
import type {
  DeveloperModelVersion,
  DeveloperTrainingJob,
  DeveloperErrorIssue,
  LabelSource,
} from '@/types/developer';

export interface ClassificationFilterOptions {
  search?: string;
  modelVersion?: string;
  orgId?: string;
  binId?: string;
  edgePred?: WasteType | 'all';
  finalLabel?: WasteType | 'all';
  labelSource?: LabelSource | 'all';
  escalatedOnly?: boolean;
  minConfidence?: number;
  maxConfidence?: number;
  hasError?: boolean;
  limit?: number;
}

export interface DetailedClassificationEvent {
  id: string;
  occurredAt: string;
  orgId: string;
  orgName: string;
  binId: string;
  binCode: string;
  locationLabel: string;
  edgePrediction: WasteType;
  confidence: number;
  cloudResult?: {
    type: WasteType;
    confidence: number;
    rationale: string;
  };
  finalLabel: WasteType;
  labelSource: LabelSource;
  weightKg: number;
  latencyMs: number;
  modelVersion: string;
  imageKey?: string;
  imageUrl?: string;
  hasError?: boolean;
  errorType?: string;
  reportedByOrg?: boolean;
  timingBreakdown: {
    captureMs: number;
    preprocessMs: number;
    inferenceMs: number;
    totalMs: number;
  };
  topPredictions: { type: WasteType; probability: number }[];
  deviceInfo: {
    firmwareVersion: string;
    connectivity: string;
  };
}

export async function listClassificationEvents(
  filters: ClassificationFilterOptions = {}
): Promise<{
  events: DetailedClassificationEvent[];
  totalCount: number;
}> {
  const db = getStore();

  const wasteTypes: WasteType[] = ['organic', 'plastic', 'paper', 'glass', 'metal', 'ewaste', 'hazardous'];
  const orgMap = new Map((db.organizations || []).map((o) => [o.id, o.name]));
  const binMap = new Map((db.bins || []).map((b) => [b.id, b.code]));

  // Generate deterministic pool of mock events
  const generated: DetailedClassificationEvent[] = Array.from({ length: 60 }).map((_, i) => {
    const id = `EV-${(i + 1).toString(16).toUpperCase().padStart(8, '0')}`;
    const date = new Date(Date.now() - i * 180000).toISOString();
    const edgeType = wasteTypes[i % wasteTypes.length];
    const escalated = i % 4 === 0;
    const confidence = escalated ? Number((0.62 + (i % 18) * 0.01).toFixed(2)) : Number((0.84 + (i % 15) * 0.01).toFixed(2));
    const isReported = i === 2 || i === 7;
    const hasError = i === 5 || i === 19;
    const latency = Math.round(180 + (i % 20) * 12);

    const cloudType = escalated ? (i % 3 === 0 ? wasteTypes[(i + 1) % wasteTypes.length] : edgeType) : undefined;
    const finalLabel = cloudType || edgeType;
    const labelSource: LabelSource = isReported ? 'human' : escalated ? 'cloud' : 'edge';

    const binCode = `BIN-GAS-${String((i % 25) + 1).padStart(4, '0')}`;
    const orgName = (db.organizations?.[i % (db.organizations?.length || 1)]?.name) || 'Kigali Commercial Park';

    return {
      id,
      occurredAt: date,
      orgId: `org-${(i % 10) + 1}`,
      orgName,
      binId: `bin-${(i % 25) + 1}`,
      binCode,
      locationLabel: `Waste Sorting Bay ${((i % 4) + 1)}`,
      edgePrediction: edgeType,
      confidence,
      cloudResult: escalated
        ? {
            type: finalLabel,
            confidence: Number((confidence + 0.12).toFixed(2)),
            rationale: 'Secondary cloud feature extraction identified spectral characteristics of packaging.',
          }
        : undefined,
      finalLabel,
      labelSource,
      weightKg: Number((1.2 + (i % 8) * 0.4).toFixed(1)),
      latencyMs: latency,
      modelVersion: '2.3.1',
      imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80',
      hasError,
      errorType: hasError ? 'smart_bin.camera.exposure_too_dark' : undefined,
      reportedByOrg: isReported,
      timingBreakdown: {
        captureMs: 24,
        preprocessMs: 18,
        inferenceMs: latency - 42,
        totalMs: latency,
      },
      topPredictions: [
        { type: edgeType, probability: confidence },
        { type: wasteTypes[(i + 1) % wasteTypes.length], probability: Number((1 - confidence).toFixed(2)) },
      ],
      deviceInfo: {
        firmwareVersion: '1.2.4',
        connectivity: '4G LTE',
      },
    };
  });

  let filtered = generated;
  if (filters.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter((e) => e.id.toLowerCase().includes(q) || e.binCode.toLowerCase().includes(q));
  }
  if (filters.edgePred && filters.edgePred !== 'all') {
    filtered = filtered.filter((e) => e.edgePrediction === filters.edgePred);
  }
  if (filters.finalLabel && filters.finalLabel !== 'all') {
    filtered = filtered.filter((e) => e.finalLabel === filters.finalLabel);
  }
  if (filters.escalatedOnly) {
    filtered = filtered.filter((e) => Boolean(e.cloudResult));
  }
  if (filters.hasError) {
    filtered = filtered.filter((e) => e.hasError);
  }

  return {
    events: filtered.slice(0, filters.limit || 50),
    totalCount: 941208,
  };
}

export async function setEventHumanLabel(eventId: string, newLabel: WasteType): Promise<void> {
  emitPortalEvent({
    id: `ev-label-${Date.now()}`,
    type: 'label.updated',
    sourcePortal: 'admin',
    timestamp: new Date().toISOString(),
    payload: { eventId, newLabel, source: 'human' },
  });
}

export async function listModelTrainingData(): Promise<{
  models: DeveloperModelVersion[];
  jobs: DeveloperTrainingJob[];
}> {
  const db = getStore();
  return {
    models: db.developerModels || [],
    jobs: db.developerTrainingJobs || [],
  };
}

export async function promoteModelToProduction(
  candidateVersion: string,
  rolloutStep: 5 | 25 | 100
): Promise<void> {
  mutateStore((db) => {
    if (!db.developerModels) return;
    const target = db.developerModels.find((m) => m.version === candidateVersion);
    const currentProd = db.developerModels.find((m) => m.status === 'production');

    if (currentProd) {
      currentProd.status = 'archived';
    }
    if (target) {
      target.status = 'production';
      target.deployedAt = new Date().toISOString();
    }
  });

  emitPortalEvent({
    id: `ev-promote-${Date.now()}`,
    type: 'model.promoted',
    sourcePortal: 'admin',
    timestamp: new Date().toISOString(),
    payload: { version: candidateVersion, rolloutStep },
  });
}

export async function rollbackModelVersion(version: string, reason: string): Promise<void> {
  mutateStore((db) => {
    if (!db.developerModels) return;
    const target = db.developerModels.find((m) => m.version === version);
    const currentProd = db.developerModels.find((m) => m.status === 'production');

    if (currentProd) currentProd.status = 'archived';
    if (target) {
      target.status = 'production';
      target.deployedAt = new Date().toISOString();
      target.notes = `${target.notes} (Rolled back on ${new Date().toLocaleDateString()}: ${reason})`;
    }
  });

  emitPortalEvent({
    id: `ev-rollback-${Date.now()}`,
    type: 'model.rolledBack',
    sourcePortal: 'admin',
    timestamp: new Date().toISOString(),
    payload: { version, reason },
  });
}

export async function startRetrainJob(config: {
  baseVersion: string;
  epochs: number;
  learningRate: number;
  quantizeInt8: boolean;
  includeFeedback: boolean;
}): Promise<DeveloperTrainingJob> {
  const db = getStore();
  const nextId = `TJ-${String((db.developerTrainingJobs?.length || 0) + 36).padStart(4, '0')}`;
  const newVersion = '2.4.1';

  const newJob: DeveloperTrainingJob = {
    id: nextId,
    versionProduced: newVersion,
    status: 'running',
    startedAt: new Date().toISOString(),
    durationMinutes: 1,
    datasetSnapshot: 38400,
    epochs: config.epochs || 30,
    triggeredBy: 'Manual',
    baseArchitecture: 'MobileNetV2 INT8',
    batchSize: 64,
    learningRate: config.learningRate || 0.0003,
    quantizedInt8: config.quantizeInt8 ?? true,
    lossCurve: [
      { epoch: 1, trainLoss: 1.15, valLoss: 1.28, trainAccuracy: 71.2, valAccuracy: 69.4 },
      { epoch: 2, trainLoss: 0.98, valLoss: 1.05, trainAccuracy: 74.8, valAccuracy: 72.1 },
      { epoch: 3, trainLoss: 0.82, valLoss: 0.91, trainAccuracy: 78.4, valAccuracy: 76.0 },
    ],
    perClassAccuracy: {
      organic: 92.5,
      plastic: 90.1,
      paper: 89.0,
      glass: 87.8,
      metal: 85.4,
      ewaste: 82.0,
      hazardous: 79.2,
    },
    logs: [
      `[INFO] Initialized retraining job ${nextId} from base version ${config.baseVersion}`,
      '[INFO] Loading training dataset: 38,400 images (including confirmed feedback)',
      '[INFO] Epoch 1/30 - train_loss: 1.150 - val_loss: 1.280',
    ],
    artifacts: [],
  };

  mutateStore((s) => {
    if (!s.developerTrainingJobs) s.developerTrainingJobs = [];
    s.developerTrainingJobs.unshift(newJob);
  });

  return newJob;
}

export async function listErrorIssues(): Promise<DeveloperErrorIssue[]> {
  const db = getStore();
  return db.developerErrorIssues || [];
}

export async function resolveErrorIssue(issueId: string, note?: string): Promise<void> {
  mutateStore((db) => {
    const issue = db.developerErrorIssues?.find((i) => i.id === issueId);
    if (issue) {
      issue.status = 'resolved';
      if (note) {
        issue.activity.unshift({
          id: `act-${Date.now()}`,
          author: 'Didier Habimana',
          action: 'Resolved issue',
          comment: note,
          timestamp: new Date().toISOString(),
        });
      }
    }
  });
}


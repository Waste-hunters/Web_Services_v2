import type { WasteType } from '@/types/admin';

export type ModelStatus = 'production' | 'candidate' | 'archived' | 'failed';
export type TrainingJobStatus = 'queued' | 'running' | 'succeeded' | 'failed';
export type ErrorLevel = 'warning' | 'error';
export type ErrorIssueStatus = 'new' | 'acknowledged' | 'resolved' | 'ignored';
export type ServiceStatus = 'operational' | 'degraded' | 'outage' | 'maintenance';
export type IncidentSeverity = 'minor' | 'major';
export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved';
export type IntegrationStatus = 'connected' | 'degraded' | 'disconnected' | 'not_configured';
export type LabelSource = 'edge' | 'cloud' | 'human';

export interface DeveloperModelVersion {
  version: string;
  status: ModelStatus;
  architecture: string;
  validationAccuracy: number;
  fieldAccuracy30d: number;
  latencyMs: number;
  escalationRatePct: number;
  sizeMb: number;
  trainedAt: string;
  deployedAt?: string;
  datasetSnapshotCount: number;
  trainedBy: string;
  notes: string;
  signed: boolean;
}

export interface TrainingLossPoint {
  epoch: number;
  trainLoss: number;
  valLoss: number;
  trainAccuracy: number;
  valAccuracy: number;
}

export interface DeveloperTrainingJob {
  id: string;
  versionProduced: string;
  status: TrainingJobStatus;
  startedAt: string;
  durationMinutes: number;
  datasetSnapshot: number;
  epochs: number;
  finalValidationAccuracy?: number;
  triggeredBy: 'Schedule' | 'Manual' | 'Feedback threshold';
  baseArchitecture: string;
  batchSize: number;
  learningRate: number;
  quantizedInt8: boolean;
  lossCurve: TrainingLossPoint[];
  perClassAccuracy: Record<WasteType, number>;
  logs: string[];
  artifacts: {
    fileName: string;
    sizeMb: number;
    sha256: string;
    signed: boolean;
  }[];
}

export interface ErrorIssueActivity {
  id: string;
  author: string;
  action: string;
  comment?: string;
  timestamp: string;
}

export interface DeveloperErrorIssue {
  id: string;
  fingerprint: string;
  title: string;
  message: string;
  level: ErrorLevel;
  status: ErrorIssueStatus;
  source: 'smart_bin' | 'service';
  events24h: number;
  eventsTotal: number;
  sparkline14d: number[];
  affectedBinsCount: number;
  affectedOrgsCount: number;
  firstSeen: string;
  lastSeen: string;
  assignee?: string;
  stackTrace?: string;
  deviceContext?: {
    firmwareVersion: string;
    cameraExposure: string;
    temperatureC: number;
    connectivity: string;
    bufferSizeKb: number;
  };
  sampleEventIds: string[];
  affectedBins: { binCode: string; orgName: string; count: number }[];
  activity: ErrorIssueActivity[];
}

export interface DeveloperService {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'ai' | 'iot' | 'gateway';
  status: ServiceStatus;
  uptimePct90d: number;
  uptimeDaily90d: ServiceStatus[];
  latencyP50Ms: number;
  latencyP95Ms: number;
  errorRatePct: number;
  lastIncidentAt?: string;
}

export interface IncidentUpdate {
  time: string;
  status: IncidentStatus;
  message: string;
}

export interface DeveloperIncident {
  id: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  affectedServices: string[];
  startedAt: string;
  resolvedAt?: string;
  summary: string;
  updates: IncidentUpdate[];
}

export interface DeveloperIntegration {
  id: string;
  key: 'google_maps' | 'twilio_sms' | 'sendgrid_email' | 'aws_s3' | 'rema_api';
  name: string;
  category: string;
  status: IntegrationStatus;
  latencyMs: number;
  lastTestedAt: string;
  apiKeyMasked: string;
  endpointUrl: string;
  enabled: boolean;
  config: Record<string, string | number | boolean>;
}

export interface DeveloperEndpoint {
  id: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  category: string;
  description: string;
  p95LatencyMs: number;
  rpm: number;
  successRatePct: number;
  deprecated?: boolean;
}

export interface DeveloperWebhook {
  id: string;
  name: string;
  url: string;
  events: string[];
  active: boolean;
  secretMasked: string;
  lastTriggeredAt?: string;
  deliverySuccessPct: number;
}


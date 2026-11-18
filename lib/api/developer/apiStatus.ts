import { getStore, mutateStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import type {
  DeveloperService,
  DeveloperIncident,
  DeveloperIntegration,
  DeveloperEndpoint,
  DeveloperWebhook,
  IncidentStatus,
  IncidentSeverity,
  IntegrationStatus,
} from '@/types/developer';

export interface ApiStatusData {
  services: DeveloperService[];
  incidents: DeveloperIncident[];
  integrations: DeveloperIntegration[];
  endpoints: DeveloperEndpoint[];
  webhooks: DeveloperWebhook[];
  systemStatus: 'operational' | 'degraded' | 'outage';
}

export async function getApiStatusData(): Promise<ApiStatusData> {
  const db = getStore();

  const services = db.developerServices || [];
  const incidents = db.developerIncidents || [];
  const integrations = db.developerIntegrations || [];
  const endpoints = db.developerEndpoints || [];
  const webhooks = db.developerWebhooks || [];

  const hasOutage = services.some((s) => s.status === 'outage');
  const hasDegraded = services.some((s) => s.status === 'degraded');
  const systemStatus = hasOutage ? 'outage' : hasDegraded ? 'degraded' : 'operational';

  return {
    services,
    incidents,
    integrations,
    endpoints,
    webhooks,
    systemStatus,
  };
}

export async function declareIncident(data: {
  title: string;
  severity: IncidentSeverity;
  affectedServices: string[];
  summary: string;
}): Promise<DeveloperIncident> {
  const nextId = `INC-2026-${String(Math.floor(Math.random() * 90) + 10)}`;
  const newIncident: DeveloperIncident = {
    id: nextId,
    title: data.title,
    severity: data.severity,
    status: 'investigating',
    affectedServices: data.affectedServices,
    startedAt: new Date().toISOString(),
    summary: data.summary,
    updates: [
      {
        time: new Date().toISOString(),
        status: 'investigating',
        message: 'Incident declared by platform engineer. Investigation underway.',
      },
    ],
  };

  mutateStore((db) => {
    if (!db.developerIncidents) db.developerIncidents = [];
    db.developerIncidents.unshift(newIncident);

    // Update affected service status
    if (db.developerServices) {
      for (const s of db.developerServices) {
        if (data.affectedServices.includes(s.id)) {
          s.status = data.severity === 'major' ? 'outage' : 'degraded';
        }
      }
    }
  });

  emitPortalEvent({
    id: `ev-inc-${Date.now()}`,
    type: 'incident.opened',
    sourcePortal: 'admin',
    timestamp: new Date().toISOString(),
    payload: { incident: newIncident },
  });

  return newIncident;
}

export async function updateIncidentStatus(
  incidentId: string,
  status: IncidentStatus,
  message: string
): Promise<void> {
  mutateStore((db) => {
    const inc = db.developerIncidents?.find((i) => i.id === incidentId);
    if (inc) {
      inc.status = status;
      if (status === 'resolved') {
        inc.resolvedAt = new Date().toISOString();
        // Restore services
        if (db.developerServices) {
          for (const s of db.developerServices) {
            if (inc.affectedServices.includes(s.id)) {
              s.status = 'operational';
            }
          }
        }
      }
      inc.updates.unshift({
        time: new Date().toISOString(),
        status,
        message,
      });
    }
  });

  emitPortalEvent({
    id: `ev-inc-upd-${Date.now()}`,
    type: 'incident.updated',
    sourcePortal: 'admin',
    timestamp: new Date().toISOString(),
    payload: { incidentId, status, message },
  });
}

export async function toggleIntegration(
  integrationId: string,
  enabled: boolean
): Promise<void> {
  mutateStore((db) => {
    const target = db.developerIntegrations?.find((i) => i.id === integrationId);
    if (target) {
      target.enabled = enabled;
      target.status = enabled ? 'connected' : 'disconnected';
    }
  });

  emitPortalEvent({
    id: `ev-int-${Date.now()}`,
    type: 'integration.toggled',
    sourcePortal: 'admin',
    timestamp: new Date().toISOString(),
    payload: { integrationId, enabled },
  });
}

export async function testIntegrationConnection(
  integrationId: string
): Promise<{ success: boolean; latencyMs: number; message: string }> {
  const db = getStore();
  const target = db.developerIntegrations?.find((i) => i.id === integrationId);

  const latencyMs = Math.round(90 + Math.random() * 80);
  const success = target ? target.status !== 'disconnected' : true;

  if (target) {
    mutateStore((s) => {
      const it = s.developerIntegrations?.find((i) => i.id === integrationId);
      if (it) {
        it.lastTestedAt = new Date().toISOString();
        it.latencyMs = latencyMs;
      }
    });
  }

  return {
    success,
    latencyMs,
    message: success ? 'Connection verified successfully.' : 'Integration endpoint returned error or is disabled.',
  };
}


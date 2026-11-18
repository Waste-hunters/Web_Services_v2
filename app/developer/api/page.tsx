'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RefreshCw,
  Send,
  Radio,
  X,
} from 'lucide-react';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Skeleton } from '@/components/ui/Skeleton';
import { ServiceCard } from '@/components/ui/ServiceCard';
import { EndpointBadge } from '@/components/ui/EndpointBadge';
import { IncidentTimeline } from '@/components/ui/IncidentTimeline';
import { SecretField } from '@/components/ui/SecretField';
import {
  getApiStatusData,
  declareIncident,
  updateIncidentStatus,
  toggleIntegration,
  testIntegrationConnection,
  type ApiStatusData,
} from '@/lib/api/developer/apiStatus';
import type {
  IncidentStatus,
  IncidentSeverity,
} from '@/types/developer';

export default function ApiStatusPage() {
  const [data, setData] = useState<ApiStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'integrations' | 'endpoints' | 'webhooks'>('overview');

  const [declareModalOpen, setDeclareModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await getApiStatusData();
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const handleDeclareSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = (formData.get('title') as string) || 'Service Degradation';
    const severity = (formData.get('severity') as IncidentSeverity) || 'minor';
    const summary = (formData.get('summary') as string) || 'Investigation in progress';
    const affected = formData.getAll('services') as string[];

    await declareIncident({
      title,
      severity,
      affectedServices: affected.length > 0 ? affected : ['srv-001'],
      summary,
    });

    setDeclareModalOpen(false);
    showToast(`Incident "${title}" declared and broadcasted across portals.`);
    void fetchData();
  };

  const handleUpdateIncident = async (incidentId: string, status: IncidentStatus) => {
    await updateIncidentStatus(incidentId, status, `Incident status updated to ${status}.`);
    showToast(`Incident marked as ${status}.`);
    void fetchData();
  };

  const handleToggleIntegration = async (intId: string, currentState: boolean) => {
    await toggleIntegration(intId, !currentState);
    showToast(`Integration ${!currentState ? 'enabled' : 'disabled'}.`);
    void fetchData();
  };

  const handleTestIntegration = async (intId: string) => {
    const res = await testIntegrationConnection(intId);
    showToast(`${res.message} (${res.latencyMs} ms ping)`);
    void fetchData();
  };

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[136px] rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[220px] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const activeIncidents = (data.incidents || []).filter((i) => i.status !== 'resolved');
  const pastIncidents = (data.incidents || []).filter((i) => i.status === 'resolved');
  const connectedIntegrations = (data.integrations || []).filter((i) => i.enabled).length;

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-[#01402E] px-4 py-3 text-[12.5px] font-semibold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Unified Quick-Actions & Tab Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#64746E] dark:text-[#9CB2A8]">
          Global subsystem telemetry, incident response &amp; third-party connectors
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            value={activeTab}
            onChange={(v) =>
              setActiveTab(v as 'overview' | 'integrations' | 'endpoints' | 'webhooks')
            }
            options={[
              { value: 'overview', label: 'Service Health' },
              { value: 'integrations', label: 'Integrations' },
              { value: 'endpoints', label: 'API Endpoints' },
              { value: 'webhooks', label: 'Webhooks' },
            ]}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDeclareModalOpen(true)}
            leftIcon={<AlertTriangle className="h-3.5 w-3.5" />}
          >
            Declare Incident
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void fetchData()}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* 2. 4-Card KPI Row matching Admin, Organization & Buyer portals */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="90-Day Platform Uptime"
          value="99.94%"
          icon={ShieldCheck}
          sublabel="SLA Target: ≥ 99.90%"
          trendValue="+0.04%"
          trendPeriod="above SLA"
        />
        <AdminStatCard
          label="Median Gateway Latency"
          value="42 ms"
          icon={Clock}
          sublabel="p95: 185 ms across 6 services"
          trendValue="-6 ms"
          trendPeriod="vs last week"
        />
        <AdminStatCard
          label="Connected Integrations"
          value={`${connectedIntegrations} / ${(data.integrations || []).length} Active`}
          icon={Radio}
          sublabel="Maps, Twilio, SendGrid, S3, REMA"
          trendValue="100%"
          trendPeriod="authenticated"
        />
        <AdminStatCard
          label="Active Incidents"
          value={`${activeIncidents.length} Open`}
          icon={Activity}
          sublabel={`${pastIncidents.length} resolved in last 90d`}
          trendValue={activeIncidents.length === 0 ? 'Healthy' : 'Monitoring'}
          trendPeriod="status"
        />
      </div>

      {/* TAB 1: OVERVIEW & SERVICES */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Active Incidents */}
          {activeIncidents.length > 0 && (
            <div className="space-y-3">
              {activeIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] space-y-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[12.5px] font-bold text-[#01402E] dark:text-[#6EE7B7]">
                          {inc.id}
                        </span>
                        <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                          {inc.title}
                        </h3>
                        <Badge tone="neutral">{inc.severity}</Badge>
                      </div>
                      <p className="text-[12.5px] text-[#5F6F68] dark:text-[#9CB2A8] mt-1">
                        {inc.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={inc.status}
                        onChange={(e) =>
                          void handleUpdateIncident(inc.id, e.target.value as IncidentStatus)
                        }
                        className="h-8 rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] px-2.5 text-[12.5px] font-semibold capitalize text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                      >
                        <option value="investigating">Investigating</option>
                        <option value="identified">Identified</option>
                        <option value="monitoring">Monitoring</option>
                        <option value="resolved">Mark Resolved</option>
                      </select>
                    </div>
                  </div>

                  <IncidentTimeline incident={inc} />
                </div>
              ))}
            </div>
          )}

          {/* Services Health Grid */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Platform Subsystems &amp; Gateways
                </h2>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  90-day daily availability bars, p50 latency, and 24-hour error rates
                </p>
              </div>
              <Badge tone="green">6 Core Services</Badge>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(data.services || []).map((svc) => (
                <ServiceCard key={svc.id} service={svc} />
              ))}
            </div>
          </div>

          {/* Past Incidents List */}
          {pastIncidents.length > 0 && (
            <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-3">
                Resolved Incident History
              </h3>
              <div className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {pastIncidents.map((inc) => (
                  <div key={inc.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-[12.5px] mb-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#01402E] dark:text-[#10B981]" />
                        <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                          {inc.title}
                        </span>
                        <span className="font-mono text-[11px] text-[#7D9188]">({inc.id})</span>
                      </div>
                      <span className="text-[#7D9188] text-[11.5px]">
                        Resolved {new Date(inc.resolvedAt || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                    <IncidentTimeline incident={inc} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTEGRATIONS */}
      {activeTab === 'integrations' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(data.integrations || []).map((int) => (
            <div
              key={int.id}
              className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] space-y-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                      {int.name}
                    </h3>
                    <Badge
                      tone={int.status === 'connected' ? 'green' : 'neutral'}
                    >
                      {int.status}
                    </Badge>
                  </div>
                  <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8] mt-0.5 font-mono">
                    {int.endpointUrl}
                  </p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={int.enabled}
                    onChange={() => void handleToggleIntegration(int.id, int.enabled)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-hidden rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-[#01402E]" />
                </label>
              </div>

              <div>
                <span className="text-[11.5px] font-medium text-[#5F6F68] dark:text-[#9CB2A8] block mb-1">
                  Configured API Credentials
                </span>
                <SecretField value={int.apiKeyMasked} />
              </div>

              <div className="flex items-center justify-between text-[12px] text-[#5F6F68] dark:text-[#9CB2A8] pt-3 border-t border-[#EFF3F1] dark:border-[#173127]">
                <div className="flex items-center gap-3">
                  <span>
                    Latency:{' '}
                    <strong className="text-[#102A22] dark:text-[#E8F1ED] font-mono">
                      {int.latencyMs} ms
                    </strong>
                  </span>
                  <span>Last Ping: {new Date(int.lastTestedAt).toLocaleTimeString()}</span>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void handleTestIntegration(int.id)}
                >
                  Test Connection
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: ENDPOINTS */}
      {activeTab === 'endpoints' && (
        <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="flex items-center justify-between border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
            <div>
              <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                REST API Route Telemetry
              </h3>
              <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                Throughput (RPM), p95 latency, and success rate across core platform endpoints
              </p>
            </div>
            <Badge tone="green">v2 REST Gateway</Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Endpoint</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Description</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Throughput</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">p95 Latency</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Success Rate</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Subsystem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {(data.endpoints || []).map((ep) => (
                  <tr
                    key={ep.path + ep.method}
                    className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[52px]"
                  >
                    <td className="py-3 px-4">
                      <EndpointBadge method={ep.method} path={ep.path} />
                    </td>
                    <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED]">
                      {ep.description}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                      {ep.rpm.toLocaleString()} rpm
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] tabular-nums">
                      {ep.p95LatencyMs} ms
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#01402E] dark:text-[#6EE7B7] tabular-nums">
                      {ep.successRatePct}%
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Badge tone="neutral">{ep.category || 'Bearer JWT'}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: WEBHOOKS */}
      {activeTab === 'webhooks' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(data.webhooks || []).map((wh) => (
            <div
              key={wh.id}
              className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] space-y-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    {wh.name}
                  </h3>
                  <p className="text-[12px] font-mono text-[#7D9188] truncate mt-0.5">{wh.url}</p>
                </div>
                <Badge tone={wh.active ? 'green' : 'neutral'}>
                  {wh.active ? 'Active' : 'Paused'}
                </Badge>
              </div>

              <div>
                <span className="text-[11.5px] font-medium text-[#5F6F68] dark:text-[#9CB2A8] block mb-1.5">
                  Subscribed Event Topics
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {wh.events.map((ev) => (
                    <Badge key={ev} tone="neutral" className="font-mono">
                      {ev}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11.5px] font-medium text-[#5F6F68] dark:text-[#9CB2A8] block mb-1">
                  HMAC-SHA256 Signing Secret
                </span>
                <SecretField value={wh.secretMasked} />
              </div>

              <div className="flex items-center justify-between text-[12px] pt-3 border-t border-[#EFF3F1] dark:border-[#173127]">
                <span className="text-[#5F6F68] dark:text-[#9CB2A8]">
                  Delivery Success: <strong className="text-[#01402E] dark:text-[#6EE7B7] font-mono">{wh.deliverySuccessPct ?? 99.8}%</strong>
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    showToast('Simulated test webhook payload dispatched (HTTP 200 OK).')
                  }
                  leftIcon={<Send className="h-3.5 w-3.5" />}
                >
                  Send Test Ping
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Declare Incident Modal */}
      {declareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E6ECE9] bg-white p-6 shadow-2xl dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-[family-name:var(--font-outfit)] text-[16px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Declare Platform Incident
              </h3>
              <button onClick={() => setDeclareModalOpen(false)}>
                <X className="h-5 w-5 text-[#7D9188]" />
              </button>
            </div>
            <form onSubmit={handleDeclareSubmit} className="space-y-4 text-[12.5px]">
              <div>
                <label className="block text-[#5F6F68] dark:text-[#9CB2A8] mb-1 font-medium">
                  Incident Title
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. Edge Ingestion Gateway Latency Elevation"
                  className="h-9 w-full rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] px-3 font-medium text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#5F6F68] dark:text-[#9CB2A8] mb-1 font-medium">
                    Severity
                  </label>
                  <select
                    name="severity"
                    className="h-9 w-full rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] px-3 font-medium text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                  >
                    <option value="minor">Minor Degradation</option>
                    <option value="major">Major Outage</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#5F6F68] dark:text-[#9CB2A8] mb-1 font-medium">
                    Initial Status
                  </label>
                  <select
                    name="status"
                    disabled
                    className="h-9 w-full rounded-lg border border-[#E6ECE9] bg-gray-100 px-3 font-medium text-[#5F6F68]"
                  >
                    <option value="investigating">Investigating</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[#5F6F68] dark:text-[#9CB2A8] mb-1 font-medium">
                  Impacted Services
                </label>
                <div className="space-y-1.5 max-h-32 overflow-y-auto p-2.5 bg-[#F7F9F8] rounded-lg border border-[#E6ECE9] dark:bg-[#081510] dark:border-[#1E3A2F]">
                  {(data.services || []).map((svc) => (
                    <label key={svc.id} className="flex items-center gap-2 text-[#102A22] dark:text-[#E8F1ED]">
                      <input type="checkbox" name="services" value={svc.id} />
                      <span>{svc.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[#5F6F68] dark:text-[#9CB2A8] mb-1 font-medium">
                  Public Summary
                </label>
                <textarea
                  name="summary"
                  rows={3}
                  required
                  placeholder="Describe the symptoms and initial mitigation steps..."
                  className="w-full rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] p-2.5 font-medium text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E6ECE9] dark:border-[#1E3A2F]">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setDeclareModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" variant="danger">
                  Publish Incident
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


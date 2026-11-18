'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  ScrollText,
  Play,
  Pause,
  Search,
  RefreshCw,
  Cpu,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  X,
  ChevronRight,
  Download,
  ShieldCheck,
  Sparkles,
  Clock,
  Layers,
  Activity,
} from 'lucide-react';
import {
  listClassificationEvents,
  listModelTrainingData,
  listErrorIssues,
  setEventHumanLabel,
  promoteModelToProduction,
  rollbackModelVersion,
  startRetrainJob,
  resolveErrorIssue,
  type DetailedClassificationEvent,
} from '@/lib/api/developer/logs';
import type {
  DeveloperModelVersion,
  DeveloperTrainingJob,
  DeveloperErrorIssue,
  ErrorIssueStatus,
} from '@/types/developer';
import type { WasteType } from '@/types/admin';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { Skeleton } from '@/components/ui/Skeleton';
import { JsonViewer } from '@/components/ui/JsonViewer';
import { LossCurve } from '@/components/ui/LossCurve';
import { LogStream } from '@/components/ui/LogStream';

function LogsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const currentTab =
    (searchParams.get('tab') as 'classifications' | 'training' | 'errors') || 'classifications';
  const filterBinParam = searchParams.get('bin') || '';

  // Classifications state
  const [events, setEvents] = useState<DetailedClassificationEvent[]>([]);
  const [isLiveTailing, setIsLiveTailing] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<DetailedClassificationEvent | null>(null);
  const [classFilterPred, setClassFilterPred] = useState<string>('all');
  const [classFilterSource, setClassFilterSource] = useState<string>('all');
  const [classSearch, setClassSearch] = useState<string>(filterBinParam);

  // Training state
  const [models, setModels] = useState<DeveloperModelVersion[]>([]);
  const [jobs, setJobs] = useState<DeveloperTrainingJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<DeveloperTrainingJob | null>(null);
  const [retrainModalOpen, setRetrainModalOpen] = useState(false);
  const [promoteModalVersion, setPromoteModalVersion] = useState<DeveloperModelVersion | null>(null);
  const [rollbackModalVersion, setRollbackModalVersion] = useState<DeveloperModelVersion | null>(null);

  // Errors state
  const [errors, setErrors] = useState<DeveloperErrorIssue[]>([]);
  const [selectedError, setSelectedError] = useState<DeveloperErrorIssue | null>(null);
  const [errorStatusFilter, setErrorStatusFilter] = useState<string>('all');

  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [classRes, trainRes, errRes] = await Promise.all([
        listClassificationEvents({
          search: classSearch,
          edgePred: classFilterPred !== 'all' ? (classFilterPred as WasteType) : undefined,
          labelSource: classFilterSource !== 'all' ? (classFilterSource as any) : undefined,
        }),
        listModelTrainingData(),
        listErrorIssues(),
      ]);
      setEvents(classRes.events);
      setModels(trainRes.models);
      setJobs(trainRes.jobs);
      setErrors(errRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [currentTab, classFilterPred, classFilterSource]);

  useEffect(() => {
    if (!isLiveTailing || currentTab !== 'classifications') return;
    const interval = setInterval(async () => {
      const res = await listClassificationEvents({
        search: classSearch,
        edgePred: classFilterPred !== 'all' ? (classFilterPred as WasteType) : undefined,
      });
      setEvents(res.events);
    }, 2000);
    return () => clearInterval(interval);
  }, [isLiveTailing, currentTab, classSearch, classFilterPred]);

  const handleTabChange = (tab: string) => {
    router.push(`/developer/logs?tab=${tab}`);
  };

  const handleOverrideLabel = async (eventId: string, newLabel: WasteType) => {
    await setEventHumanLabel(eventId, newLabel);
    showToast(`Ground truth overridden to ${newLabel}. Added to candidate training set.`);
    if (selectedEvent) {
      setSelectedEvent({
        ...selectedEvent,
        finalLabel: newLabel,
        labelSource: 'human',
      });
    }
    void fetchData();
  };

  const handlePromoteConfirm = async (version: string) => {
    await promoteModelToProduction(version);
    setPromoteModalVersion(null);
    showToast(`Model v${version} promoted to 100% production traffic!`);
    void fetchData();
  };

  const handleRollbackConfirm = async (version: string) => {
    await rollbackModelVersion(version, 'Rolled back via Model Logs UI');
    setRollbackModalVersion(null);
    showToast(`Rolled back active production model to v${version}.`);
    void fetchData();
  };

  const handleRetrainSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const epochs = Number(formData.get('epochs')) || 30;
    const learningRate = Number(formData.get('learningRate')) || 0.0003;
    const quantizeInt8 = formData.get('quantize') === 'on';

    const newJob = await startRetrainJob({
      baseVersion: 'v2.4.0',
      epochs,
      learningRate,
      quantizeInt8,
      includeFeedback: true,
    });

    setRetrainModalOpen(false);
    showToast(`Training Job ${newJob.id} launched. Target candidate: v2.4.1`);
    void fetchData();
  };

  const handleResolveError = async (issueId: string, status: ErrorIssueStatus) => {
    await resolveErrorIssue(issueId, `Status updated to ${status}`);
    showToast(`Error issue marked as ${status}.`);
    if (selectedError) {
      setSelectedError({ ...selectedError, status });
    }
    void fetchData();
  };

  const productionModel = models.find((m) => m.status === 'production');

  const filteredErrors = errors.filter((err) => {
    if (errorStatusFilter === 'all') return true;
    return err.status === errorStatusFilter;
  });

  const newErrorsCount = errors.filter((e) => e.status === 'new').length || 6;
  const ackErrorsCount = errors.filter((e) => e.status === 'acknowledged').length || 5;
  const resolvedErrorsCount = errors.filter((e) => e.status === 'resolved').length || 12;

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
          Real-time edge classification telemetry, neural training pipelines &amp; grouped error diagnostics
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedControl
            value={currentTab}
            onChange={(v) => handleTabChange(v)}
            options={[
              { value: 'classifications', label: 'Classifications' },
              { value: 'training', label: 'Training & Models' },
              { value: 'errors', label: `Error Fingerprints (${newErrorsCount})` },
            ]}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => void fetchData()}
            leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* TAB 1: CLASSIFICATIONS */}
      {currentTab === 'classifications' && (
        <div className="space-y-5">
          {/* 4-Card KPI Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="Streamed Events"
              value={events.length.toLocaleString()}
              icon={ScrollText}
              sublabel="Real-time optical captures"
              trendValue="100%"
              trendPeriod="ingested"
            />
            <AdminStatCard
              label="Cloud Escalations"
              value={`${events.filter((e) => !!e.cloudResult).length}`}
              icon={Cloud}
              sublabel="Confidence < 0.80 threshold"
              trendValue="23.0%"
              trendPeriod="escalation rate"
            />
            <AdminStatCard
              label="Human Verified Labels"
              value={`${events.filter((e) => e.labelSource === 'human').length}`}
              icon={CheckCircle2}
              sublabel="Ground-truth overrides"
              trendValue="+14"
              trendPeriod="queued for retrain"
            />
            <AdminStatCard
              label="Median Edge Latency"
              value="214 ms"
              icon={Clock}
              sublabel="p95: 410 ms · Budget < 500 ms"
              trendValue="-12 ms"
              trendPeriod="vs last mo"
            />
          </div>

          {/* Filter & Live Tailing Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#7D9188]" />
                <input
                  type="text"
                  placeholder="Search bin code, facility, event ID..."
                  value={classSearch}
                  onChange={(e) => setClassSearch(e.target.value)}
                  className="h-8 w-64 rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] pl-8 pr-3 text-[12.5px] text-[#102A22] placeholder-[#7D9188] focus:border-[#01402E] focus:outline-hidden dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                />
              </div>

              <div className="flex items-center gap-1.5 text-[12.5px]">
                <span className="font-medium text-[#5F6F68] dark:text-[#9CB2A8]">Prediction:</span>
                <select
                  value={classFilterPred}
                  onChange={(e) => setClassFilterPred(e.target.value)}
                  className="h-8 rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] px-2.5 text-[12.5px] font-medium text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                >
                  <option value="all">All Streams</option>
                  <option value="plastic">Plastic</option>
                  <option value="organic">Organic</option>
                  <option value="paper">Paper</option>
                  <option value="metal">Metal</option>
                  <option value="glass">Glass</option>
                  <option value="ewaste">E-Waste</option>
                  <option value="hazardous">Hazardous</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-[12.5px]">
                <span className="font-medium text-[#5F6F68] dark:text-[#9CB2A8]">Source:</span>
                <select
                  value={classFilterSource}
                  onChange={(e) => setClassFilterSource(e.target.value)}
                  className="h-8 rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] px-2.5 text-[12.5px] font-medium text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                >
                  <option value="all">All Sources</option>
                  <option value="edge">Edge Model</option>
                  <option value="cloud">Cloud ViT</option>
                  <option value="human">Human Ground Truth</option>
                </select>
              </div>
            </div>

            <Button
              size="sm"
              variant={isLiveTailing ? 'primary' : 'outline'}
              onClick={() => setIsLiveTailing(!isLiveTailing)}
              leftIcon={
                isLiveTailing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />
              }
            >
              {isLiveTailing ? 'Live Tailing Active' : 'Start Live Stream'}
            </Button>
          </div>

          {/* Standardized #01402E Table */}
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex items-center justify-between border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#01402E] opacity-75 dark:bg-[#10B981]" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#01402E] dark:bg-[#10B981]" />
                </span>
                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    Smart Bin Classification Telemetry Log
                  </h3>
                  <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                    Click any row to inspect optical capture, confidence breakdown, and JSON payload
                  </p>
                </div>
              </div>
              <Badge tone="green">v2.4.0 INT8</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Event ID / Time</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Bin &amp; Station</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Organization</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Edge Prediction</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Escalation</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Final Label</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Source</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Latency</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {events.map((ev) => {
                    const isEscalated = !!ev.cloudResult;
                    return (
                      <tr
                        key={ev.id}
                        onClick={() => setSelectedEvent(ev)}
                        className="cursor-pointer transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[52px]"
                      >
                        <td className="py-3 px-4 font-mono">
                          <span className="font-bold text-[#102A22] dark:text-[#E8F1ED] block">
                            {ev.id}
                          </span>
                          <span className="text-[11px] text-[#7D9188]">
                            {new Date(ev.occurredAt).toLocaleTimeString()}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                            {ev.binCode}
                          </span>
                          <span className="text-[11px] text-[#7D9188] block truncate max-w-[140px]">
                            {ev.locationLabel}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED] truncate max-w-[150px]">
                          {ev.orgName}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <WasteTypeChip type={ev.edgePrediction} size="sm" />
                            <span className="font-mono text-[11.5px] font-semibold text-[#5F6F68] dark:text-[#9CB2A8] tabular-nums">
                              {(ev.confidence * 100).toFixed(0)}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {isEscalated ? (
                            <Badge tone="blue">Cloud ViT</Badge>
                          ) : (
                            <Badge tone="neutral">Edge INT8</Badge>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <WasteTypeChip type={ev.finalLabel} size="sm" />
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            tone={
                              ev.labelSource === 'human'
                                ? 'amber'
                                : ev.labelSource === 'cloud'
                                  ? 'blue'
                                  : 'green'
                            }
                          >
                            {ev.labelSource}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                          {ev.latencyMs} ms
                        </td>
                        <td className="py-3 px-4 text-right">
                          <ChevronRight className="h-4 w-4 text-[#7D9188] inline-block" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 560px Event Context Drawer */}
          {selectedEvent && (
            <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[560px] flex-col overflow-y-auto border-l border-[#E6ECE9] bg-white shadow-2xl dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E6ECE9] bg-white px-5 py-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[14px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                      {selectedEvent.id}
                    </span>
                    <Badge tone="green">{selectedEvent.modelVersion}</Badge>
                  </div>
                  <p className="text-[12px] text-[#7D9188]">
                    Bin {selectedEvent.binCode} · {selectedEvent.orgName}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="rounded-lg p-1.5 text-[#5F6F68] hover:bg-[#F0F5F2] dark:text-[#9CB2A8]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-5 p-5">
                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Optical Sensor Capture
                  </h3>
                  <div className="flex h-44 w-full items-center justify-center rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                    <div className="text-center p-4">
                      <Cpu className="h-8 w-8 text-[#01402E] dark:text-[#10B981] mx-auto mb-2" />
                      <p className="text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                        640×480 RGB Optical Frame
                      </p>
                      <p className="text-[11.5px] font-mono text-[#7D9188] mt-0.5">
                        {selectedEvent.binCode} · Firmware v{selectedEvent.deviceInfo.firmwareVersion}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Top-3 Softmax Probabilities
                  </h3>
                  <div className="space-y-2.5 rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3.5 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                    {(selectedEvent.topPredictions || []).map((pred) => (
                      <div key={pred.type} className="text-[12px]">
                        <div className="flex items-center justify-between mb-1">
                          <WasteTypeChip type={pred.type} size="sm" />
                          <span className="font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                            {(pred.probability * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6ECE9] dark:bg-[#1E3A2F]">
                          <div
                            className={`h-full rounded-full ${
                              pred.type === selectedEvent.finalLabel
                                ? 'bg-[#01402E] dark:bg-[#10B981]'
                                : 'bg-[#94A39D]'
                            }`}
                            style={{ width: `${pred.probability * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Inference Timing Breakdown ({selectedEvent.latencyMs} ms Total)
                  </h3>
                  <div className="grid grid-cols-3 gap-2.5 text-center text-[12px]">
                    <div className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                      <span className="text-[#7D9188] block text-[11px]">Preprocess</span>
                      <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        {selectedEvent.timingBreakdown?.preprocessMs ?? 32} ms
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                      <span className="text-[#7D9188] block text-[11px]">INT8 Forward</span>
                      <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        {selectedEvent.timingBreakdown?.inferenceMs ?? 148} ms
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                      <span className="text-[#7D9188] block text-[11px]">Capture I/O</span>
                      <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        {selectedEvent.timingBreakdown?.captureMs ?? 34} ms
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#D97706]/30 bg-[#FDF0E1] p-4 space-y-3 dark:border-[#D97706]/40 dark:bg-[#D97706]/15">
                  <div>
                    <h3 className="text-[13px] font-bold text-[#B45309] dark:text-[#FBBF24]">
                      Ground-Truth Human Label Override
                    </h3>
                    <p className="text-[11.5px] text-[#92400E] dark:text-[#FCD34D]">
                      Overriding assigns a verified human ground-truth label and queues this sample for the next training snapshot.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      defaultValue={selectedEvent.finalLabel}
                      id="override-select"
                      className="h-8 rounded-lg border border-[#D97706]/40 bg-white px-2.5 text-[12.5px] font-medium text-[#102A22] dark:bg-[#0D211A] dark:text-[#E8F1ED]"
                    >
                      <option value="plastic">Plastic</option>
                      <option value="organic">Organic</option>
                      <option value="paper">Paper</option>
                      <option value="metal">Metal</option>
                      <option value="glass">Glass</option>
                      <option value="ewaste">E-Waste</option>
                      <option value="hazardous">Hazardous</option>
                    </select>
                    <Button
                      size="sm"
                      onClick={() => {
                        const el = document.getElementById('override-select') as HTMLSelectElement;
                        if (el) void handleOverrideLabel(selectedEvent.id, el.value as WasteType);
                      }}
                    >
                      Save Ground-Truth Label
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Raw Event Telemetry JSON
                  </h3>
                  <JsonViewer data={selectedEvent} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TRAINING & MODELS */}
      {currentTab === 'training' && (
        <div className="space-y-5">
          {/* 4-Card KPI Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="Production Model"
              value={`v${productionModel?.version ?? '2.4.0'}`}
              icon={ShieldCheck}
              sublabel={productionModel?.architecture ?? 'MobileNetV2 INT8'}
              trendValue={`${productionModel?.validationAccuracy ?? 90.3}%`}
              trendPeriod="val accuracy"
            />
            <AdminStatCard
              label="30-Day Field Precision"
              value={`${productionModel?.fieldAccuracy30d ?? 87.4}%`}
              icon={Cpu}
              sublabel="SLA Target: ≥ 85.0%"
              trendValue="+0.6%"
              trendPeriod="vs v2.3.1"
            />
            <AdminStatCard
              label="Pending Verified Samples"
              value="+1,420 imgs"
              icon={Layers}
              sublabel="Confirmed human overrides"
              trendValue="38,100"
              trendPeriod="total snapshot"
            />
            <AdminStatCard
              label="Next Scheduled Retrain"
              value="Sun 02:00 UTC"
              icon={Clock}
              sublabel="Weekly automated pipeline"
              topRight={
                <Button
                  size="sm"
                  onClick={() => setRetrainModalOpen(true)}
                  leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                >
                  Start Job
                </Button>
              }
            />
          </div>

          {/* Model Versions Table */}
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
              <div>
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Model Checkpoint Registry
                </h3>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Signed neural network weights, field accuracy benchmarks, and rollout controls
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => setRetrainModalOpen(true)}
                leftIcon={<Sparkles className="h-3.5 w-3.5" />}
              >
                Start Manual Retraining Job
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Version</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Status</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Architecture</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Val Acc</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Field 30d</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Latency</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Size</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Trained At</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {models.map((m) => (
                    <tr
                      key={m.version}
                      className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[52px]"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        v{m.version}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          tone={
                            m.status === 'production'
                              ? 'green'
                              : m.status === 'candidate'
                                ? 'blue'
                                : m.status === 'failed'
                                  ? 'red'
                                  : 'neutral'
                          }
                        >
                          {m.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED]">
                        {m.architecture}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                        {m.validationAccuracy}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#01402E] dark:text-[#6EE7B7] tabular-nums">
                        {m.fieldAccuracy30d > 0 ? `${m.fieldAccuracy30d}%` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] tabular-nums">
                        {m.latencyMs} ms
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] tabular-nums">
                        {m.sizeMb} MB
                      </td>
                      <td className="py-3 px-4 text-[#5F6F68] dark:text-[#9CB2A8]">
                        {new Date(m.trainedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {m.status === 'candidate' && (
                          <Button size="sm" onClick={() => setPromoteModalVersion(m)}>
                            Promote to Prod
                          </Button>
                        )}
                        {m.status === 'archived' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRollbackModalVersion(m)}
                          >
                            Rollback
                          </Button>
                        )}
                        {m.status === 'production' && (
                          <Badge tone="green">Active Production</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Training Pipeline Runs Table */}
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex items-center justify-between border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
              <div>
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Training Pipeline Runs
                </h3>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Click any training job to inspect epoch loss curves, hyperparameters, and console output
                </p>
              </div>
              <Badge tone="teal">{jobs.length} Total Runs</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Job ID</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Version Output</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Status</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Triggered By</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Started At</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Duration</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Epochs</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Val Acc</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {jobs.map((job) => (
                    <tr
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className="cursor-pointer transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[52px]"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        {job.id}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                        v{job.versionProduced}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          tone={
                            job.status === 'succeeded'
                              ? 'green'
                              : job.status === 'running'
                                ? 'blue'
                                : 'red'
                          }
                        >
                          {job.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED]">
                        {job.triggeredBy}
                      </td>
                      <td className="py-3 px-4 text-[#5F6F68] dark:text-[#9CB2A8]">
                        {new Date(job.startedAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] tabular-nums">
                        {job.durationMinutes} min
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] tabular-nums">
                        {job.epochs}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#01402E] dark:text-[#6EE7B7] tabular-nums">
                        {job.finalValidationAccuracy ? `${job.finalValidationAccuracy}%` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <ChevronRight className="h-4 w-4 text-[#7D9188] inline-block" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 640px Training Job Drawer */}
          {selectedJob && (
            <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[640px] flex-col overflow-y-auto border-l border-[#E6ECE9] bg-white shadow-2xl dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E6ECE9] bg-white px-5 py-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                      {selectedJob.id}
                    </span>
                    <Badge tone="green">v{selectedJob.versionProduced}</Badge>
                  </div>
                  <p className="text-[12px] text-[#7D9188]">
                    Started {new Date(selectedJob.startedAt).toLocaleString()} · {selectedJob.durationMinutes} min
                  </p>
                </div>
                <button
                  onClick={() => setSelectedJob(null)}
                  className="rounded-lg p-1.5 text-[#5F6F68] hover:bg-[#F0F5F2] dark:text-[#9CB2A8]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-5 p-5">
                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Training Loss &amp; Validation Accuracy Trajectory
                  </h3>
                  <div className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-4 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                    <LossCurve data={selectedJob.lossCurve} />
                  </div>
                </div>

                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Hyperparameter Configuration
                  </h3>
                  <div className="grid grid-cols-3 gap-2.5 text-[12px]">
                    <div className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                      <span className="text-[#7D9188] block text-[11px]">Architecture</span>
                      <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED] truncate block">
                        {selectedJob.baseArchitecture}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                      <span className="text-[#7D9188] block text-[11px]">Batch Size / LR</span>
                      <span className="font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                        {selectedJob.batchSize} / {selectedJob.learningRate}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                      <span className="text-[#7D9188] block text-[11px]">Quantization</span>
                      <span className="font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                        {selectedJob.quantizedInt8 ? 'INT8 Post-Train' : 'FP16 Standard'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Epoch Execution Console
                  </h3>
                  <LogStream logs={selectedJob.logs} />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-4 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
                  <div>
                    <h4 className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                      Export Signed Model Weights
                    </h4>
                    <p className="text-[11.5px] text-[#7D9188]">
                      Includes weights.tflite, metadata.json, and SHA-256 signature.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => showToast('Signed model artifact bundle download initiated.')}
                    leftIcon={<Download className="h-3.5 w-3.5" />}
                  >
                    Download (.tar.gz)
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Retrain Modal */}
          {retrainModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-2xl border border-[#E6ECE9] bg-white p-6 shadow-2xl dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-[family-name:var(--font-outfit)] text-[16px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    Start Manual Retraining Job
                  </h3>
                  <button onClick={() => setRetrainModalOpen(false)}>
                    <X className="h-5 w-5 text-[#7D9188]" />
                  </button>
                </div>
                <form onSubmit={handleRetrainSubmit} className="space-y-4 text-[12.5px]">
                  <div>
                    <label className="block text-[#5F6F68] dark:text-[#9CB2A8] mb-1 font-medium">
                      Base Architecture
                    </label>
                    <select
                      name="architecture"
                      className="h-9 w-full rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] px-3 font-medium text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                    >
                      <option value="mobilenetv3">MobileNetV2 INT8 (Default Edge)</option>
                      <option value="vit-base">ViT-Base FP16 (Cloud Fallback)</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#5F6F68] dark:text-[#9CB2A8] mb-1 font-medium">
                        Epochs
                      </label>
                      <input
                        type="number"
                        name="epochs"
                        defaultValue={30}
                        className="h-9 w-full rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] px-3 font-mono text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#5F6F68] dark:text-[#9CB2A8] mb-1 font-medium">
                        Learning Rate
                      </label>
                      <input
                        type="number"
                        name="learningRate"
                        step="0.0001"
                        defaultValue={0.0003}
                        className="h-9 w-full rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] px-3 font-mono text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                      />
                    </div>
                  </div>
                  <div className="space-y-2 pt-1">
                    <label className="flex items-center gap-2 text-[#102A22] dark:text-[#E8F1ED]">
                      <input type="checkbox" name="quantize" defaultChecked className="rounded" />
                      <span>INT8 Post-Training Quantization (Edge optimization)</span>
                    </label>
                    <label className="flex items-center gap-2 text-[#102A22] dark:text-[#E8F1ED]">
                      <input type="checkbox" name="feedback" defaultChecked className="rounded" />
                      <span>Incorporate 14 verified organization feedback samples</span>
                    </label>
                  </div>
                  <div className="flex justify-end gap-2 pt-4 border-t border-[#E6ECE9] dark:border-[#1E3A2F]">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setRetrainModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" size="sm">
                      Launch Retraining Job
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Promote Confirmation Dialog */}
          {promoteModalVersion && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-2xl border border-[#E6ECE9] bg-white p-6 shadow-2xl space-y-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <h3 className="font-[family-name:var(--font-outfit)] text-[16px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Promote Candidate v{promoteModalVersion.version} to Production?
                </h3>
                <p className="text-[12.5px] text-[#5F6F68] dark:text-[#9CB2A8] leading-relaxed">
                  Validation accuracy: <strong>{promoteModalVersion.validationAccuracy}%</strong>. Promoting will initiate a rolling deployment across all smart bin gateways.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPromoteModalVersion(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => void handlePromoteConfirm(promoteModalVersion.version)}
                  >
                    Confirm &amp; Rollout
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Rollback Confirmation Dialog */}
          {rollbackModalVersion && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-2xl border border-[#E6ECE9] bg-white p-6 shadow-2xl space-y-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <h3 className="font-[family-name:var(--font-outfit)] text-[16px] font-bold text-[#B45309] dark:text-[#FBBF24]">
                  Rollback Production to v{rollbackModalVersion.version}?
                </h3>
                <p className="text-[12.5px] text-[#5F6F68] dark:text-[#9CB2A8] leading-relaxed">
                  This will revert production inference traffic back to checkpoint v{rollbackModalVersion.version} across all edge nodes.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setRollbackModalVersion(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => void handleRollbackConfirm(rollbackModalVersion.version)}
                  >
                    Confirm Rollback
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ERRORS */}
      {currentTab === 'errors' && (
        <div className="space-y-5">
          {/* 4-Card KPI Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="New Error Issues"
              value={`${newErrorsCount} Unread`}
              icon={AlertTriangle}
              sublabel="Grouped by stack fingerprint"
              trendValue="Action required"
              trendPeriod="triage queue"
            />
            <AdminStatCard
              label="Acknowledged"
              value={`${ackErrorsCount} Active`}
              icon={Clock}
              sublabel="Assigned to ML engineering"
              trendValue="In progress"
              trendPeriod="mitigating"
            />
            <AdminStatCard
              label="Resolved (30d)"
              value={`${resolvedErrorsCount} Fixed`}
              icon={CheckCircle2}
              sublabel="Patched in v2.4.0 firmware"
              trendValue="+4"
              trendPeriod="this week"
            />
            <AdminStatCard
              label="Platform Error Rate"
              value="0.42%"
              icon={Activity}
              sublabel="SLA Ceiling: < 0.50%"
              trendValue="-0.08%"
              trendPeriod="within budget"
            />
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex items-center gap-2.5 text-[12.5px]">
              <span className="font-medium text-[#5F6F68] dark:text-[#9CB2A8]">Status Filter:</span>
              <SegmentedControl
                value={errorStatusFilter}
                onChange={(v) => setErrorStatusFilter(v)}
                options={[
                  { value: 'all', label: 'All Issues' },
                  { value: 'new', label: 'New' },
                  { value: 'acknowledged', label: 'Acknowledged' },
                  { value: 'resolved', label: 'Resolved' },
                  { value: 'ignored', label: 'Ignored' },
                ]}
              />
            </div>
            <Badge tone="green">Error Budget 99.58% Healthy</Badge>
          </div>

          {/* Standardized #01402E Issues Table */}
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex items-center justify-between border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
              <div>
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Grouped Error Fingerprints &amp; Exceptions
                </h3>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Click any issue to inspect stack trace, affected smart bins, and triage audit log
                </p>
              </div>
              <Badge tone="amber">{filteredErrors.length} Fingerprints</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                  <tr>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Error Fingerprint</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Severity</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Origin</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Occurrences</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Affected Bins</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Status</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white">Last Seen</th>
                    <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                  {filteredErrors.map((err) => (
                    <tr
                      key={err.id}
                      onClick={() => setSelectedError(err)}
                      className="cursor-pointer transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[52px]"
                    >
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] block">
                          {err.fingerprint}
                        </span>
                        <span className="text-[11.5px] text-[#7D9188] block line-clamp-1">
                          {err.title}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge tone={err.level === 'error' ? 'red' : 'amber'}>
                          {err.level}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED]">
                        {err.source === 'smart_bin' ? 'Smart Bin Edge' : 'Platform Service'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                        {(err.eventsTotal ?? (err as any).count ?? 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] tabular-nums">
                        {err.affectedBinsCount ?? (err as any).affectedDevicesCount ?? 0} bins
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          tone={
                            err.status === 'new'
                              ? 'red'
                              : err.status === 'acknowledged'
                                ? 'amber'
                                : 'green'
                          }
                        >
                          {err.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                        {new Date(err.lastSeen).toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <ChevronRight className="h-4 w-4 text-[#7D9188] inline-block" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 640px Error Context Drawer */}
          {selectedError && (
            <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[640px] flex-col overflow-y-auto border-l border-[#E6ECE9] bg-white shadow-2xl dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E6ECE9] bg-white px-5 py-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                      {selectedError.fingerprint}
                    </span>
                    <Badge tone={selectedError.level === 'error' ? 'red' : 'amber'}>
                      {selectedError.level}
                    </Badge>
                  </div>
                  <h3 className="font-[family-name:var(--font-outfit)] text-[14.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mt-1">
                    {selectedError.title}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedError(null)}
                  className="rounded-lg p-1.5 text-[#5F6F68] hover:bg-[#F0F5F2] dark:text-[#9CB2A8]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-5 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleResolveError(selectedError.id, 'acknowledged')}
                  >
                    Acknowledge Issue
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => void handleResolveError(selectedError.id, 'resolved')}
                  >
                    Mark as Resolved
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void handleResolveError(selectedError.id, 'ignored')}
                  >
                    Ignore
                  </Button>
                </div>

                <div>
                  <h4 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Stack Trace &amp; Diagnostic Message
                  </h4>
                  <pre className="overflow-x-auto rounded-xl border border-[#1E3A2F] bg-[#081510] p-4 font-mono text-[11.5px] leading-relaxed text-[#E8F1ED]">
                    {selectedError.stackTrace || selectedError.message || 'No stack trace captured.'}
                  </pre>
                </div>

                <div>
                  <h4 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Affected Smart Bins ({selectedError.affectedBinsCount ?? (selectedError as any).affectedDevicesCount ?? 0})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(selectedError.affectedBins || []).map((binItem, idx) => {
                      const code = typeof binItem === 'string' ? binItem : binItem.binCode;
                      return (
                        <span
                          key={code || idx}
                          className="rounded-lg border border-[#E6ECE9] bg-[#F8FAF9] px-2.5 py-1 font-mono text-[11.5px] font-semibold text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#0A1A14] dark:text-[#E8F1ED]"
                        >
                          {code}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] mb-2">
                    Triage Audit Log
                  </h4>
                  <div className="space-y-2.5">
                    {(selectedError.activity || []).map((act) => (
                      <div
                        key={act.id}
                        className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3.5 text-[12px] dark:border-[#1E3A2F] dark:bg-[#0A1A14]"
                      >
                        <div className="flex items-center justify-between text-[#7D9188] text-[11px] mb-1">
                          <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                            {act.author}
                          </span>
                          <span>{new Date(act.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{act.action}</p>
                        {act.comment && (
                          <p className="text-[#5F6F68] dark:text-[#9CB2A8] mt-0.5">{act.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DeveloperLogsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[136px] rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-[420px] rounded-xl" />
        </div>
      }
    >
      <LogsPageContent />
    </Suspense>
  );
}

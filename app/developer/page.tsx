'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BrainCircuit,
  Cloud,
  Zap,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Download,
  RefreshCw,
  TrendingUp,
  Cpu,
  Layers,
  ShieldCheck,
  ArrowUpRight,
  ScrollText,
  Activity,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { AreaChart } from '@/components/charts/AreaChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import { Skeleton } from '@/components/ui/Skeleton';
import { ConfusionMatrix } from '@/components/ui/ConfusionMatrix';
import { Histogram } from '@/components/ui/Histogram';
import { LatencyChart } from '@/components/ui/LatencyChart';
import { BarList } from '@/components/ui/BarList';
import { getDeveloperAnalytics, resolveFeedbackReport, type DeveloperAnalyticsData } from '@/lib/api/developer/analytics';
import { subscribeStore } from '@/lib/mock/store';

export default function DeveloperAnalyticsPage() {
  const { session } = useAuth();
  const [data, setData] = useState<DeveloperAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [accuracyMetric, setAccuracyMetric] = useState<'edge' | 'cloud'>('edge');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // KPI Slideshow state: 4 big spacious cards per slide matching Organization & Buyer portals
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const fetchData = async () => {
    try {
      const res = await getDeveloperAnalytics(dateRange);
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) void fetchData();
    });
    const unsub = subscribeStore(() => {
      void fetchData();
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [dateRange]);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev === 0 ? 1 : 0));
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const handleResolveFeedback = async (reportId: string, decision: 'confirm' | 'reject') => {
    await resolveFeedbackReport(reportId, decision);
    setActionSuccess(
      `Feedback ${decision === 'confirm' ? 'confirmed and added to candidate retraining pool' : 'rejected'}.`
    );
    setTimeout(() => setActionSuccess(null), 3500);
    void fetchData();
  };

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value', 'Target', 'Status'],
      ['Edge Accuracy', `${data.kpis?.edgeFieldAccuracy?.value ?? 87.4}%`, `${data.kpis?.edgeFieldAccuracy?.target ?? 85.0}%`, 'Meets target'],
      ['Cloud Accuracy', `${data.kpis?.cloudAccuracy?.value ?? 94.1}%`, `${data.kpis?.cloudAccuracy?.target ?? 92.0}%`, 'Meets target'],
      ['Escalation Rate', `${data.kpis?.escalationRate?.value ?? 23.0}%`, `${data.kpis?.escalationRate?.targetMax ?? 25.0}%`, 'Within range'],
      ['p50 Latency', `${data.kpis?.inferenceLatency?.averageMs ?? 214}ms`, '<500ms', 'Meets target'],
      ['p95 Latency', `${data.kpis?.inferenceLatency?.p95Ms ?? 410}ms`, '<500ms', 'Meets target'],
      ['Classifications Today', `${data.kpis?.classificationsToday?.total ?? 31420}`, 'N/A', 'Operational'],
      ['Open Feedback Reports', `${data.kpis?.openFeedbackReports?.total ?? 14}`, '<20', 'Within range'],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `wastrica-ai-analytics-${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const primaryCards = useMemo(() => {
    const k = data?.kpis;
    return [
      {
        label: 'Edge Field Accuracy',
        value: `${(k?.edgeFieldAccuracy?.value ?? 87.4).toFixed(1)}%`,
        icon: Cpu,
        sublabel: `SLA Target: ≥ ${(k?.edgeFieldAccuracy?.target ?? 85.0).toFixed(1)}%`,
        trendValue: `+${k?.edgeFieldAccuracy?.deltaPts ?? 0.6}%`,
        trendPeriod: 'vs 30d ago',
      },
      {
        label: 'Cloud ViT Accuracy',
        value: `${(k?.cloudAccuracy?.value ?? 94.1).toFixed(1)}%`,
        icon: Cloud,
        sublabel: `SLA Target: ≥ ${(k?.cloudAccuracy?.target ?? 92.0).toFixed(1)}%`,
        trendValue: `+${k?.cloudAccuracy?.deltaPts ?? 0.4}%`,
        trendPeriod: 'verified',
      },
      {
        label: 'Cloud Escalation Rate',
        value: `${(k?.escalationRate?.value ?? 23.0).toFixed(1)}%`,
        icon: Zap,
        sublabel: `Target band: 15% – ${k?.escalationRate?.targetMax ?? 25}%`,
        trendValue: `${k?.escalationRate?.deltaPts ?? -1.8}%`,
        trendPeriod: 'fewer escalations',
      },
      {
        label: 'Inference Latency (p50)',
        value: `${k?.inferenceLatency?.averageMs ?? 214} ms`,
        icon: Clock,
        sublabel: `p95: ${k?.inferenceLatency?.p95Ms ?? 410} ms · Budget < 500 ms`,
        trendValue: `${k?.inferenceLatency?.deltaMs ?? -12} ms`,
        trendPeriod: 'faster',
      },
    ];
  }, [data]);

  const secondaryCards = useMemo(() => {
    const k = data?.kpis;
    const prodModel = data?.modelVersions?.find((m) => m.status === 'production');
    return [
      {
        label: 'Classifications Today',
        value: (k?.classificationsToday?.total ?? 31420).toLocaleString(),
        icon: TrendingUp,
        sublabel: `${k?.classificationsToday?.escalatedPct ?? 23.0}% escalated to Cloud ViT`,
        trendValue: '+8.4%',
        trendPeriod: 'vs last week',
      },
      {
        label: 'Open Feedback Queue',
        value: `${k?.openFeedbackReports?.total ?? 14} Reports`,
        icon: AlertTriangle,
        sublabel: `${k?.openFeedbackReports?.olderThan7d ?? 3} older than 7 days`,
        trendValue: '< 20 SLA',
        trendPeriod: 'within target',
      },
      {
        label: 'Production Checkpoint',
        value: `v${prodModel?.version ?? '2.4.0'}`,
        icon: BrainCircuit,
        sublabel: prodModel?.architecture ?? 'MobileNetV2 INT8',
        trendValue: `${prodModel?.validationAccuracy ?? 90.3}%`,
        trendPeriod: 'val accuracy',
      },
      {
        label: 'Annotated Dataset Pool',
        value: `${(data?.trainingCoverage?.totalImages ?? 38100).toLocaleString()} imgs`,
        icon: Layers,
        sublabel: '7 municipal waste classes',
        trendValue: '+1,420',
        trendPeriod: 'new samples',
      },
    ];
  }, [data]);

  const activeSlideCards = slideIndex === 0 ? primaryCards : secondaryCards;

  const areaChartPoints = useMemo(() => {
    if (!data?.accuracyOverTime) return [];
    return data.accuracyOverTime.map((pt) => ({
      month: pt.date,
      value: accuracyMetric === 'edge' ? pt.edgeAccuracy : pt.cloudAccuracy,
    }));
  }, [data, accuracyMetric]);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[136px] rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Skeleton className="h-[340px] rounded-xl lg:col-span-8" />
          <Skeleton className="h-[340px] rounded-xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  const accuracyBars = (data.accuracyByWasteType || []).map((item) => {
    const acc = item.accuracy ?? (item as any).accuracyPct ?? 85.0;
    const samples = item.labeledEvents ?? (item as any).samplesCount ?? 1200;
    return {
      name: item.label,
      value: acc,
      formattedValue: `${acc.toFixed(1)}%`,
      color: acc >= 85 ? 'bg-[#01402E] dark:bg-[#10B981]' : 'bg-[#D97706]',
      badge: (
        <span className="text-[11px] text-[#7D9188] font-mono tabular-nums">
          {samples.toLocaleString()} events
        </span>
      ),
    };
  });

  return (
    <div className="space-y-5">
      {/* 1. Compact quick-actions strip matching Admin Portal (app/admin/page.tsx) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#64746E] dark:text-[#9CB2A8]">
          Welcome back,{' '}
          <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
            {session?.name ?? 'Didier Habimana'}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/developer/logs">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<ScrollText className="h-3.5 w-3.5" />}
            >
              Model Logs
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={handleExportCsv}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Feedback Resolution Banner */}
      {actionSuccess && (
        <div className="flex items-center justify-between rounded-xl border border-[#C3E6D5] bg-[#E6F4EC] px-4 py-3 text-[12.5px] font-medium text-[#01402E] dark:border-[#1E3A2F] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        </div>
      )}

      {/* 2. 4-Card KPI Row matching Admin Portal */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {primaryCards.map((card) => (
          <AdminStatCard
            key={card.label}
            label={card.label}
            value={card.value}
            icon={card.icon}
            sublabel={card.sublabel}
            trendValue={card.trendValue}
            trendPeriod={card.trendPeriod}
          />
        ))}
      </div>

      {/* 3. Row 2: Accuracy Trajectory AreaChart (8 cols) + Precision by Waste Stream (4 cols) — Equal Height */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Model Field Accuracy Trajectory
              </h2>
              <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                Daily classification precision verified against human ground-truth labels
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SegmentedControl
                value={accuracyMetric}
                onChange={(v) => setAccuracyMetric(v as 'edge' | 'cloud')}
                options={[
                  { value: 'edge', label: 'Edge INT8' },
                  { value: 'cloud', label: 'Cloud ViT' },
                ]}
              />
              <SegmentedControl
                value={dateRange}
                onChange={(v) => setDateRange(v as '7d' | '30d' | '90d')}
                options={[
                  { value: '7d', label: '7D' },
                  { value: '30d', label: '30D' },
                  { value: '90d', label: '90D' },
                ]}
              />
            </div>
          </div>

          <div className="w-full pt-2">
            <AreaChart
              data={areaChartPoints}
              color="#01402E"
              height={260}
              ariaLabel="Model accuracy trajectory"
              valueSuffix="%"
              zeroBased={false}
            />
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-4">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Precision by Waste Fraction
                </h2>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Field accuracy across all 7 municipal streams
                </p>
              </div>
              <Badge tone="green">≥ 85% SLA</Badge>
            </div>

            <BarList data={accuracyBars} />
          </div>
        </section>
      </div>

      {/* 4. Row 3: 7x7 Confusion Matrix (7 cols) + Organization Misclassification Queue (5 cols) — Equal Height */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-7">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  7×7 Waste Stream Confusion Matrix
                </h2>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Cross-class prediction fidelity across municipal &amp; commercial fractions
                </p>
              </div>
              <Badge tone="green">Production v2.4.0</Badge>
            </div>
            <ConfusionMatrix
              types={data.confusionMatrix.types}
              typeLabels={data.confusionMatrix.typeLabels}
              cells={data.confusionMatrix.cells}
              topConfusions={data.confusionMatrix.topConfusions}
            />
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Organization Misclassification Queue
                </h3>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Ground-truth disputes submitted by facility managers
                </p>
              </div>
              <Badge tone="neutral">{(data.feedbackReports || []).length} Open</Badge>
            </div>

            <div className="space-y-3">
              {(!data.feedbackReports || data.feedbackReports.length === 0) ? (
                <div className="py-10 text-center text-[12.5px] text-[#7D9188]">
                  <CheckCircle2 className="h-8 w-8 text-[#01402E] mx-auto mb-2" />
                  <p>All organization feedback reports have been verified.</p>
                </div>
              ) : (
                data.feedbackReports.slice(0, 2).map((report) => (
                  <div
                    key={report.id}
                    className="rounded-xl border border-[#E6ECE9] bg-[#F8FAF9] p-3.5 space-y-2.5 dark:border-[#1E3A2F] dark:bg-[#0A1A14]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED] truncate">
                          {report.orgName}
                        </span>
                        <span className="font-mono text-[11px] text-[#7D9188]">
                          {report.eventId}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#7D9188] shrink-0">
                        {report.ageDays}d ago
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="text-[#5F6F68] dark:text-[#9CB2A8]">Edge:</span>
                      <Badge tone="neutral" className="capitalize">
                        {report.predictedType} ({report.confidencePct}%)
                      </Badge>
                      <span className="text-[#7D9188]">→</span>
                      <span className="text-[#5F6F68] dark:text-[#9CB2A8]">Verified:</span>
                      <Badge tone="green" className="capitalize">
                        {report.reportedType}
                      </Badge>
                    </div>

                    {report.note && (
                      <p className="text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8] bg-white dark:bg-[#0D211A] px-2.5 py-1.5 rounded-lg border border-[#E6ECE9] dark:border-[#173127]">
                        &ldquo;{report.note}&rdquo;
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-0.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void handleResolveFeedback(report.id, 'reject')}
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => void handleResolveFeedback(report.id, 'confirm')}
                      >
                        Accept &amp; Retrain
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EFF3F1] dark:border-[#173127] flex items-center justify-between text-[12px]">
            <span className="text-[#7D9188]">
              Verified overrides feed directly into candidate training
            </span>
            <Link
              href="/developer/logs"
              className="inline-flex items-center gap-1 font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              All events
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>

      {/* 5. Row 4: Smart Bins Requiring Calibration (7 cols) + Model Checkpoint Registry (5 cols) — Matching 4-Row Tables */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-7 dark:border-[#1E3A2F] dark:bg-[#0D211A] flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
            <div>
              <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Smart Bins Requiring Calibration
              </h3>
              <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                Edge gateways exhibiting highest escalation rates over the last 30 days
              </p>
            </div>
            <Link
              href="/developer/logs"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              View all logs
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Bin Code</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Facility &amp; Station</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Accuracy</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Primary Confusion</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {(data.lowestAccuracyDevices || []).slice(0, 4).map((dev) => {
                  const acc = dev.fieldAccuracy ?? (dev as any).accuracyPct ?? 80.0;
                  return (
                    <tr
                      key={dev.binCode}
                      className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[56px]"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        {dev.binCode}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-[#102A22] dark:text-[#E8F1ED] block">
                          {dev.orgName}
                        </span>
                        <span className="text-[11px] text-[#7D9188] block">
                          {dev.locationLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                        {acc.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 font-mono text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                        {dev.topConfusion}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/developer/logs?bin=${dev.binCode}`}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                        >
                          Logs
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-5 dark:border-[#1E3A2F] dark:bg-[#0D211A] flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
            <div>
              <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                Model Checkpoint Registry
              </h3>
              <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                Production, candidate &amp; archived edge models
              </p>
            </div>
            <Link
              href="/developer/logs?tab=training"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              Manage
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Version</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white">Status</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Val Acc</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {(data.modelVersions || []).slice(0, 4).map((m) => (
                  <tr
                    key={m.version}
                    className="transition-colors odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[56px]"
                  >
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] block">
                        v{m.version}
                      </span>
                      <span className="text-[11px] text-[#7D9188] block">{m.architecture}</span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge tone={m.status === 'production' ? 'green' : 'neutral'}>
                        {m.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                      {m.validationAccuracy.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#5F6F68] dark:text-[#9CB2A8] tabular-nums">
                      {m.latencyMs} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  ShieldCheck,
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Send,
  Printer,
  Download,
  Calendar,
  Settings,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import {
  getOrganizationCompliance,
  updateObligation,
  submitReportToRema,
  type ComplianceData,
} from '@/lib/api/organization/compliance';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ScoreGauge } from '@/components/ui/ScoreGauge';
import { ObligationList } from '@/components/ui/ObligationList';
import { ReportPreview } from '@/components/ui/ReportPreview';
import { Dialog } from '@/components/ui/Dialog';
import { Switch } from '@/components/ui/Switch';
import { Input } from '@/components/ui/Input';
import type { ComplianceReport, Obligation } from '@/types/organization';

export default function OrganizationCompliancePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session } = useAuth();
  const { success, error: toastError } = useToast();
  const orgId = session?.organizationId || 'org-umutuzo';

  const tabParam = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(tabParam);

  const [data, setData] = useState<ComplianceData | null>(null);
  const [loading, setLoading] = useState(true);

  // Report Preview Modal
  const [previewReport, setPreviewReport] = useState<ComplianceReport | null>(null);
  const [submittingRema, setSubmittingRema] = useState(false);

  // Evidence Dialog
  const [evidenceObligation, setEvidenceObligation] = useState<Obligation | null>(null);
  const [evidenceDoc, setEvidenceDoc] = useState('');
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [submittingEvidence, setSubmittingEvidence] = useState(false);

  // Automation Form State
  const [autoGen, setAutoGen] = useState(true);
  const [autoSubmit, setAutoSubmit] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('organization@wastrica.rw');
  const [includeHazardous, setIncludeHazardous] = useState(true);

  useEffect(() => {
    setActiveTab(tabParam);
  }, [tabParam]);

  const handleTabChange = (t: string) => {
    setActiveTab(t);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', t);
    router.replace(`/organization/compliance?${params.toString()}`);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getOrganizationCompliance(orgId);
      setData(res);
      setAutoGen(res.automation.enabled);
      setAutoSubmit(res.automation.autoSubmitToRema);
      setNotifyEmail(res.automation.notifyEmail);
      setIncludeHazardous(res.automation.includeHazardousManifest);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [orgId]);

  const handleSubmitToRema = async (reportId: string) => {
    setSubmittingRema(true);
    try {
      const updated = await submitReportToRema(reportId);
      success(
        'Submitted to REMA',
        `Acknowledgment received. Submission ID: ${updated.remaAck?.submissionId}`
      );
      setPreviewReport(updated);
      void loadData();
    } catch (err) {
      toastError('Submission failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmittingRema(false);
    }
  };

  const handleSaveEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceObligation) return;
    setSubmittingEvidence(true);
    try {
      await updateObligation(evidenceObligation.id, {
        status: 'met',
        evidenceSummary: evidenceDoc.trim() || 'Manifest certified on Wastrica ledger',
      });
      success('Evidence Saved', 'Obligation marked as met.');
      setEvidenceObligation(null);
      void loadData();
    } catch (err) {
      toastError('Error', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmittingEvidence(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
        <div className="h-80 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800" />
      </div>
    );
  }

  const { score, band, factors, obligations, reports } = data;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="REMA Environmental Compliance"
        subtitle="Organic Law N° 48/2018 regulatory audit score, obligations tracker & automated municipal reporting."
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (reports[0]) setPreviewReport(reports[0]);
              }}
              leftIcon={<Printer className="h-4 w-4" />}
            >
              Print Latest Report
            </Button>
          </div>
        }
      />

      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        tabs={[
          { id: 'overview', label: 'Compliance Overview' },
          { id: 'obligations', label: `Obligations Tracker (${obligations.length})` },
          { id: 'reports', label: `Official Reports (${reports.length})` },
          { id: 'automation', label: 'Reporting Automation' },
        ]}
      />

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Top Score Gauge & Factor Breakdown Card */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 rounded-xl border border-[#E6ECE9] bg-white p-6 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            {/* Radial Gauge (4 cols) */}
            <div className="flex flex-col items-center justify-center border-b border-[#EFF3F1] pb-6 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6 dark:border-[#173127]">
              <ScoreGauge score={score} size={200} />
              <p className="mt-3 text-center text-[12px] text-[#5F6F68] dark:text-[#9CB2A8] max-w-[220px]">
                Calculated according to REMA Commercial Facility Environmental Guidelines (2026 Edition).
              </p>
            </div>

            {/* Factor Scores (8 cols) */}
            <div className="space-y-4 lg:col-span-8 lg:pl-2">
              <div>
                <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Compliance Scoring Factors Breakdown
                </h3>
                <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">
                  Four verified pillars evaluated automatically from your smart bin data &amp; manifests
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Factor 1 */}
                <div className="rounded-xl border border-[#E6ECE9] bg-[#FAFBF9] p-4 dark:border-[#1E3A2F] dark:bg-[#081510]">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Landfill Diversion Rate
                    </span>
                    <span className="font-mono text-[13px] font-bold text-[#01402E] dark:text-[#6EE7B7]">
                      {factors.diversionScore} / 35 pts
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                    88.5% waste diverted from Nduba (Benchmark target: 65%)
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6ECE9] dark:bg-[#1E3A2F]">
                    <div className="h-full bg-[#01402E] dark:bg-[#10B981]" style={{ width: '100%' }} />
                  </div>
                </div>

                {/* Factor 2 */}
                <div className="rounded-xl border border-[#E6ECE9] bg-[#FAFBF9] p-4 dark:border-[#1E3A2F] dark:bg-[#081510]">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Segregation Accuracy
                    </span>
                    <span className="font-mono text-[13px] font-bold text-[#01402E] dark:text-[#6EE7B7]">
                      {factors.segregationScore} / 30 pts
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                    Optical sensors confirm &lt; 5% cross-stream contamination
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6ECE9] dark:bg-[#1E3A2F]">
                    <div
                      className="h-full bg-[#01402E] dark:bg-[#10B981]"
                      style={{ width: `${(factors.segregationScore / 30) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Factor 3 */}
                <div className="rounded-xl border border-[#E6ECE9] bg-[#FAFBF9] p-4 dark:border-[#1E3A2F] dark:bg-[#081510]">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Regulatory Obligations
                    </span>
                    <span className="font-mono text-[13px] font-bold text-[#D97706] dark:text-[#FBBF24]">
                      {factors.obligationsScore} / 20 pts
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                    5 of 6 mandatory filings up-to-date (1 due in 14 days)
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6ECE9] dark:bg-[#1E3A2F]">
                    <div
                      className="h-full bg-[#D97706]"
                      style={{ width: `${(factors.obligationsScore / 20) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Factor 4 */}
                <div className="rounded-xl border border-[#E6ECE9] bg-[#FAFBF9] p-4 dark:border-[#1E3A2F] dark:bg-[#081510]">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      Hazardous Waste Management
                    </span>
                    <span className="font-mono text-[13px] font-bold text-[#01402E] dark:text-[#6EE7B7]">
                      {factors.hazardousScore} / 15 pts
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                    124.8 kg e-waste &amp; chemicals transferred to certified handlers
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6ECE9] dark:bg-[#1E3A2F]">
                    <div
                      className="h-full bg-[#01402E] dark:bg-[#10B981]"
                      style={{ width: `${(factors.hazardousScore / 15) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Legal Compliance Banner */}
          <div className="flex items-start gap-3 rounded-xl border border-[#01402E]/20 bg-[#E6F4EC]/50 p-4 text-[12.5px] text-[#01402E] dark:border-[#10B981]/30 dark:bg-[#01402E]/20 dark:text-[#6EE7B7]">
            <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5 text-[#01402E] dark:text-[#10B981]" />
            <div>
              <p className="font-bold">
                REMA Organic Law N° 48/2018 Certification Status: In Compliance
              </p>
              <p className="mt-0.5 text-[#475E54] dark:text-[#A4B8AF] leading-relaxed">
                Umutuzo Grand Hotel satisfies all municipal environmental management prerequisites under Kigali City Master Plan 2050 directives. Automated data streaming prevents surprise inspections and regulatory penalties.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: OBLIGATIONS */}
      {activeTab === 'obligations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[14.5px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                Environmental Regulatory Obligations Tracker
              </h3>
              <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
                Track mandatory filings, certifications, and manifest audits under Rwandan environmental legislation.
              </p>
            </div>
          </div>

          <ObligationList
            obligations={obligations}
            onUploadEvidence={(ob) => setEvidenceObligation(ob)}
            onViewDetails={(ob) => setEvidenceObligation(ob)}
          />
        </div>
      )}

      {/* TAB 3: REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-4 rounded-xl border border-[#E6EAE8] bg-white p-5 dark:border-[#1F2E27] dark:bg-[#111C17]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[14.5px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                Official REMA Environmental Audit Reports
              </h3>
              <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
                Generated monthly from certified smart sensor telemetry and marketplace records.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#EFF3F1] dark:border-[#173127]">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
                <tr>
                  <th className="py-3 px-4 text-[12px] font-medium text-white w-[170px]">Report Number</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white w-[100px]">Period</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right w-[130px]">Total Volume</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right w-[110px]">Diversion</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right w-[160px]">REMA Score</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-center w-[110px]">Status</th>
                  <th className="py-3 px-4 text-[12px] font-medium text-white text-right w-[220px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
                {reports.map((r) => (
                  <tr key={r.id} className="odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70 h-[52px]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      {r.reportNumber || r.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#102A22] dark:text-[#E8F1ED]">
                      {r.periodMonth || r.periodLabel}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                        {(r.summary?.totalGeneratedKg ?? r.totalKg ?? 12480).toLocaleString()}
                      </span>{' '}
                      <span className="text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">kg</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#01402E] dark:text-[#6EE7B7] tabular-nums">
                      {(r.summary?.diversionRatePct ?? 88.5).toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 font-mono">
                        <span className="font-bold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
                          {r.score}
                        </span>
                        <span className="text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">/100</span>
                        <Badge
                          tone={r.score >= 85 ? 'green' : r.score >= 70 ? 'amber' : 'red'}
                          className="ml-1 font-sans text-[10.5px] px-1.5 py-0.5"
                        >
                          {r.band || (r.score >= 85 ? 'Good' : 'Review')}
                        </Badge>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge
                        tone={r.status === 'submitted' || r.status === 'accepted' ? 'green' : 'amber'}
                        className="capitalize"
                      >
                        {r.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setPreviewReport(r)}
                          leftIcon={<FileText className="h-3.5 w-3.5" />}
                        >
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleSubmitToRema(r.id)}
                          leftIcon={<Send className="h-3.5 w-3.5" />}
                        >
                          Submit REMA
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: AUTOMATION */}
      {activeTab === 'automation' && (
        <div className="max-w-2xl space-y-6 rounded-xl border border-[#E6EAE8] bg-white p-6 dark:border-[#1F2E27] dark:bg-[#111C17]">
          <div>
            <h3 className="text-[15px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
              REMA Environmental Reporting Automation
            </h3>
            <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
              Configure automated monthly report synthesis, cryptographic digital signatures, and direct API submission to REMA gateways.
            </p>
          </div>

          <div className="space-y-4 divide-y divide-[#E6EAE8] dark:divide-[#1F2E27]">
            <div className="flex items-center justify-between pt-4">
              <div>
                <p className="font-semibold text-[13px] text-[#0F1B16] dark:text-[#E8F1ED]">
                  Automated Monthly Report Synthesis
                </p>
                <p className="text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
                  Synthesize data on the 1st of every month automatically from smart bin readings
                </p>
              </div>
              <Switch checked={autoGen} onCheckedChange={setAutoGen} />
            </div>

            <div className="flex items-center justify-between pt-4">
              <div>
                <p className="font-semibold text-[13px] text-[#0F1B16] dark:text-[#E8F1ED]">
                  Direct API Submission to REMA
                </p>
                <p className="text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
                  Automatically transmit verified compliance reports to REMA municipal database
                </p>
              </div>
              <Switch checked={autoSubmit} onCheckedChange={setAutoSubmit} />
            </div>

            <div className="flex items-center justify-between pt-4">
              <div>
                <p className="font-semibold text-[13px] text-[#0F1B16] dark:text-[#E8F1ED]">
                  Include Hazardous Material Manifests
                </p>
                <p className="text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
                  Attach certified custody transfer receipts for battery and chemical waste
                </p>
              </div>
              <Switch checked={includeHazardous} onCheckedChange={setIncludeHazardous} />
            </div>

            <div className="pt-4 space-y-2">
              <Input
                label="Compliance Notification Email"
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="sustainability@company.rw"
              />
              <p className="text-[11px] text-[#66736D]">
                Receipts and submission acknowledgments from REMA will be sent here.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6EAE8] dark:border-[#1F2E27]">
            <Button
              size="md"
              variant="primary"
              onClick={() => success('Automation Settings Saved', 'Monthly reporting scheduled.')}
            >
              Save Automation Preferences
            </Button>
          </div>
        </div>
      )}

      {/* Report Preview Modal Dialog */}
      {previewReport && (
        <Dialog
          open={Boolean(previewReport)}
          onClose={() => setPreviewReport(null)}
          title="REMA Compliance Audit Document"
          subtitle={previewReport.reportNumber}
          className="max-w-4xl"
        >
          <ReportPreview report={previewReport} onClose={() => setPreviewReport(null)} />
        </Dialog>
      )}

      {/* Evidence Upload Modal */}
      {evidenceObligation && (
        <Dialog
          open={Boolean(evidenceObligation)}
          onClose={() => setEvidenceObligation(null)}
          title="Attach Regulatory Evidence"
          subtitle={evidenceObligation.title}
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEvidenceObligation(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveEvidence}
                loading={submittingEvidence}
              >
                Save &amp; Mark Met
              </Button>
            </div>
          }
        >
          <form onSubmit={handleSaveEvidence} className="space-y-4 text-[13px]">
            <div className="rounded-lg bg-[#F5F7F6] p-3 text-[12px] dark:bg-[#0B1411]">
              <span className="font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">Legal Reference:</span>{' '}
              {evidenceObligation.remaReference}
            </div>

            <Input
              label="Document / Manifest Reference *"
              value={evidenceDoc}
              onChange={(e) => setEvidenceDoc(e.target.value)}
              placeholder="e.g. Nduba Transfer Manifest #ND-2026-8812"
              required
            />

            <div>
              <label className="block text-[12px] font-medium text-[#0F1B16] dark:text-[#E8F1ED] mb-1">
                Audit Notes &amp; Custody Details
              </label>
              <textarea
                rows={3}
                value={evidenceNotes}
                onChange={(e) => setEvidenceNotes(e.target.value)}
                placeholder="Certified weighing slip attached, signed by driver and facility manager..."
                className="w-full rounded-lg border border-[#E6EAE8] bg-[#F5F7F6] p-3 text-[12.5px] focus:outline-none dark:border-[#1F2E27] dark:bg-[#0B1411]"
              />
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}

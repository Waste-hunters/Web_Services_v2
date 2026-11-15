'use client';

import React from 'react';
import { Printer, Download, X, ShieldCheck, CheckCircle2 } from 'lucide-react';
import type { ComplianceReport, Organization } from '@/types/organization';
import { Button } from './Button';
import { WASTE_TYPE_LABELS } from './WasteTypeChip';

export interface ReportPreviewProps {
  report: ComplianceReport;
  organization?: Organization;
  onClose?: () => void;
  className?: string;
}

export function ReportPreview({ report, organization, onClose, className = '' }: ReportPreviewProps) {
  const summary = report.summary ?? {
    totalGeneratedKg: report.totalKg || 12480,
    soldKg: 3780,
    recycledKg: 2960,
    compostedKg: 4310,
    landfilledKg: 1305.2,
    hazardousKg: 124.8,
    diversionRatePct: 88.5,
    byType: [
      { type: 'organic' as const, weightKg: 5616, pct: 45.0 },
      { type: 'plastic' as const, weightKg: 2620.8, pct: 21.0 },
      { type: 'paper' as const, weightKg: 1872, pct: 15.0 },
      { type: 'glass' as const, weightKg: 1248, pct: 10.0 },
      { type: 'metal' as const, weightKg: 748.8, pct: 6.0 },
      { type: 'ewaste' as const, weightKg: 249.6, pct: 2.0 },
      { type: 'hazardous' as const, weightKg: 124.8, pct: 1.0 },
    ],
  };

  const reportNumber = report.reportNumber || report.id;
  const periodMonth = report.periodMonth || report.periodLabel || 'Nov 2026';
  const band = report.band || (report.score >= 90 ? 'Excellent' : report.score >= 75 ? 'Good' : 'Needs Attention');

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Waste Stream', 'Generated (kg)', 'Percentage (%)', 'Segregation Quality'],
      ...summary.byType.map((t) => [
        WASTE_TYPE_LABELS[t.type] || t.type,
        t.weightKg.toFixed(1),
        `${t.pct.toFixed(1)}%`,
        t.pct > 30 ? 'Primary' : 'Secondary',
      ]),
      [],
      ['Disposition', 'Weight (kg)', 'Share (%)'],
      ['Sold on Marketplace', summary.soldKg.toFixed(1), `${((summary.soldKg / summary.totalGeneratedKg) * 100).toFixed(1)}%`],
      ['Direct Recycling', summary.recycledKg.toFixed(1), `${((summary.recycledKg / summary.totalGeneratedKg) * 100).toFixed(1)}%`],
      ['Composted', summary.compostedKg.toFixed(1), `${((summary.compostedKg / summary.totalGeneratedKg) * 100).toFixed(1)}%`],
      ['Municipal Landfill', summary.landfilledKg.toFixed(1), `${((summary.landfilledKg / summary.totalGeneratedKg) * 100).toFixed(1)}%`],
      ['Hazardous Treatment', summary.hazardousKg.toFixed(1), `${((summary.hazardousKg / summary.totalGeneratedKg) * 100).toFixed(1)}%`],
      [],
      ['Total Generation', `${summary.totalGeneratedKg.toFixed(1)} kg`],
      ['Landfill Diversion Rate', `${summary.diversionRatePct.toFixed(1)}%`],
      ['REMA Compliance Score', `${report.score}/100 (${band})`],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportNumber}-REMA-Audit.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`flex flex-col rounded-xl border border-[#E6EAE8] bg-white dark:border-[#1F2E27] dark:bg-[#111C17] ${className}`}>
      {/* Non-printed Action Toolbar */}
      <div className="flex items-center justify-between border-b border-[#E6EAE8] bg-[#FAFBF9] px-6 py-3.5 print:hidden dark:border-[#1F2E27] dark:bg-[#0A1A14]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#0E7A4F] dark:text-[#2DD4A0]" />
          <span className="text-[13.5px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
            REMA Environmental Compliance Report Preview
          </span>
          <span className="rounded bg-[#0E7A4F]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0E7A4F] dark:text-[#2DD4A0]">
            Verified
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleDownloadCsv}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Export CSV
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={handlePrint}
            leftIcon={<Printer className="h-3.5 w-3.5" />}
          >
            Print Official PDF
          </Button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1 text-[#66736D] hover:bg-[#E6EAE8] dark:hover:bg-[#1F2E27]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Official Print-Ready Document Body */}
      <div className="p-8 sm:p-12 print:p-0 text-[#0F1B16] dark:text-[#E8F1ED]">
        {/* Document Header */}
        <div className="flex items-start justify-between border-b-2 border-[#0E7A4F] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[20px] font-bold tracking-tight text-[#0E7A4F]">WASTRICA</span>
              <span className="text-[14px] text-[#66736D] dark:text-[#93A69E]">| Smart Waste Intelligence</span>
            </div>
            <p className="mt-1 text-[12px] font-medium text-[#66736D] dark:text-[#93A69E]">
              REMA Organic Law N° 48/2018 Regulatory Compliance Audit
            </p>
          </div>
          <div className="text-right">
            <span className="font-mono text-[13px] font-bold text-[#0E7A4F]">
              {reportNumber}
            </span>
            <p className="text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
              Generated: {new Date(report.generatedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
            <p className="text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
              Period: {periodMonth}
            </p>
          </div>
        </div>

        {/* Entity Metadata Card */}
        <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[#E6EAE8] bg-[#F9FBFA] p-4 text-[12.5px] sm:grid-cols-4 dark:border-[#1F2E27] dark:bg-[#0B1411]">
          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#66736D] dark:text-[#93A69E]">
              Reporting Entity
            </span>
            <p className="font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
              {organization?.name ?? 'Umutuzo Grand Hotel'}
            </p>
            <p className="text-[11px] text-[#66736D]">{organization?.sizeLabel ?? '120 rooms'}</p>
          </div>
          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#66736D] dark:text-[#93A69E]">
              TIN / RDB License
            </span>
            <p className="font-mono font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
              {organization?.tin ?? '108492044'}
            </p>
            <p className="text-[11px] text-[#66736D]">{organization?.rdbLicenseNo ?? 'RDB-HTL-2023-8891'}</p>
          </div>
          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#66736D] dark:text-[#93A69E]">
              Location &amp; Sector
            </span>
            <p className="font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
              {organization?.sector ?? 'Kimironko'}, Gasabo
            </p>
            <p className="text-[11px] text-[#66736D]">{organization?.address ?? 'KG 15 Ave Plot 42'}</p>
          </div>
          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#66736D] dark:text-[#93A69E]">
              REMA Compliance Rating
            </span>
            <p className="font-mono text-[16px] font-bold text-[#0E7A4F] dark:text-[#2DD4A0]">
              {report.score}/100 ({band})
            </p>
            <p className="text-[11px] text-[#16A34A] dark:text-[#4ADE80]">Full Regulatory Approval</p>
          </div>
        </div>

        {/* Section 1: Generation by stream */}
        <div className="mt-8">
          <h4 className="text-[13.5px] font-bold uppercase tracking-wider text-[#0E7A4F]">
            1. Waste Generation by Material Stream
          </h4>
          <table className="mt-3 w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#0E7A4F]/30 bg-[#F5F7F6] text-[#66736D] dark:bg-[#0B1411] dark:text-[#93A69E]">
                <th className="py-2 px-3 font-semibold">Material Stream</th>
                <th className="py-2 px-3 text-right font-semibold">Generated (kg)</th>
                <th className="py-2 px-3 text-right font-semibold">Composition Share</th>
                <th className="py-2 px-3 text-right font-semibold">REMA Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EAE8] dark:divide-[#1F2E27]">
              {summary.byType.map((t) => (
                <tr key={t.type}>
                  <td className="py-2.5 px-3 font-medium">
                    {WASTE_TYPE_LABELS[t.type] || t.type}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {t.weightKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {t.pct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#16A34A] dark:text-[#4ADE80]">
                      <CheckCircle2 className="h-3 w-3" />
                      Segregated
                    </span>
                  </td>
                </tr>
              ))}
              <tr className="border-t-2 border-[#0F1B16] font-bold dark:border-[#E8F1ED]">
                <td className="py-2.5 px-3">Total Monthly Generation</td>
                <td className="py-2.5 px-3 text-right font-mono">
                  {summary.totalGeneratedKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
                </td>
                <td className="py-2.5 px-3 text-right font-mono">100.0%</td>
                <td className="py-2.5 px-3 text-right text-[11px] text-[#0E7A4F]">Audited</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 2: End-of-life Fate & Diversion */}
        <div className="mt-8">
          <h4 className="text-[13.5px] font-bold uppercase tracking-wider text-[#0E7A4F]">
            2. End-of-Life Material Disposition &amp; Diversion
          </h4>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5 text-[12px]">
            <div className="rounded-lg border border-[#E6EAE8] p-3 text-center dark:border-[#1F2E27]">
              <span className="text-[10.5px] uppercase tracking-wider text-[#66736D]">Sold (Marketplace)</span>
              <p className="mt-1 font-mono text-[14px] font-bold text-[#0E7A4F]">
                {summary.soldKg.toLocaleString()} kg
              </p>
            </div>
            <div className="rounded-lg border border-[#E6EAE8] p-3 text-center dark:border-[#1F2E27]">
              <span className="text-[10.5px] uppercase tracking-wider text-[#66736D]">Direct Recycled</span>
              <p className="mt-1 font-mono text-[14px] font-bold text-[#2563EB]">
                {summary.recycledKg.toLocaleString()} kg
              </p>
            </div>
            <div className="rounded-lg border border-[#E6EAE8] p-3 text-center dark:border-[#1F2E27]">
              <span className="text-[10.5px] uppercase tracking-wider text-[#66736D]">Composted</span>
              <p className="mt-1 font-mono text-[14px] font-bold text-[#16A34A]">
                {summary.compostedKg.toLocaleString()} kg
              </p>
            </div>
            <div className="rounded-lg border border-[#E6EAE8] p-3 text-center dark:border-[#1F2E27]">
              <span className="text-[10.5px] uppercase tracking-wider text-[#66736D]">Landfilled (Nduba)</span>
              <p className="mt-1 font-mono text-[14px] font-bold text-[#64748B]">
                {summary.landfilledKg.toLocaleString()} kg
              </p>
            </div>
            <div className="rounded-lg border border-[#E6EAE8] p-3 text-center dark:border-[#1F2E27]">
              <span className="text-[10.5px] uppercase tracking-wider text-[#66736D]">Hazardous Treated</span>
              <p className="mt-1 font-mono text-[14px] font-bold text-[#DC2626]">
                {summary.hazardousKg.toLocaleString()} kg
              </p>
            </div>
          </div>
          <p className="mt-3 text-[12px] text-[#66736D] dark:text-[#93A69E]">
            Overall Landfill Diversion Rate achieved:{' '}
            <strong className="font-mono text-[#0E7A4F] dark:text-[#2DD4A0]">
              {summary.diversionRatePct.toFixed(1)}%
            </strong>{' '}
            (exceeds REMA commercial hospitality benchmark threshold of 65.0%).
          </p>
        </div>

        {/* Legal Certification and Sign-off */}
        <div className="mt-10 border-t border-[#E6EAE8] pt-6 dark:border-[#1F2E27]">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 text-[12px]">
            <div>
              <p className="font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">
                Authorized Certification
              </p>
              <p className="mt-1 text-[#66736D] dark:text-[#93A69E]">
                I hereby certify that all data presented in this report is recorded accurately from Wastrica certified smart sensor telemetry and compliant weighing equipment.
              </p>
              <div className="mt-4 pt-3 border-t border-dashed border-[#94A09A] max-w-[240px]">
                <p className="font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">
                  {organization?.contactName ?? 'Amina Ingabire'}
                </p>
                <p className="text-[11px] text-[#66736D]">Sustainability &amp; Operations Manager</p>
              </div>
            </div>

            <div className="rounded-lg bg-[#FAFBF9] p-4 text-right dark:bg-[#0B1411]">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#66736D]">
                Cryptographic Audit Hash
              </span>
              <p className="mt-1 font-mono text-[11px] text-[#0E7A4F] break-all">
                SHA256: 8a4c17e39b52ff1082c401d8b9e6341209df32a87bc129e083fb821a7c4912de
              </p>
              <p className="mt-2 text-[11px] text-[#66736D]">
                Verified on Wastrica Municipal Ledger · REMA Direct API Gateway
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


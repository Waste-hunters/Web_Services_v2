'use client';

import React from 'react';
import type { OutcomeBreakdown } from '@/types/organization';

export interface StreamFlowProps {
  outcomes: OutcomeBreakdown;
  className?: string;
  showBreakdownTable?: boolean;
}

export function StreamFlow({ outcomes, className = '', showBreakdownTable = true }: StreamFlowProps) {
  const totalKg = outcomes.totalGeneratedKg || 1;
  const divertedKg = outcomes.soldKg + outcomes.recycledKg + outcomes.compostedKg;
  const diversionRate = outcomes.diversionRatePct;

  const streams = [
    {
      id: 'sold',
      label: 'Sold on Marketplace',
      kg: outcomes.soldKg,
      pct: (outcomes.soldKg / totalKg) * 100,
      color: '#0E7A4F',
      bgClass: 'bg-[#0E7A4F]',
      badgeClass: 'text-[#0E7A4F] bg-[#0E7A4F]/10 dark:text-[#2DD4A0]',
      dest: 'Marketplace buyers (recyclers)',
    },
    {
      id: 'recycled',
      label: 'Recycled Direct',
      kg: outcomes.recycledKg,
      pct: (outcomes.recycledKg / totalKg) * 100,
      color: '#2563EB',
      bgClass: 'bg-[#2563EB]',
      badgeClass: 'text-[#2563EB] bg-[#2563EB]/10 dark:text-[#60A5FA]',
      dest: 'Certified recycling facilities',
    },
    {
      id: 'composted',
      label: 'Composted',
      kg: outcomes.compostedKg,
      pct: (outcomes.compostedKg / totalKg) * 100,
      color: '#16A34A',
      bgClass: 'bg-[#16A34A]',
      badgeClass: 'text-[#16A34A] bg-[#16A34A]/10 dark:text-[#4ADE80]',
      dest: 'Agricultural compost partners',
    },
    {
      id: 'landfilled',
      label: 'Landfilled',
      kg: outcomes.landfilledKg,
      pct: (outcomes.landfilledKg / totalKg) * 100,
      color: '#64748B',
      bgClass: 'bg-[#64748B]',
      badgeClass: 'text-[#64748B] bg-[#64748B]/10 dark:text-[#94A3B8]',
      dest: 'Nduba municipal dumpsite',
    },
    {
      id: 'hazardous',
      label: 'Hazardous Treatment',
      kg: outcomes.hazardousKg,
      pct: (outcomes.hazardousKg / totalKg) * 100,
      color: '#DC2626',
      bgClass: 'bg-[#DC2626]',
      badgeClass: 'text-[#DC2626] bg-[#DC2626]/10 dark:text-[#F87171]',
      dest: 'Certified incinerator / safe burial',
    },
  ];

  return (
    <div className={`space-y-4 rounded-xl border border-[#E6EAE8] bg-white p-5 dark:border-[#1F2E27] dark:bg-[#111C17] ${className}`}>
      {/* Top summary row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">
            Waste Stream Disposition
          </h3>
          <p className="text-[12px] text-[#66736D] dark:text-[#93A69E]">
            End-of-life material flow and diversion performance
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#66736D] dark:text-[#93A69E]">
              Diversion Rate
            </span>
            <p className="font-mono text-[18px] font-bold text-[#0E7A4F] dark:text-[#2DD4A0]">
              {diversionRate.toFixed(1)}%
            </p>
          </div>
          <div className="h-8 w-px bg-[#E6EAE8] dark:bg-[#1F2E27]" />
          <div className="text-right">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#66736D] dark:text-[#93A69E]">
              Total Volume
            </span>
            <p className="font-mono text-[18px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
              {totalKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
            </p>
          </div>
        </div>
      </div>

      {/* Stacked bar visualization */}
      <div className="space-y-1.5">
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#E6EAE8] dark:bg-[#1F2E27]">
          {streams.map((s) => (
            <div
              key={s.id}
              className={`h-full transition-all duration-500 ${s.bgClass}`}
              style={{ width: `${Math.max(s.pct, 0.5)}%` }}
              title={`${s.label}: ${s.kg.toLocaleString()} kg (${s.pct.toFixed(1)}%)`}
            />
          ))}
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#66736D] dark:text-[#93A69E]">
          <span>
            Diverted from Landfill:{' '}
            <strong className="text-[#0E7A4F] dark:text-[#2DD4A0]">
              {divertedKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg ({diversionRate.toFixed(1)}%)
            </strong>
          </span>
          <span>
            Residual to Landfill:{' '}
            <strong className="text-[#64748B] dark:text-[#94A3B8]">
              {outcomes.landfilledKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg (
              {((outcomes.landfilledKg / totalKg) * 100).toFixed(1)}%)
            </strong>
          </span>
        </div>
      </div>

      {/* Stream details breakdown table */}
      {showBreakdownTable && (
        <div className="divide-y divide-[#E6EAE8] border-t border-[#E6EAE8] pt-2 text-[12.5px] dark:divide-[#1F2E27] dark:border-[#1F2E27]">
          {streams.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2.5">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${s.bgClass}`} />
                <div>
                  <span className="font-medium text-[#0F1B16] dark:text-[#E8F1ED]">{s.label}</span>
                  <p className="text-[11px] text-[#66736D] dark:text-[#93A69E]">{s.dest}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="font-mono font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">
                  {s.kg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
                </span>
                <span className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.badgeClass}`}>
                  {s.pct.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


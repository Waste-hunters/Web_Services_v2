'use client';

import React from 'react';
import {
  FileText,
  Calendar,
  ShieldCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Upload,
  ExternalLink,
} from 'lucide-react';
import type { Obligation, ObligationStatus } from '@/types/organization';
import { Button } from './Button';

export interface ObligationListProps {
  obligations: Obligation[];
  onUploadEvidence?: (obligation: Obligation) => void;
  onViewDetails?: (obligation: Obligation) => void;
  className?: string;
}

export const OBLIGATION_STATUS_CONFIG: Record<
  ObligationStatus,
  { label: string; tone: 'green' | 'amber' | 'orange' | 'red'; icon: React.ComponentType<{ className?: string }> }
> = {
  met: { label: 'Met', tone: 'green', icon: CheckCircle2 },
  due_soon: { label: 'Due Soon', tone: 'amber', icon: Clock },
  at_risk: { label: 'At Risk', tone: 'orange', icon: AlertTriangle },
  overdue: { label: 'Overdue', tone: 'red', icon: AlertTriangle },
};

export function ObligationList({
  obligations,
  onUploadEvidence,
  onViewDetails,
  className = '',
}: ObligationListProps) {
  const toneClasses = {
    green: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/25 dark:text-[#4ADE80]',
    amber: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/25 dark:text-[#FBBF24]',
    orange: 'bg-[#EA580C]/10 text-[#EA580C] border-[#EA580C]/25 dark:text-[#FB923C]',
    red: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/25 dark:text-[#F87171]',
  };

  return (
    <div className={`overflow-hidden rounded-xl border border-[#E6EAE8] bg-white dark:border-[#1F2E27] dark:bg-[#111C17] ${className}`}>
      <div className="divide-y divide-[#E6EAE8] dark:divide-[#1F2E27]">
        {obligations.map((ob) => {
          const cfg = OBLIGATION_STATUS_CONFIG[ob.status];
          const StatusIcon = cfg.icon;

          return (
            <div
              key={ob.id}
              className="flex flex-col gap-3 p-4 transition-colors hover:bg-[#FAFBF9] sm:flex-row sm:items-center sm:justify-between dark:hover:bg-[#0A1A14]"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-[14px] font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                    {ob.title}
                  </h4>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      toneClasses[cfg.tone]
                    }`}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                  <span className="rounded bg-[#F5F7F6] px-2 py-0.5 text-[11px] font-medium text-[#66736D] dark:bg-[#0B1411] dark:text-[#93A69E] capitalize">
                    {ob.frequency}
                  </span>
                </div>

                <p className="text-[12.5px] text-[#66736D] dark:text-[#93A69E]">
                  {ob.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
                  <span className="inline-flex items-center gap-1 font-mono">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0E7A4F] dark:text-[#2DD4A0]" />
                    {ob.remaReference}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Due {new Date(ob.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  {ob.evidenceSummary && (
                    <>
                      <span>·</span>
                      <span className="text-[#0E7A4F] dark:text-[#2DD4A0]">
                        {ob.evidenceSummary}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex shrink-0 items-center gap-2 pt-2 sm:pt-0">
                {onUploadEvidence && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onUploadEvidence(ob)}
                    leftIcon={<Upload className="h-3.5 w-3.5" />}
                  >
                    Evidence
                  </Button>
                )}
                {onViewDetails && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onViewDetails(ob)}
                    rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                  >
                    Details
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


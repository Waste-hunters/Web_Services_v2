'use client';

import React from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  ArrowUpRight,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { PerformanceInsight } from '@/types/organization';

export interface InsightCardProps {
  insight: PerformanceInsight;
  onActionClick?: () => void;
  className?: string;
}

export function InsightCard({ insight, onActionClick, className = '' }: InsightCardProps) {
  const typeConfig = {
    opportunity: {
      icon: TrendingUp,
      categoryLabel: 'Opportunity',
    },
    risk: {
      icon: ShieldAlert,
      categoryLabel: 'Attention Needed',
    },
    achievement: {
      icon: CheckCircle2,
      categoryLabel: 'Milestone Met',
    },
    tip: {
      icon: Sparkles,
      categoryLabel: 'Optimization Tip',
    },
  }[insight.type] ?? {
    icon: Lightbulb,
    categoryLabel: 'Advisory',
  };

  const Icon = typeConfig.icon;
  const isHighSeverity = insight.severity === 'high';

  return (
    <div
      className={`group flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] transition-all duration-200 hover:border-[#01402E]/30 hover:shadow-[0_4px_16px_rgba(16,42,34,0.06)] dark:border-[#1E3A2F] dark:bg-[#0D211A] ${className}`}
    >
      <div>
        {/* Top Header: Clean, unified subtle icon + category */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6F0EC] text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
              <Icon className="h-3.5 w-3.5" />
            </div>
            <span className="text-[12px] font-medium text-[#5F6F68] dark:text-[#9CB2A8]">
              {typeConfig.categoryLabel}
            </span>
          </div>

          {isHighSeverity && (
            <span className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-2 py-0.5 text-[10.5px] font-semibold text-[#DC2626] dark:border-[#DC2626]/40 dark:bg-[#DC2626]/20 dark:text-[#F87171]">
              Priority
            </span>
          )}
        </div>

        {/* Title */}
        <h4 className="mt-3 font-[family-name:var(--font-outfit)] text-[14.5px] font-bold leading-snug text-[#102A22] dark:text-[#E8F1ED]">
          {insight.title}
        </h4>

        {/* Description */}
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5F6F68] dark:text-[#9CB2A8]">
          {insight.description}
        </p>

        {/* Impact metric */}
        {insight.estimatedMonthlyImpact && (
          <div className="mt-3.5 flex items-center justify-between rounded-lg bg-[#FAFBF9] px-3 py-2 text-[12px] dark:bg-[#081510] border border-[#EFF3F1] dark:border-[#173127]">
            <span className="text-[#7D9188] dark:text-[#9CB2A8]">Estimated Impact</span>
            <span className="font-mono font-bold text-[#01402E] dark:text-[#6EE7B7]">
              {insight.estimatedMonthlyImpact}
            </span>
          </div>
        )}
      </div>

      {/* Action link */}
      {insight.actionUrl && (
        <div className="mt-4 border-t border-[#EFF3F1] pt-3 dark:border-[#173127]">
          {insight.actionUrl.startsWith('/') ? (
            <Link
              href={insight.actionUrl}
              onClick={onActionClick}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#01402E] transition-colors hover:underline dark:text-[#6EE7B7]"
            >
              <span>{insight.actionLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onActionClick}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#01402E] transition-colors hover:underline dark:text-[#6EE7B7]"
            >
              <span>{insight.actionLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

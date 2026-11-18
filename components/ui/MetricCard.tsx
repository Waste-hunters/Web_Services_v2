'use client';

import React from 'react';
import { MoreVertical, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Sparkline } from '@/components/charts/Sparkline';

export interface MetricCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  iconTone?: 'green' | 'blue' | 'purple' | 'orange' | 'red';
  targetLabel?: string;
  diffBadge?: React.ReactNode;
  thresholdBadge?: React.ReactNode;
  sparklineData?: number[];
  onClick?: () => void;
  className?: string;
}

const TONE_STYLES = {
  green: 'bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#0E7A4F]/20 dark:text-[#2DD4A0]',
  blue: 'bg-[#E8EFFE] text-[#2F5FE0] dark:bg-[#2F5FE0]/20 dark:text-[#60A5FA]',
  purple: 'bg-[#F1EAFE] text-[#7C3AED] dark:bg-[#7C3AED]/20 dark:text-[#C084FC]',
  orange: 'bg-[#FDF0E1] text-[#E07B0B] dark:bg-[#E07B0B]/20 dark:text-[#FBBF24]',
  red: 'bg-[#FDECEC] text-[#DC2626] dark:bg-[#DC2626]/20 dark:text-[#F87171]',
};

export function MetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  iconTone = 'green',
  targetLabel,
  diffBadge,
  thresholdBadge,
  sparklineData,
  onClick,
  className,
}: MetricCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative flex flex-col justify-between rounded-xl border border-[#E6EAE8] bg-white p-4 shadow-[0_1px_2px_rgba(15,27,22,0.05)] transition-all hover:border-[#0E7A4F]/40 hover:-translate-y-0.5 dark:border-[#1F2E27] dark:bg-[#111C17]',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div>
        {/* Header line: Icon tile + label + options */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', TONE_STYLES[iconTone])}>
              <Icon className="h-4 w-4" />
            </div>
            <span className="text-[13px] font-medium text-[#66736D] dark:text-[#93A69E]">
              {label}
            </span>
          </div>
          <button
            type="button"
            className="rounded p-1 text-[#94A09A] opacity-0 transition-opacity hover:bg-[#F5F7F6] group-hover:opacity-100 dark:hover:bg-[#1F2E27]"
            title="Options"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Big KPI value */}
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <p className="font-[family-name:var(--font-outfit)] text-[26px] font-bold leading-none text-[#0F1B16] dark:text-[#E8F1ED] tabular-nums">
            {value}
          </p>
          {sparklineData && sparklineData.length > 0 && (
            <div className="w-16">
              <Sparkline
                data={sparklineData}
                color={iconTone === 'red' ? '#DC2626' : '#0E7A4F'}
                height={22}
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer line: badges and sublabel */}
      <div className="mt-3 pt-2.5 border-t border-[#EFF3F1] dark:border-[#1A2E24] text-[11.5px]">
        <div className="flex flex-wrap items-center gap-1.5 mb-1">
          {diffBadge}
          {thresholdBadge}
        </div>
        {(targetLabel || sublabel) && (
          <p className="text-[11px] text-[#66736D] dark:text-[#93A69E] truncate">
            {targetLabel || sublabel}
          </p>
        )}
      </div>
    </div>
  );
}


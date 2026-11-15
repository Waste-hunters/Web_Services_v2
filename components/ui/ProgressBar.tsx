'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function ProgressBar({
  value,
  max = 100,
  tone,
  showLabel = false,
  className,
}: {
  value: number;
  max?: number;
  tone?: 'auto' | 'green' | 'amber' | 'red' | 'blue';
  showLabel?: boolean;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / (max || 1)) * 100)));
  const resolvedTone =
    tone && tone !== 'auto'
      ? tone
      : pct >= 90
        ? 'red'
        : pct >= 70
          ? 'amber'
          : 'green';

  const barClass =
    resolvedTone === 'red'
      ? 'bg-[#DC2626]'
      : resolvedTone === 'amber'
        ? 'bg-[#D97706]'
        : resolvedTone === 'blue'
          ? 'bg-[#0284C7]'
          : 'bg-[#01402E] dark:bg-[#10B981]';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-[#E9EFEA] dark:bg-[#142F25]"
      >
        <div
          className={cn('h-full rounded-full transition-all duration-300', barClass)}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="tabular-nums text-[12px] font-medium text-[#5A6F66] dark:text-[#9CB2A8] w-9 text-right">
          {pct}%
        </span>
      )}
    </div>
  );
}


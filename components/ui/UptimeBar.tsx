'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import type { ServiceStatus } from '@/types/developer';

export interface UptimeBarProps {
  days?: ServiceStatus[];
  history?: ServiceStatus[];
  uptimePct?: number;
  className?: string;
}

export function UptimeBar({ days, history, uptimePct, className }: UptimeBarProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const safeDays = days || history || [];
  const safeUptime =
    uptimePct !== undefined
      ? uptimePct
      : safeDays.length > 0
      ? (safeDays.filter((s) => s === 'operational').length / safeDays.length) * 100
      : 99.94;

  const getCellColor = (status: ServiceStatus) => {
    switch (status) {
      case 'operational':
        return 'bg-[#01402E]/80 dark:bg-[#10B981]/75';
      case 'degraded':
      case 'maintenance':
        return 'bg-[#94A39D]/55 dark:bg-[#4A5E56]';
      case 'outage':
        return 'bg-[#64746E] dark:bg-[#33413B]';
      default:
        return 'bg-[#01402E]/80';
    }
  };

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex h-5 items-center gap-[2px] overflow-hidden rounded">
        {safeDays.map((status, idx) => {
          const isHovered = hoverIdx === idx;
          return (
            <div
              key={idx}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className={cn(
                'h-full flex-1 rounded-[1px] transition-all duration-150 cursor-pointer',
                getCellColor(status),
                isHovered && 'scale-y-125 bg-[#01402E] dark:bg-[#10B981] opacity-100'
              )}
              title={`Day ${safeDays.length - idx} ago: ${status}`}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] text-[#7D9188] dark:text-[#9CB2A8]">
        <span>90 days ago</span>
        {hoverIdx !== null ? (
          <span className="font-mono font-semibold text-[#01402E] dark:text-[#6EE7B7] capitalize">
            {safeDays.length - hoverIdx === 1
              ? 'Today'
              : `${safeDays.length - hoverIdx}d ago`}{' '}
            · {safeDays[hoverIdx]}
          </span>
        ) : (
          <span className="font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
            {safeUptime.toFixed(2)}% uptime
          </span>
        )}
        <span>Today</span>
      </div>
    </div>
  );
}


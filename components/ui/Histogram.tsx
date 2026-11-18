'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { ConfidenceBin } from '@/lib/selectors/developer';
import type { WasteType } from '@/types/admin';

export interface HistogramProps {
  bins: ConfidenceBin[];
  escalatedPct: number;
  confidentPct: number;
  medianByWasteType: { type: WasteType; label: string; median: number }[];
  className?: string;
}

export function Histogram({
  bins,
  escalatedPct,
  confidentPct,
  medianByWasteType,
  className,
}: HistogramProps) {
  const maxCount = Math.max(...bins.map((b) => b.count), 1);

  return (
    <div className={cn('space-y-4', className)}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 cols: The visual histogram bars */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <div className="relative h-44 flex items-end gap-1 pt-6 pb-2 border-b border-[#E6EAE8] dark:border-[#1F2E27]">
            {/* Escalation 0.80 Threshold Line (at 80% mark = after bin 15) */}
            <div
              className="absolute top-0 bottom-0 z-10 border-r-2 border-dashed border-[#E07B0B]"
              style={{ left: '80%' }}
            >
              <span className="absolute -top-1 -right-2 transform translate-x-full rounded bg-[#FDF0E1] px-1.5 py-0.5 text-[10px] font-bold text-[#E07B0B] dark:bg-[#E07B0B]/20 whitespace-nowrap">
                0.80 Escalation SLA
              </span>
            </div>

            {bins.map((b, i) => {
              const heightPct = (b.count / maxCount) * 100;
              const isEscalated = b.isEscalated;
              return (
                <div
                  key={i}
                  className="group relative flex-1 flex flex-col justify-end h-full"
                  title={`${b.binRange}: ${b.count.toLocaleString()} classifications (${b.pct}%)`}
                >
                  <div
                    className={cn(
                      'w-full rounded-t transition-all group-hover:brightness-90',
                      isEscalated ? 'bg-[#FBBF24]/70 dark:bg-[#D97706]/70' : 'bg-[#10B981] dark:bg-[#10B981]'
                    )}
                    style={{ height: `${Math.max(heightPct, 4)}%` }}
                  />
                </div>
              );
            })}
          </div>

          {/* Histogram X Axis Labels */}
          <div className="flex justify-between text-[11px] font-mono text-[#7D9188] pt-1.5">
            <span>0.00</span>
            <span>0.20</span>
            <span>0.40</span>
            <span>0.60</span>
            <span className="font-bold text-[#E07B0B]">0.80</span>
            <span>1.00</span>
          </div>

          {/* Summary Badges below chart */}
          <div className="flex items-center justify-between text-[12px] pt-3">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#E07B0B]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E07B0B]" />
              Escalated to Cloud: <strong>{escalatedPct}%</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0E7A4F] dark:text-[#2DD4A0]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0E7A4F] dark:bg-[#2DD4A0]" />
              Confident Edge: <strong>{confidentPct}%</strong>
            </span>
          </div>
        </div>

        {/* Right 4 cols: Median Confidence per Category */}
        <div className="lg:col-span-4 rounded-xl border border-[#EFF3F1] bg-[#F8FAF9] p-3 dark:border-[#1E3A2F] dark:bg-[#0D1C16]">
          <h4 className="text-[12px] font-bold text-[#0F1B16] dark:text-[#E8F1ED] mb-2">
            Median Confidence
          </h4>
          <div className="space-y-1.5 text-[11.5px]">
            {medianByWasteType.map((item) => (
              <div key={item.type} className="flex items-center justify-between">
                <span className="text-[#66736D] dark:text-[#93A69E] truncate max-w-[110px]">
                  {item.label}
                </span>
                <span className="font-mono font-bold text-[#0F1B16] dark:text-[#E8F1ED]">
                  {(item.median * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


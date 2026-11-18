'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { LatencyPoint } from '@/lib/selectors/developer';

export interface LatencyChartProps {
  points?: LatencyPoint[];
  points24h?: LatencyPoint[];
  avgMs?: number;
  p50Ms: number;
  p95Ms: number;
  thresholdMs?: number;
  className?: string;
}

export function LatencyChart({
  points,
  points24h,
  avgMs,
  p50Ms,
  p95Ms,
  thresholdMs = 500,
  className,
}: LatencyChartProps) {
  const safePoints = points || points24h || [];
  const maxVal = Math.max(...safePoints.map((p) => p.p95Ms), thresholdMs) * 1.15;

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between text-[12px]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0E7A4F] dark:text-[#2DD4A0]">
            <span className="h-2 w-2 rounded-full bg-[#0E7A4F] dark:bg-[#2DD4A0]" />
            p50: <strong>{p50Ms} ms</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#2F5FE0] dark:text-[#60A5FA]">
            <span className="h-2 w-2 rounded-full bg-[#2F5FE0] dark:bg-[#60A5FA]" />
            p95: <strong>{p95Ms} ms</strong>
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#DC2626]">
          <span className="h-1.5 w-3 border-t-2 border-dashed border-[#DC2626]" />
          SLA Limit ({thresholdMs} ms)
        </span>
      </div>

      {/* Visual SVG chart */}
      <div className="relative h-44 w-full pt-4">
        {/* Threshold line */}
        <div
          className="absolute left-0 right-0 border-t-2 border-dashed border-[#DC2626]/70 z-10"
          style={{ top: `${100 - (thresholdMs / maxVal) * 100}%` }}
        >
          <span className="absolute -top-4 right-0 text-[10px] font-mono text-[#DC2626]">
            500 ms SLA
          </span>
        </div>

        {/* Bar telemetry per hour */}
        <div className="flex h-full items-end gap-1.5">
          {safePoints.map((p, i) => {
            const h50 = (p.p50Ms / maxVal) * 100;
            const h95 = (p.p95Ms / maxVal) * 100;
            return (
              <div
                key={i}
                className="group relative flex-1 flex flex-col justify-end h-full"
                title={`${p.timeLabel} - p50: ${p.p50Ms}ms, p95: ${p.p95Ms}ms`}
              >
                <div className="relative w-full rounded bg-[#E6F4EC] dark:bg-[#0E7A4F]/20" style={{ height: `${h95}%` }}>
                  <div
                    className="absolute bottom-0 w-full rounded bg-[#0E7A4F] dark:bg-[#2DD4A0]"
                    style={{ height: `${(h50 / h95) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[#EFF3F1] dark:border-[#1F2E27] text-[11px] text-[#66736D] dark:text-[#93A69E]">
        <span>24-Hour Telemetry</span>
        <span className="font-semibold text-[#0E7A4F] dark:text-[#2DD4A0]">
          ✓ p95 has stayed under 500 ms for 30 consecutive days
        </span>
      </div>
    </div>
  );
}


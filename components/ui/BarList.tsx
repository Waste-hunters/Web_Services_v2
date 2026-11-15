'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface BarListItem {
  id: string;
  label: string;
  sublabel?: string;
  value: number;
  onClick?: () => void;
}

export function BarList({
  items,
  maxValue,
  formatValue = (v) => String(v),
}: {
  items: BarListItem[];
  maxValue?: number;
  formatValue?: (val: number) => string;
}) {
  const max = maxValue ?? Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => {
        const pct = Math.max(4, Math.round((item.value / max) * 100));
        const content = (
          <>
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <div className="flex min-w-0 items-center gap-2">
                <span className="tabular-nums w-4 text-[11px] font-semibold text-[#7D9188]">
                  {idx + 1}
                </span>
                <span className="truncate font-medium text-[#102A22] dark:text-[#E8F1ED]">
                  {item.label}
                </span>
                {item.sublabel && (
                  <span className="hidden truncate text-[11px] text-[#7D9188] sm:inline">
                    · {item.sublabel}
                  </span>
                )}
              </div>
              <span className="tabular-nums shrink-0 font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                {formatValue(item.value)}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF3EF] dark:bg-[#132C22]">
              <div
                className="h-full rounded-full bg-[#01402E] transition-all duration-300 dark:bg-[#10B981]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </>
        );

        if (item.onClick) {
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={cn(
                'block w-full rounded-lg px-2 py-1 text-left transition-colors',
                'hover:bg-[#F5F7F6] dark:hover:bg-[#122B22]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50'
              )}
            >
              {content}
            </button>
          );
        }

        return (
          <div key={item.id} className="px-2 py-1">
            {content}
          </div>
        );
      })}
    </div>
  );
}


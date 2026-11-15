import React from 'react';
import { AlertTriangle, Check, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TimelineItem {
  id: string;
  label: string;
  timestamp?: string;
  detail?: string;
  status: 'done' | 'current' | 'upcoming' | 'delayed';
}

export function Timeline({
  items,
  className,
}: {
  items: TimelineItem[];
  className?: string;
}) {
  return (
    <ol className={cn('space-y-3', className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-3">
            {!isLast && (
              <span
                className={cn(
                  'absolute top-6 bottom-[-14px] left-[11px] w-[1.5px]',
                  item.status === 'done'
                    ? 'bg-[#01402E]/40 dark:bg-[#6EE7B7]/40'
                    : 'bg-[#E5ECE8] dark:bg-[#1E3A2F]'
                )}
                aria-hidden="true"
              />
            )}

            <span
              className={cn(
                'relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border',
                item.status === 'done'
                  ? 'border-[#01402E] bg-[#01402E] text-white dark:border-[#10B981] dark:bg-[#10B981] dark:text-[#081510]'
                  : item.status === 'current'
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB] dark:bg-[#172554] dark:text-[#93C5FD]'
                    : item.status === 'delayed'
                      ? 'border-[#DC2626] bg-[#FEF2F2] text-[#DC2626] dark:bg-[#3A1619] dark:text-[#FCA5A5]'
                      : 'border-[#DCE6E0] bg-white text-[#7D9188] dark:border-[#1E3A2F] dark:bg-[#0D211A]'
              )}
            >
              {item.status === 'done' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : item.status === 'delayed' ? (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Circle
                  className={cn(
                    'h-2.5 w-2.5',
                    item.status === 'current' && 'fill-current'
                  )}
                  aria-hidden="true"
                />
              )}
            </span>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={cn(
                    'text-[13px] font-medium',
                    item.status === 'upcoming'
                      ? 'text-[#7D9188]'
                      : 'text-[#102A22] dark:text-[#E8F1ED]'
                  )}
                >
                  {item.label}
                </p>
                {item.timestamp && (
                  <span className="shrink-0 text-[11.5px] font-medium text-[#7D9188] tabular-nums">
                    {item.timestamp}
                  </span>
                )}
              </div>
              {item.detail && (
                <p className="mt-0.5 text-[12px] text-[#475E54] dark:text-[#A4B8AF]">
                  {item.detail}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}


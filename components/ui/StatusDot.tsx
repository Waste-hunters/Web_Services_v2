'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type DotTone = 'green' | 'amber' | 'red' | 'gray' | 'blue';

const DOT_MAP: Record<DotTone, string> = {
  green: 'bg-[#10B981]',
  amber: 'bg-[#F59E0B]',
  red: 'bg-[#EF4444]',
  gray: 'bg-[#94A3B8]',
  blue: 'bg-[#0284C7]',
};

export function StatusDot({
  tone = 'green',
  label,
  pulse = false,
  className,
}: {
  tone?: DotTone;
  label?: string;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-[12.5px]', className)}>
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-60',
              DOT_MAP[tone]
            )}
          />
        )}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', DOT_MAP[tone])} />
      </span>
      {label && <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{label}</span>}
    </span>
  );
}


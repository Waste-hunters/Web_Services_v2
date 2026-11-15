'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'sm',
  className,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'xs' | 'sm';
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center rounded-lg border border-[#E5ECE8] bg-[#F5F7F6] p-0.5 dark:border-[#1E3A2F] dark:bg-[#081510]',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'rounded-md font-medium transition-all whitespace-nowrap',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50',
              size === 'xs' ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-[12px]',
              active
                ? 'bg-white text-[#102A22] shadow-xs dark:bg-[#122B22] dark:text-[#E8F1ED]'
                : 'text-[#5A6F66] hover:text-[#102A22] dark:text-[#9CB2A8] dark:hover:text-[#E8F1ED]'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}


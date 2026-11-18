'use client';

import React, { useId } from 'react';
import { motion } from 'framer-motion';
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
  ariaLabel?: string;
  size?: 'xs' | 'sm';
  className?: string;
}) {
  const groupId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'relative inline-flex items-center rounded-lg border border-[#E5ECE8] bg-[#F5F7F6] p-0.5 dark:border-[#1E3A2F] dark:bg-[#081510]',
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
              'relative z-10 rounded-md font-medium transition-colors whitespace-nowrap',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50',
              size === 'xs' ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-[12px]',
              active
                ? 'text-[#102A22] font-semibold dark:text-[#E8F1ED]'
                : 'text-[#5A6F66] hover:text-[#102A22] dark:text-[#9CB2A8] dark:hover:text-[#E8F1ED]'
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-pill-${groupId}`}
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-md bg-white shadow-xs dark:bg-[#122B22]"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}


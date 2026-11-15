'use client';

import React, { useRef } from 'react';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Checkbox({
  checked,
  indeterminate = false,
  onCheckedChange,
  ariaLabel,
  disabled = false,
  className,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const toggle = () => {
    if (disabled) return;
    onCheckedChange(!checked);
  };

  return (
    <span
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      tabIndex={disabled ? -1 : 0}
      onClick={(e) => {
        e.stopPropagation();
        toggle();
      }}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          toggle();
        }
      }}
      className={cn(
        'relative inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50 dark:focus-visible:ring-[#10B981]/50',
        checked || indeterminate
          ? 'border-[#01402E] bg-[#01402E] text-white dark:border-[#10B981] dark:bg-transparent dark:text-[#10B981]'
          : 'border-[#CBD5D0] bg-transparent hover:border-[#01402E] dark:border-[#2E5544] dark:bg-transparent dark:hover:border-[#10B981]',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
    >
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={() => {}}
        tabIndex={-1}
        className="sr-only"
      />
      {checked && (
        <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
      )}
      {!checked && indeterminate && (
        <Minus className="h-3 w-3 stroke-[3]" aria-hidden="true" />
      )}
    </span>
  );
}

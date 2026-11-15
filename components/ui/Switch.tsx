'use client';

import React, { useId } from 'react';
import { cn } from '@/lib/utils';

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  size = 'md',
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
}) {
  const id = useId();
  const trackSize = size === 'sm' ? 'h-5 w-9' : 'h-6 w-11';
  const thumbSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const translate = size === 'sm' ? 'translate-x-4' : 'translate-x-5';

  return (
    <div className="flex items-center justify-between gap-3">
      {(label || description) && (
        <div className="min-w-0 flex-1">
          {label && (
            <label
              htmlFor={id}
              className="block cursor-pointer text-[13px] font-medium text-[#102A22] dark:text-[#E8F1ED]"
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-[12px] text-[#5A6F66] dark:text-[#9CB2A8]">{description}</p>
          )}
        </div>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ?? 'Toggle'}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50',
          'disabled:cursor-not-allowed disabled:opacity-50',
          trackSize,
          checked ? 'bg-[#01402E] dark:bg-[#10B981]' : 'bg-[#CBD5D0] dark:bg-[#234236]'
        )}
      >
        <span
          className={cn(
            'inline-block transform rounded-full bg-white shadow-xs transition-transform',
            thumbSize,
            checked ? translate : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  );
}


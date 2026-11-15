'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  color?: string;
}

export function MultiSelectChips<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label?: string;
  options: readonly ChipOption<T>[];
  value: T[];
  onChange: (next: T[]) => void;
  error?: string;
}) {
  const toggle = (opt: T) => {
    if (value.includes(opt)) {
      onChange(value.filter((v) => v !== opt));
    } else {
      onChange([...value, opt]);
    }
  };

  return (
    <div className="space-y-1.5">
      {label && (
        <span className="block text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
          {label}
        </span>
      )}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={label ?? 'Multi-select options'}>
        {options.map((opt) => {
          const selected = value.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(opt.value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7A4F]/50',
                selected
                  ? 'border-[#0E7A4F] bg-[#E8F5EF] text-[#0E7A4F] dark:border-[#10B981] dark:bg-[#10B981]/20 dark:text-[#6EE7B7]'
                  : 'border-[#E5ECE8] bg-white text-[#5A6F66] hover:bg-[#F5F7F6] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#9CB2A8]'
              )}
            >
              {selected && <Check className="h-3 w-3" aria-hidden="true" />}
              {!selected && opt.color && (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: opt.color }}
                  aria-hidden="true"
                />
              )}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
      {error && <p className="text-[11.5px] font-medium text-[#DC2626] dark:text-red-400">{error}</p>}
    </div>
  );
}


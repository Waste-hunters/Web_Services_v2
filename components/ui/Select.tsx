'use client';

import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement> | string) => void;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, options, placeholder, className, id, ariaLabel, 'aria-label': ariaLabelProp, onChange, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const finalAriaLabel = ariaLabelProp ?? ariaLabel;

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (!onChange) return;
      const val = e.target.value;
      // If onChange is called with (e), e.target.value will be string
      // If onChange is called with (v), v should be string
      // Let's check how the user declared onChange:
      // In JS Function.prototype.toString():
      const fnStr = onChange.toString();
      if (fnStr.includes('.target')) {
        (onChange as any)(e);
      } else {
        (onChange as any)(val, e);
      }
    };

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]"
          >
            {label}
            {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-label={finalAriaLabel}
            aria-invalid={Boolean(error)}
            className={cn(
              'h-9 w-full appearance-none rounded-lg border bg-white pl-3 pr-8 text-[13px] text-[#102A22] transition-colors',
              'border-[#E5ECE8] focus:border-[#01402E] focus:outline-none focus:ring-2 focus:ring-[#01402E]/20',
              'disabled:cursor-not-allowed disabled:bg-[#F5F7F6] disabled:text-[#7D9188]',
              'dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED] dark:focus:border-[#10B981]',
              error && 'border-[#DC2626]',
              className
            )}
            onChange={handleChange}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D9188]"
            aria-hidden="true"
          />
        </div>
        {error ? (
          <p className="text-[11.5px] font-medium text-[#DC2626] dark:text-red-400">{error}</p>
        ) : hint ? (
          <p className="text-[11.5px] text-[#7D9188] dark:text-[#748E82]">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = 'Select';


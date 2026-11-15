'use client';

import React, { useId } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightAdornment?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightAdornment, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]"
          >
            {label}
            {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-[#7D9188]" aria-hidden="true">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            className={cn(
              'h-9 w-full rounded-lg border bg-white px-3 text-[13px] text-[#102A22] transition-colors',
              'border-[#E5ECE8] focus:border-[#01402E] focus:outline-none focus:ring-2 focus:ring-[#01402E]/20',
              'disabled:cursor-not-allowed disabled:bg-[#F5F7F6] disabled:text-[#7D9188]',
              'dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED] dark:focus:border-[#10B981] dark:disabled:bg-[#0A1813]',
              Boolean(leftIcon) && 'pl-9',
              Boolean(rightAdornment) && 'pr-9',
              error && 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20',
              className
            )}
            {...props}
          />
          {rightAdornment && (
            <span className="absolute right-2.5 flex items-center">{rightAdornment}</span>
          )}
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
Input.displayName = 'Input';


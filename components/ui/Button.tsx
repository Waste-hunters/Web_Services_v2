'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#01402E] text-white hover:bg-[#012F22] shadow-xs dark:bg-[#10B981] dark:text-[#042419] dark:hover:bg-[#059669]',
  secondary:
    'bg-[#E6F0EC] text-[#01402E] hover:bg-[#D5E6DE] dark:bg-[#10B981]/15 dark:text-[#6EE7B7] dark:hover:bg-[#10B981]/25',
  outline:
    'border border-[#E6ECE9] bg-white text-[#102A22] hover:bg-[#F7F9F8] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED] dark:hover:bg-[#122B22]',
  ghost:
    'text-[#5F6F68] hover:bg-[#F0F5F2] hover:text-[#102A22] dark:text-[#9CB2A8] dark:hover:bg-[#122B22] dark:hover:text-[#E8F1ED]',
  danger:
    'bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-xs dark:bg-[#EF4444] dark:hover:bg-[#DC2626]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[12.5px] rounded-lg gap-1.5',
  md: 'h-9 px-3.5 text-[13px] rounded-lg gap-2',
  lg: 'h-10 px-4 text-[14px] rounded-xl gap-2',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;
    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-150 whitespace-nowrap active:scale-[0.97] hover:-translate-y-[0.5px]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-[#081510]',
          'disabled:pointer-events-none disabled:opacity-50',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : leftIcon}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);
Button.displayName = 'Button';


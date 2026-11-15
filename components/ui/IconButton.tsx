'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'ghost' | 'outline' | 'subtle';
  size?: 'sm' | 'md';
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, variant = 'ghost', size = 'md', className, children, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={props.title ?? label}
        className={cn(
          'inline-flex items-center justify-center rounded-lg transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50',
          'disabled:pointer-events-none disabled:opacity-45',
          size === 'sm' ? 'h-8 w-8' : 'h-9 w-9',
          variant === 'ghost' &&
            'text-[#5A6F66] hover:bg-[#F0F5F2] hover:text-[#102A22] dark:text-[#9CB2A8] dark:hover:bg-[#122B22] dark:hover:text-[#E8F1ED]',
          variant === 'outline' &&
            'border border-[#E5ECE8] bg-white text-[#5A6F66] hover:bg-[#F5F7F6] hover:text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#9CB2A8] dark:hover:bg-[#122B22] dark:hover:text-[#E8F1ED]',
          variant === 'subtle' &&
            'bg-[#F0F5F2] text-[#102A22] hover:bg-[#E1ECE6] dark:bg-[#122B22] dark:text-[#E8F1ED] dark:hover:bg-[#1A3B2F]',
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
IconButton.displayName = 'IconButton';


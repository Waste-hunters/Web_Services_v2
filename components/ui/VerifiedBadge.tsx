'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export function VerifiedBadge({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <span
      title="Verified Seller: RDB Registered & REMA Environmental Standard Verified"
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium tracking-wide bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]',
        size === 'sm' ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-1 text-[11.5px]',
        className
      )}
    >
      <ShieldCheck className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      <span>Verified</span>
    </span>
  );
}


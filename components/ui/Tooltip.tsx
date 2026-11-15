'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export function Tooltip({
  content,
  children,
  side = 'right',
  className,
}: {
  content: string;
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  const posClass =
    side === 'right'
      ? 'left-full top-1/2 ml-2 -translate-y-1/2'
      : side === 'left'
        ? 'right-full top-1/2 mr-2 -translate-y-1/2'
        : side === 'bottom'
          ? 'left-1/2 top-full mt-1.5 -translate-x-1/2'
          : 'bottom-full left-1/2 mb-1.5 -translate-x-1/2';

  return (
    <div
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && content && (
        <span
          role="tooltip"
          className={cn(
            'pointer-events-none absolute z-[80] whitespace-nowrap rounded-md bg-[#102A22] px-2.5 py-1 text-[11.5px] font-medium text-white shadow-md dark:bg-[#E8F1ED] dark:text-[#081510]',
            posClass
          )}
        >
          {content}
        </span>
      )}
    </div>
  );
}


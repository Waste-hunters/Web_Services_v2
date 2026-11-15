'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export function Popover({
  open,
  onClose,
  trigger,
  children,
  align = 'right',
  className,
}: {
  open: boolean;
  onClose: () => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <div ref={containerRef} className="relative inline-flex">
      {trigger}
      {open && (
        <div
          className={cn(
            'absolute top-full z-[70] mt-2 rounded-xl border border-[#E5ECE8] bg-white shadow-lg dark:border-[#1E3A2F] dark:bg-[#0D211A]',
            align === 'right' ? 'right-0' : 'left-0',
            className
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}


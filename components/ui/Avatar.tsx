'use client';

import React from 'react';
import { cn, getInitials } from '@/lib/utils';

export function Avatar({
  name,
  src,
  size = 'md',
  className,
}: {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-[11px]'
      : size === 'lg'
        ? 'h-12 w-12 text-[15px]'
        : 'h-9 w-9 text-[12.5px]';

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        className={cn('rounded-full object-cover ring-1 ring-[#E5ECE8] dark:ring-[#1E3A2F]', sizeClass, className)}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-[#E6F0EC] font-semibold text-[#01402E] ring-1 ring-[#C6DBD1] dark:bg-[#123326] dark:text-[#6EE7B7] dark:ring-[#1E4A39]',
        sizeClass,
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}


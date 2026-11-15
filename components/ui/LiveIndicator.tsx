'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export function LiveIndicator({
  lastUpdatedAt,
  label = 'Live',
  className,
}: {
  lastUpdatedAt: number;
  label?: string;
  className?: string;
}) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const sec = Math.max(0, Math.floor((nowMs - lastUpdatedAt) / 1000));
  const elapsed =
    sec < 5 ? 'just now' : sec < 60 ? `${sec}s ago` : `${Math.floor(sec / 60)}m ago`;

  return (
    <span
      className={cn(
        'inline-flex h-8 items-center gap-2 rounded-lg border border-[#E6ECE9] bg-white px-2.5 text-[12px] font-medium text-[#5F6F68] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#9CB2A8]',
        className
      )}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#01402E] dark:bg-[#10B981]"
        aria-hidden="true"
      />
      <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{label}</span>
      <span className="tabular-nums text-[#7D9188]">· {elapsed}</span>
    </span>
  );
}


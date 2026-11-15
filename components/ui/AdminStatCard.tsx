'use client';

import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AdminStatCardProps {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  sublabel?: string;
  trendValue?: string;
  trendPeriod?: string;
  active?: boolean;
  onClick?: () => void;
  topRight?: React.ReactNode;
  className?: string;
}

export function AdminStatCard({
  label,
  value,
  icon: Icon,
  sublabel,
  trendValue,
  trendPeriod,
  active = false,
  onClick,
  topRight,
  className,
}: AdminStatCardProps) {
  const isInteractive = typeof onClick === 'function';

  return (
    <div
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        isInteractive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        'group relative flex h-full flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 text-left shadow-[0_1px_2px_rgba(16,42,34,0.03)] transition-all dark:border-[#1E3A2F] dark:bg-[#0D211A] outline-none focus:outline-none focus:ring-0 active:outline-none active:ring-0 select-none',
        isInteractive &&
          'cursor-pointer hover:border-[#01402E]/45 hover:shadow-xs dark:hover:border-[#2C5947]',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F0EC] text-[#01402E] transition-colors group-hover:bg-[#01402E] group-hover:text-white dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {topRight}
      </div>

      <div className="mt-3.5">
        <p className="text-[12px] font-medium text-[#5F6F68] dark:text-[#9CB2A8]">{label}</p>
        <p className="tabular-nums font-[family-name:var(--font-outfit)] mt-1 text-[24px] font-bold leading-tight tracking-tight text-[#111827] dark:text-[#E8F1ED]">
          {value}
        </p>

        {(trendValue !== undefined || sublabel) && (
          <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
            {trendValue !== undefined ? (
              <>
                <span className="tabular-nums font-semibold text-[#111827] dark:text-[#E8F1ED]">
                  {trendValue}
                </span>
                <TrendingUp className="h-3.5 w-3.5 text-[#01402E] dark:text-[#6EE7B7]" aria-hidden="true" />
                {trendPeriod && <span>{trendPeriod}</span>}
              </>
            ) : (
              <span>{sublabel}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


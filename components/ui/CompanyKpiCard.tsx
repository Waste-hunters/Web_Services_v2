'use client';

import React from 'react';
import { MoreHorizontal, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CompanyKpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  subtext: string;
  badgeText?: string;
  badgeTone?: 'positive' | 'warning' | 'danger' | 'neutral';
  sparkline?: number[];
  critical?: boolean;
  onClick?: () => void;
  menuItems?: { label: string; onClick: () => void }[];
  className?: string;
}

export function CompanyKpiCard({
  label,
  value,
  icon: Icon,
  subtext,
  badgeText,
  badgeTone = 'positive',
  sparkline,
  critical = false,
  onClick,
  className,
}: CompanyKpiCardProps) {
  const badgeTextClass =
    badgeTone === 'danger'
      ? 'text-[#DC2626] dark:text-[#FCA5A5]'
      : badgeTone === 'warning'
        ? 'text-[#D97706] dark:text-[#FCD34D]'
        : badgeTone === 'neutral'
          ? 'text-[#5F6F68] dark:text-[#9CB2A8]'
          : 'text-[#01402E] dark:text-[#6EE7B7]';

  const sparkColor = critical ? '#DC2626' : '#01402E';

  const svgPoints = React.useMemo(() => {
    if (!sparkline || sparkline.length < 2) return '';
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const span = max - min || 1;
    const w = 58;
    const h = 20;
    return sparkline
      .map((pt, idx) => {
        const x = (idx / (sparkline.length - 1)) * w;
        const y = h - 2 - ((pt - min) / span) * (h - 4);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [sparkline]);

  const Container = onClick ? 'button' : 'div';

  return (
    <Container
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'group relative flex h-full w-full flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 text-left shadow-[0_1px_2px_rgba(16,42,34,0.03)] transition-all dark:border-[#1E3A2F] dark:bg-[#0D211A]',
        onClick &&
          'cursor-pointer hover:border-[#01402E]/45 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50 dark:hover:border-[#2C5947]',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
            critical
              ? 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#3A1619] dark:text-[#FCA5A5]'
              : 'bg-[#E6F0EC] text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]'
          )}
        >
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
        {badgeText ? (
          <span
            className={cn(
              'pt-0.5 text-[11.5px] font-semibold tabular-nums',
              badgeTextClass
            )}
          >
            {badgeText}
          </span>
        ) : (
          <MoreHorizontal className="h-4 w-4 text-[#7D9188]/60" aria-hidden="true" />
        )}
      </div>

      <div className="mt-3">
        <p className="truncate text-[12px] font-medium text-[#5F6F68] dark:text-[#9CB2A8]">
          {label}
        </p>
        <p
          className={cn(
            'mt-1 text-[23px] leading-tight font-bold tracking-tight tabular-nums',
            critical
              ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
              : 'text-[#111827] dark:text-[#E8F1ED]'
          )}
        >
          {value}
        </p>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <p className="truncate text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">{subtext}</p>
        {svgPoints && (
          <svg
            width="58"
            height="20"
            viewBox="0 0 58 20"
            fill="none"
            className="shrink-0 opacity-80"
            aria-hidden="true"
          >
            <polyline
              points={svgPoints}
              stroke={sparkColor}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={critical ? undefined : 'dark:stroke-[#6EE7B7]'}
            />
          </svg>
        )}
      </div>
    </Container>
  );
}


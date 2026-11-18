'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

function AnimatedStatValue({ value }: { value: React.ReactNode }) {
  const str = typeof value === 'string' || typeof value === 'number' ? String(value) : null;
  // Match leading prefix, first numeric group (with commas/decimals), and trailing suffix
  const match = str ? str.match(/^([^0-9]*?)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/) : null;
  const targetNum = match ? parseFloat(match[2].replace(/,/g, '')) : null;
  const decimals = match && match[2].includes('.') ? match[2].split('.')[1].length : 0;
  const hasCommas = match ? match[2].includes(',') || (targetNum !== null && targetNum >= 1000) : false;

  const [displayNum, setDisplayNum] = useState<number>(targetNum ?? 0);

  useEffect(() => {
    if (targetNum === null || Number.isNaN(targetNum)) return;
    let raf = 0;
    const duration = 480;
    const startTime = performance.now();
    const startVal = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(startVal + (targetNum - startVal) * eased);
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [targetNum]);

  if (!match || targetNum === null || str.includes('/')) {
    return <>{value}</>;
  }

  const formatted = hasCommas
    ? displayNum.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : displayNum.toFixed(decimals);

  return (
    <>
      {match[1]}
      {formatted}
      {match[3]}
    </>
  );
}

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
    <motion.div
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={onClick}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 380, damping: 24 } }}
      whileTap={isInteractive ? { scale: 0.985 } : undefined}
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
        'group relative flex h-full flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 text-left shadow-[0_1px_2px_rgba(16,42,34,0.03)] transition-colors hover:border-[#01402E]/35 hover:shadow-[0_8px_20px_-6px_rgba(1,64,46,0.08)] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:hover:border-[#2C5947] outline-none focus:outline-none focus:ring-0 active:outline-none active:ring-0 select-none',
        isInteractive && 'cursor-pointer',
        active && 'border-[#01402E] ring-1 ring-[#01402E]/20 dark:border-[#10B981]',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F0EC] text-[#01402E] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#01402E] group-hover:text-white group-hover:shadow-xs dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
          <Icon className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
        </span>
        {topRight}
      </div>

      <div className="mt-3.5">
        <p className="text-[12px] font-medium text-[#5F6F68] dark:text-[#9CB2A8]">{label}</p>
        <p className="tabular-nums font-[family-name:var(--font-outfit)] mt-1 text-[24px] font-bold leading-tight tracking-tight text-[#111827] dark:text-[#E8F1ED]">
          <AnimatedStatValue value={value} />
        </p>

        {(trendValue !== undefined || sublabel) && (
          <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
            {trendValue !== undefined ? (
              <>
                <span className="tabular-nums font-semibold text-[#111827] dark:text-[#E8F1ED]">
                  {trendValue}
                </span>
                <TrendingUp className="h-3.5 w-3.5 text-[#01402E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[#6EE7B7]" aria-hidden="true" />
                {trendPeriod && <span>{trendPeriod}</span>}
              </>
            ) : (
              <span>{sublabel}</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}


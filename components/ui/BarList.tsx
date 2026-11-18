'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface BarListItem {
  id?: string;
  name?: string;
  label?: string;
  sublabel?: string;
  value: number;
  formattedValue?: string;
  color?: string;
  threshold?: number;
  badge?: React.ReactNode;
  onClick?: () => void;
}

interface BarListProps {
  data?: BarListItem[];
  items?: BarListItem[];
  valueFormatter?: (value: number) => string;
  formatValue?: (value: number) => string;
  showThresholdLine?: boolean;
  thresholdValue?: number;
  thresholdLabel?: string;
  className?: string;
}

export function BarList({
  data,
  items,
  valueFormatter,
  formatValue,
  className,
}: BarListProps) {
  const list = data || items || [];
  const formatter = valueFormatter || formatValue || ((val: number) => `${val}`);
  const maxValue = Math.max(...list.map((d) => d.value), 100);

  return (
    <div className={cn('space-y-3', className)}>
      {list.map((item, idx) => {
        const title = item.name || item.label || `Item ${idx}`;
        const pct = Math.min(100, Math.max(0, (item.value / maxValue) * 100));

        return (
          <motion.div
            key={item.id || title}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.04 }}
            onClick={item.onClick}
            className={cn(
              'group relative rounded-lg px-2 py-1.5 -mx-2 transition-colors hover:bg-[#F7F9F8] dark:hover:bg-[#122B22]/50',
              item.onClick && 'cursor-pointer'
            )}
          >
            <div className="flex items-center justify-between text-[12.5px] mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-medium text-[#102A22] transition-colors group-hover:text-[#01402E] dark:text-[#E8F1ED] dark:group-hover:text-[#6EE7B7] truncate">
                  {title}
                </span>
                {item.sublabel && (
                  <span className="text-[11.5px] text-[#7D9188] shrink-0">{item.sublabel}</span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.badge}
                <span className="font-mono font-semibold text-[#102A22] transition-transform duration-150 group-hover:scale-105 dark:text-[#E8F1ED] tabular-nums">
                  {item.formattedValue ?? formatter(item.value)}
                </span>
              </div>
            </div>

            <div className="h-2 w-full bg-[#EFF3F1] dark:bg-[#173127] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.65, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-[#01402E] group-hover:bg-[#015940] dark:bg-[#10B981] transition-colors"
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

export interface ThresholdBadgeProps {
  status: 'meets' | 'within' | 'below';
  label?: string;
  className?: string;
}

export function ThresholdBadge({ status, label, className }: ThresholdBadgeProps) {
  const configs = {
    meets: {
      text: label || 'Meets target',
      icon: CheckCircle2,
      style: 'bg-[#E6F4EC] text-[#0E7A4F] border-[#C3E6D5] dark:bg-[#0E7A4F]/20 dark:text-[#2DD4A0] dark:border-[#0E7A4F]/30',
    },
    within: {
      text: label || 'Within range',
      icon: AlertTriangle,
      style: 'bg-[#FDF0E1] text-[#E07B0B] border-[#F8D7B0] dark:bg-[#E07B0B]/20 dark:text-[#FBBF24] dark:border-[#E07B0B]/30',
    },
    below: {
      text: label || 'Below target',
      icon: AlertCircle,
      style: 'bg-[#FDECEC] text-[#DC2626] border-[#F8BABA] dark:bg-[#DC2626]/20 dark:text-[#F87171] dark:border-[#DC2626]/30',
    },
  };

  const current = configs[status];
  const Icon = current.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold tracking-tight',
        current.style,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{current.text}</span>
    </span>
  );
}

export interface DiffBadgeProps {
  value: string | number;
  direction?: 'positive' | 'negative' | 'neutral';
  className?: string;
}

export function DiffBadge({ value, direction = 'positive', className }: DiffBadgeProps) {
  const styles = {
    positive: 'text-[#16A34A] dark:text-[#4ADE80] font-bold',
    negative: 'text-[#DC2626] dark:text-[#F87171] font-bold',
    neutral: 'text-[#66736D] dark:text-[#93A69E] font-medium',
  };

  return (
    <span className={cn('text-[11px] font-mono tabular-nums', styles[direction], className)}>
      {value}
    </span>
  );
}


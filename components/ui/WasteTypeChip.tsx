'use client';

import React from 'react';
import type { WasteType } from '@/types/admin';

export const WASTE_TYPE_COLORS: Record<WasteType, { hex: string; bg: string; text: string; border: string }> = {
  organic: {
    hex: '#16A34A',
    bg: 'bg-[#16A34A]/8 dark:bg-[#16A34A]/15',
    text: 'text-[#15803D] dark:text-[#4ADE80]',
    border: 'border-[#16A34A]/20 dark:border-[#16A34A]/30',
  },
  plastic: {
    hex: '#2563EB',
    bg: 'bg-[#2563EB]/8 dark:bg-[#2563EB]/15',
    text: 'text-[#1D4ED8] dark:text-[#60A5FA]',
    border: 'border-[#2563EB]/20 dark:border-[#2563EB]/30',
  },
  paper: {
    hex: '#D97706',
    bg: 'bg-[#D97706]/8 dark:bg-[#D97706]/15',
    text: 'text-[#B45309] dark:text-[#FBBF24]',
    border: 'border-[#D97706]/20 dark:border-[#D97706]/30',
  },
  glass: {
    hex: '#0891B2',
    bg: 'bg-[#0891B2]/8 dark:bg-[#0891B2]/15',
    text: 'text-[#0E7490] dark:text-[#22D3EE]',
    border: 'border-[#0891B2]/20 dark:border-[#0891B2]/30',
  },
  metal: {
    hex: '#64748B',
    bg: 'bg-[#64748B]/8 dark:bg-[#64748B]/15',
    text: 'text-[#475569] dark:text-[#94A3B8]',
    border: 'border-[#64748B]/20 dark:border-[#64748B]/30',
  },
  ewaste: {
    hex: '#7C3AED',
    bg: 'bg-[#7C3AED]/8 dark:bg-[#7C3AED]/15',
    text: 'text-[#6D28D9] dark:text-[#A78BFA]',
    border: 'border-[#7C3AED]/20 dark:border-[#7C3AED]/30',
  },
  hazardous: {
    hex: '#DC2626',
    bg: 'bg-[#DC2626]/8 dark:bg-[#DC2626]/15',
    text: 'text-[#B91C1C] dark:text-[#F87171]',
    border: 'border-[#DC2626]/20 dark:border-[#DC2626]/30',
  },
};

export const WASTE_TYPE_LABELS: Record<WasteType, string> = {
  organic: 'Organic',
  plastic: 'Plastic',
  paper: 'Paper / Cardboard',
  glass: 'Glass',
  metal: 'Metal',
  ewaste: 'E-Waste',
  hazardous: 'Hazardous',
};

interface WasteTypeChipProps {
  type: WasteType;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
  extra?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'colored' | 'subtle';
}

export function WasteTypeChip({
  type,
  label,
  size = 'md',
  showDot = true,
  extra,
  className = '',
  onClick,
  variant = 'colored',
}: WasteTypeChipProps) {
  const colors = WASTE_TYPE_COLORS[type] ?? WASTE_TYPE_COLORS.plastic;
  const displayLabel = label ?? WASTE_TYPE_LABELS[type] ?? type;

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1.5 font-medium',
    md: 'text-[12px] px-2.5 py-1 gap-2 font-medium',
    lg: 'text-[13px] px-3 py-1.5 gap-2 font-semibold',
  }[size];

  const dotSizeClasses = {
    sm: 'h-1.5 w-1.5',
    md: 'h-2 w-2',
    lg: 'h-2.5 w-2.5',
  }[size];

  const colorClasses =
    variant === 'subtle'
      ? 'bg-[#F4F6F5] text-[#2D3E36] border-[#E3ECE7] dark:bg-[#14261F] dark:text-[#D1E0D9] dark:border-[#1E3A2F]'
      : `${colors.bg} ${colors.text} ${colors.border}`;

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center rounded-full border ${colorClasses} ${sizeClasses} ${
        onClick ? 'cursor-pointer transition-opacity hover:opacity-85' : ''
      } ${className}`}
    >
      {showDot && (
        <span
          className={`shrink-0 rounded-full ${dotSizeClasses}`}
          style={{ backgroundColor: colors.hex }}
        />
      )}
      <span>{displayLabel}</span>
      {extra && <span className="opacity-80">{extra}</span>}
    </span>
  );
}

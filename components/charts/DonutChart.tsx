'use client';

import React, { useState } from 'react';
import { formatNumber } from '@/lib/format';

export interface DonutSegment {
  id: string;
  label: string;
  value: number;
  color: string;
  onClick?: () => void;
}

export function DonutChart({
  segments,
  totalLabel,
  size = 200,
  strokeWidth = 26,
  ariaLabel,
}: {
  segments: DonutSegment[];
  totalLabel: string;
  size?: number;
  strokeWidth?: number;
  ariaLabel: string;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const total = segments.reduce((acc, s) => acc + s.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const activeSegment = segments.find((s) => s.id === hoveredId) ?? null;

  const slices = segments.reduce<
    Array<{
      seg: DonutSegment;
      dash: number;
      gap: number;
      offset: number;
    }>
  >((acc, seg) => {
    const prevFraction = acc.reduce(
      (sum, item) => sum + (total > 0 ? item.seg.value / total : 0),
      0
    );
    const fraction = total > 0 ? seg.value / total : 0;
    const dash = fraction * circumference;
    const gap = Math.max(0, circumference - dash);
    const offset = -prevFraction * circumference;
    acc.push({ seg, dash, gap, offset });
    return acc;
  }, []);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={ariaLabel}
        className="-rotate-90 transform"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[#EEF3EF] dark:text-[#152E24]"
        />
        {slices.map(({ seg, dash, gap, offset }) => {
          const isHovered = hoveredId === seg.id;

          return (
            <circle
              key={seg.id}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={offset}
              className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={seg.onClick}
            />
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="tabular-nums text-[22px] font-bold tracking-tight text-[#102A22] dark:text-[#E8F1ED]">
          {formatNumber(activeSegment ? activeSegment.value : total)}
        </span>
        <span className="mt-0.5 max-w-[110px] truncate text-[11px] font-medium text-[#5A6F66] dark:text-[#9CB2A8]">
          {activeSegment ? activeSegment.label : totalLabel}
        </span>
      </div>

      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th>Category</th>
            <th>Count</th>
          </tr>
        </thead>
        <tbody>
          {segments.map((seg) => (
            <tr key={seg.id}>
              <td>{seg.label}</td>
              <td>{seg.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


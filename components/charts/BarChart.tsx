'use client';

import React, { useState } from 'react';
import { formatNumber } from '@/lib/format';

export interface BarChartDatum {
  label: string;
  value: number;
}

export function BarChart({
  data,
  color = '#01402E',
  height = 220,
  ariaLabel,
  unit = 'kg',
}: {
  data: BarChartDatum[];
  color?: string;
  height?: number;
  ariaLabel: string;
  unit?: string;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const width = 560;
  const pad = { top: 20, right: 16, bottom: 30, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // Round the top of the scale to a step that keeps the four gridlines on whole numbers.
  const raw = Math.max(4, ...data.map((d) => d.value * 1.15));
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = magnitude < 10 ? 4 : magnitude * 0.4;
  const yMax = Math.ceil(raw / step) * step;
  const barSlot = plotW / Math.max(1, data.length);
  const barW = Math.min(42, barSlot * 0.56);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full select-none"
        role="img"
        aria-label={ariaLabel}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const val = Math.round(yMax * f);
          const y = pad.top + plotH - f * plotH;
          return (
            <g key={f}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeDasharray="3 4"
                className="text-[#E5ECE8] dark:text-[#1E3A2F]"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7D9188] text-[10.5px] tabular-nums"
              >
                {formatNumber(val)}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const barH = Math.max(4, (d.value / (yMax || 1)) * plotH);
          const x = pad.left + i * barSlot + (barSlot - barW) / 2;
          const y = pad.top + plotH - barH;
          const active = hoverIdx === i;

          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={6}
                fill={color}
                fillOpacity={active ? 1 : 0.85}
              />
              <text
                x={x + barW / 2}
                y={height - 10}
                textAnchor="middle"
                className="fill-[#7D9188] text-[11px] font-medium"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hoverIdx !== null && data[hoverIdx] && (
        <div className="pointer-events-none absolute right-3 top-2 rounded-lg border border-[#E5ECE8] bg-white px-2.5 py-1.5 text-[12px] shadow-md dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {data[hoverIdx].label}:{' '}
          </span>
          <span className="tabular-nums text-[#01402E] dark:text-[#6EE7B7]">
            {formatNumber(data[hoverIdx].value)} {unit}
          </span>
        </div>
      )}

      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th>Period</th>
            <th>{unit}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


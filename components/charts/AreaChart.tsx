'use client';

import React, { useId, useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { formatNumber } from '@/lib/format';

export interface AreaSeriesPoint {
  month: string;
  value: number;
}

export function AreaChart({
  data,
  color = '#01402E',
  height = 240,
  ariaLabel,
  valueSuffix = 'users',
  zeroBased = true,
}: {
  data: AreaSeriesPoint[];
  color?: string;
  height?: number;
  ariaLabel: string;
  valueSuffix?: string;
  zeroBased?: boolean;
}) {
  const gradId = useId();
  const prefersReduced = useReducedMotion();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 620;
  const pad = { top: 18, right: 18, bottom: 32, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const values = data.map((d) => d.value);
  const rawMax = Math.max(10, ...values);
  const rawMin = Math.min(...values);

  let yMin = 0;
  let yMax = Math.ceil((rawMax * 1.12) / 50) * 50;

  if (zeroBased === false && rawMin > 0) {
    const spread = rawMax - rawMin;
    const padding = Math.max(spread * 0.45, rawMax * 0.08);
    const targetMin = Math.max(0, rawMin - padding);
    const targetMax = rawMax + padding * 0.6;

    const range = targetMax - targetMin;
    const rawStep = range / 4;
    const step =
      rawStep > 800
        ? 1000
        : rawStep > 350
        ? 500
        : rawStep > 150
        ? 200
        : rawStep > 50
        ? 100
        : 50;

    yMin = Math.floor(targetMin / step) * step;
    yMax = Math.ceil(targetMax / step) * step;
  }

  const yRange = yMax - yMin || 1;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMin + yRange * t));

  const points = data.map((d, idx) => {
    const x =
      data.length > 1
        ? pad.left + (idx / (data.length - 1)) * plotW
        : pad.left + plotW / 2;
    const y = pad.top + plotH - ((d.value - yMin) / yRange) * plotH;
    return { ...d, x, y };
  });

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midX = ((p0.x + p1.x) / 2).toFixed(1);
      d += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  };

  const strokePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${strokePath} L ${points[points.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
      : '';

  const hovered = hoverIdx !== null ? points[hoverIdx] : null;

  // Precompute clean, evenly spaced x-axis tick indices with no collisions
  const visibleIndices = useMemo(() => {
    const totalPts = points.length;
    if (totalPts <= 6) return new Set(points.map((_, i) => i));

    const targetTicks = totalPts > 18 ? 6 : 5;
    const stride = Math.max(1, Math.round((totalPts - 1) / (targetTicks - 1)));
    const indices = new Set<number>();
    for (let i = 0; i < totalPts; i += stride) {
      indices.add(i);
    }
    indices.add(totalPts - 1);

    const sorted = Array.from(indices).sort((a, b) => a - b);
    if (
      sorted.length >= 2 &&
      sorted[sorted.length - 1] - sorted[sorted.length - 2] < Math.max(2, Math.floor(stride * 0.7))
    ) {
      indices.delete(sorted[sorted.length - 2]);
    }
    return indices;
  }, [points.length]);

  return (
    <div className="relative w-full" style={{ minHeight: height }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{ width: '100%', height }}
        className="select-none overflow-visible"
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.24} />
            <stop offset="100%" stopColor={color} stopOpacity={0.01} />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = pad.top + plotH - ((tick - yMin) / (yRange || 1)) * plotH;
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-[#E5ECE8] dark:text-[#1E3A2F]"
                strokeDasharray="3 4"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7D9188] text-[10.5px] tabular-nums"
              >
                {formatNumber(tick)}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}

        {strokePath && (
          <motion.path
            d={strokePath}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
            strokeLinecap="round"
            initial={prefersReduced ? false : { pathLength: 0.25, opacity: 0.5 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          />
        )}

        {hovered && (
          <line
            x1={hovered.x}
            x2={hovered.x}
            y1={pad.top}
            y2={pad.top + plotH}
            stroke={color}
            strokeOpacity={0.35}
            strokeDasharray="3 3"
          />
        )}

        {points.map((pt, idx) => {
          const active = idx === hoverIdx;
          const totalPts = points.length;
          const isLabelVisible = visibleIndices.has(idx);

          return (
            <g key={`${pt.month}-${idx}`}>
              {isLabelVisible && (
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor={idx === 0 ? 'start' : idx === totalPts - 1 ? 'end' : 'middle'}
                  className="fill-[#5F6F68] dark:fill-[#9CB2A8] text-[11px] font-medium"
                >
                  {pt.month}
                </text>
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 5.5 : 3.5}
                fill={active ? color : '#FFFFFF'}
                stroke={color}
                strokeWidth={2}
                className="transition-all dark:fill-[#0D211A]"
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={18}
                fill="transparent"
                tabIndex={0}
                aria-label={`${pt.month}: ${formatNumber(pt.value)} ${valueSuffix}`}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setHoverIdx(idx)}
                onFocus={() => setHoverIdx(idx)}
                onBlur={() => setHoverIdx(null)}
              />
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute top-2 rounded-lg border border-[#E5ECE8] bg-white px-2.5 py-1.5 text-[12px] shadow-md dark:border-[#1E3A2F] dark:bg-[#0D211A]"
          style={{
            left: `clamp(8px, calc(${(hovered.x / width) * 100}% - 44px), calc(100% - 115px))`,
          }}
        >
          <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{hovered.month}</p>
          <p className="tabular-nums text-[#01402E] dark:text-[#6EE7B7]">
            {formatNumber(hovered.value)} {valueSuffix}
          </p>
        </div>
      )}

      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.month}>
              <td>{row.month}</td>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

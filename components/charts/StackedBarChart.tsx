'use client';

import React, { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { ALL_WASTE_TYPES, WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import type { WasteType } from '@/types/admin';
import type { WasteStackedPoint } from '@/types/company';

export function StackedBarChart({
  data,
  activeWasteTypes,
  height = 248,
  className,
}: {
  data: WasteStackedPoint[];
  activeWasteTypes: WasteType[];
  height?: number;
  className?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visibleTypes = useMemo(
    () => ALL_WASTE_TYPES.filter((t) => activeWasteTypes.includes(t)),
    [activeWasteTypes]
  );

  const maxTotal = useMemo(() => {
    const totals = data.map((pt) =>
      visibleTypes.reduce((sum, type) => sum + (pt[type] ?? 0), 0)
    );
    const peak = Math.max(1, ...totals);
    return Math.ceil(peak * 1.15);
  }, [data, visibleTypes]);

  const width = 620;
  const padLeft = 36;
  const padRight = 12;
  const padTop = 14;
  const padBottom = 26;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => ({
    ratio: r,
    value: Number((maxTotal * r).toFixed(1)),
    y: padTop + chartH - r * chartH,
  }));

  const slotW = data.length > 0 ? chartW / data.length : chartW;
  const barW = Math.min(34, Math.max(8, slotW * 0.58));

  const hoveredPoint = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className={cn('relative w-full select-none', className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Waste collected stacked bar chart"
      >
        {/* Grid lines */}
        {yTicks.map((t) => (
          <g key={t.ratio}>
            <line
              x1={padLeft}
              x2={width - padRight}
              y1={t.y}
              y2={t.y}
              stroke="currentColor"
              className="text-[#E5ECE8] dark:text-[#1E3A2F]"
              strokeDasharray={t.ratio === 0 ? undefined : '3 3'}
              strokeWidth={1}
            />
            <text
              x={padLeft - 6}
              y={t.y + 3.5}
              textAnchor="end"
              className="fill-[#7D9188] text-[10px] font-medium tabular-nums"
            >
              {t.value}t
            </text>
          </g>
        ))}

        {/* Stacked bars built purely via reduce to satisfy React immutability lint */}
        {data.map((pt, idx) => {
          const x = padLeft + idx * slotW + (slotW - barW) / 2;
          const isHovered = hoveredIdx === idx;
          const isDimmed = hoveredIdx !== null && !isHovered;

          const segments = visibleTypes.reduce<
            { type: WasteType; y: number; h: number; value: number; color: string }[]
          >((acc, type) => {
            const val = pt[type] ?? 0;
            const prevTop =
              acc.length === 0 ? padTop + chartH : acc[acc.length - 1].y;
            const segH = (val / maxTotal) * chartH;
            acc.push({
              type,
              y: prevTop - segH,
              h: segH,
              value: val,
              color: WASTE_TYPE_CONFIG[type].color,
            });
            return acc;
          }, []);

          // Show fewer x labels when rendering 30-day bars
          const showLabel =
            data.length <= 10 || idx === 0 || idx === data.length - 1 || idx % 5 === 0;

          return (
            <g
              key={pt.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer transition-opacity duration-150"
              style={{ opacity: isDimmed ? 0.5 : 1 }}
            >
              <rect
                x={padLeft + idx * slotW}
                y={padTop}
                width={slotW}
                height={chartH}
                fill="transparent"
              />
              {segments.map((seg, sIdx) => {
                if (seg.h <= 0.3) return null;
                const isTop = sIdx === segments.length - 1;
                return (
                  <rect
                    key={seg.type}
                    x={x}
                    y={seg.y}
                    width={barW}
                    height={Math.max(1, seg.h)}
                    rx={isTop ? 3 : 0}
                    fill={seg.color}
                  />
                );
              })}

              {showLabel && (
                <text
                  x={padLeft + idx * slotW + slotW / 2}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-[#7D9188] text-[10px] font-medium"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hoveredPoint && hoveredIdx !== null && (
        <div
          className="pointer-events-none absolute top-2 z-20 min-w-[168px] rounded-lg border border-[#E6ECE9] bg-white p-2.5 text-[11.5px] shadow-[0_4px_12px_rgba(16,42,34,0.08)] dark:border-[#1E3A2F] dark:bg-[#0D211A]"
          style={{
            left: hoveredIdx > data.length / 2 ? '12px' : undefined,
            right: hoveredIdx <= data.length / 2 ? '12px' : undefined,
          }}
        >
          <div className="mb-1.5 flex items-center justify-between border-b border-[#EFF4F1] pb-1 dark:border-[#1E3A2F]">
            <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              {hoveredPoint.label}
            </span>
            <span className="font-bold text-[#01402E] tabular-nums dark:text-[#6EE7B7]">
              {visibleTypes
                .reduce((sum, type) => sum + (hoveredPoint[type] ?? 0), 0)
                .toFixed(1)}{' '}
              t
            </span>
          </div>
          <div className="space-y-1">
            {visibleTypes.map((type) => (
              <div key={type} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[#475E54] dark:text-[#A4B8AF]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: WASTE_TYPE_CONFIG[type].color }}
                  />
                  {WASTE_TYPE_CONFIG[type].label}
                </span>
                <span className="font-semibold text-[#102A22] tabular-nums dark:text-[#E8F1ED]">
                  {(hoveredPoint[type] ?? 0).toFixed(1)} t
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


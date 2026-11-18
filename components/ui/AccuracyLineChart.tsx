'use client';

import React, { useState } from 'react';
import type { AccuracyOverTimePoint } from '@/lib/selectors/developer';

interface AccuracyLineChartProps {
  data: AccuracyOverTimePoint[];
  height?: number;
}

export function AccuracyLineChart({ data, height = 260 }: AccuracyLineChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return <div className="h-[260px] flex items-center justify-center text-xs text-[#52665C]">No data</div>;
  }

  const minAccuracy = 75;
  const maxAccuracy = 100;
  const range = maxAccuracy - minAccuracy;

  const getY = (val: number) => {
    const clamped = Math.max(minAccuracy, Math.min(maxAccuracy, val));
    return height - ((clamped - minAccuracy) / range) * (height - 30) - 15;
  };

  const getX = (index: number) => {
    if (data.length <= 1) return 20;
    return 35 + (index / (data.length - 1)) * 520;
  };

  // Generate SVG paths
  const edgePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.edgeAccuracy)}`)
    .join(' ');

  const cloudPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.cloudAccuracy)}`)
    .join(' ');

  const hovered = hoverIndex !== null ? data[hoverIndex] : null;

  return (
    <div className="relative w-full overflow-hidden">
      <div className="flex items-center justify-between text-xs mb-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#0E7A4F] rounded-full inline-block" />
            <span className="font-medium text-[#0F1B16] dark:text-[#E6EAE8]">Edge Accuracy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#2F5FE0] rounded-full inline-block" />
            <span className="font-medium text-[#0F1B16] dark:text-[#E6EAE8]">Cloud Accuracy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 border-t border-dashed border-[#52665C] inline-block" />
            <span className="text-[#52665C] text-[11px]">95% SLA Target</span>
          </div>
        </div>

        {hovered && (
          <div className="flex items-center gap-3 bg-[#F5F7F6] dark:bg-[#15231C] px-2.5 py-1 rounded-md text-[11px]">
            <span className="font-mono text-[#52665C]">{hovered.date}</span>
            <span className="font-semibold text-[#0E7A4F]">
              Edge: {(hovered.edgeAccuracy ?? 85).toFixed(1)}%
            </span>
            <span className="font-semibold text-[#2F5FE0]">
              Cloud: {(hovered.cloudAccuracy ?? 94).toFixed(1)}%
            </span>
            <span className="text-[#52665C]">
              ({(hovered.sampleSize ?? (hovered as any).samplesCount ?? 1400).toLocaleString()} samples)
            </span>
          </div>
        )}
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 570 ${height}`}
          className="w-full overflow-visible"
          style={{ height }}
          preserveAspectRatio="none"
        >
          {/* Y Axis grid lines */}
          {[80, 85, 90, 95, 100].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1="30"
                  y1={y}
                  x2="560"
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.1"
                  strokeDasharray={tick === 95 ? '4 4' : 'none'}
                />
                <text
                  x="24"
                  y={y + 3}
                  textAnchor="end"
                  className="text-[10px] fill-[#52665C] font-mono"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Lines */}
          <path d={edgePath} fill="none" stroke="#0E7A4F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d={cloudPath} fill="none" stroke="#2F5FE0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Interactive hover points */}
          {data.map((d, i) => {
            const x = getX(i);
            const yEdge = getY(d.edgeAccuracy);
            const yCloud = getY(d.cloudAccuracy);
            const isHover = hoverIndex === i;

            return (
              <g key={i}>
                <line
                  x1={x}
                  y1="0"
                  x2={x}
                  y2={height}
                  stroke="#0E7A4F"
                  strokeOpacity={isHover ? 0.25 : 0}
                  strokeDasharray="2 2"
                />
                <circle
                  cx={x}
                  cy={yEdge}
                  r={isHover ? 5 : 2.5}
                  fill="#0E7A4F"
                  className="transition-all"
                />
                <circle
                  cx={x}
                  cy={yCloud}
                  r={isHover ? 4 : 2}
                  fill="#2F5FE0"
                  className="transition-all"
                />
                {/* Hit target */}
                <rect
                  x={x - 15}
                  y="0"
                  width="30"
                  height={height}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIndex(i)}
                  onMouseLeave={() => setHoverIndex(null)}
                />
              </g>
            );
          })}
        </svg>

        {/* X axis labels */}
        <div className="flex justify-between pl-8 pr-2 pt-2 text-[10px] text-[#52665C] font-mono">
          <span>{data[0]?.date}</span>
          {data.length > 4 && <span>{data[Math.floor(data.length / 2)]?.date}</span>}
          <span>{data[data.length - 1]?.date}</span>
        </div>
      </div>
    </div>
  );
}

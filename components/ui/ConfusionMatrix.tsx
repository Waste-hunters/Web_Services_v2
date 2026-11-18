'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { WasteType } from '@/types/admin';
import type { ConfusionMatrixCell } from '@/lib/selectors/developer';

export interface ConfusionMatrixProps {
  types: WasteType[];
  typeLabels: Record<WasteType, string>;
  cells: ConfusionMatrixCell[];
  topConfusions: { trueLabel: string; predLabel: string; pct: number }[];
  className?: string;
}

export function ConfusionMatrix({
  types,
  typeLabels,
  cells,
  topConfusions,
  className,
}: ConfusionMatrixProps) {
  const [mode, setMode] = useState<'pct' | 'count'>('pct');
  const [hoveredCell, setHoveredCell] = useState<{ row: WasteType; col: WasteType } | null>(null);

  const cellMap = new Map<string, ConfusionMatrixCell>();
  for (const c of cells) {
    cellMap.set(`${c.trueType}:${c.predType}`, c);
  }

  const activeCellData = hoveredCell
    ? cellMap.get(`${hoveredCell.row}:${hoveredCell.col}`)
    : null;

  return (
    <div className={cn('space-y-3.5', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[#5F6F68] dark:text-[#9CB2A8]">
          Rows: <strong className="text-[#102A22] dark:text-[#E8F1ED]">Ground Truth</strong> · Cols:{' '}
          <strong className="text-[#102A22] dark:text-[#E8F1ED]">Edge Prediction</strong>
        </span>
        <SegmentedControl
          value={mode}
          onChange={(v) => setMode(v as 'pct' | 'count')}
          options={[
            { value: 'pct', label: 'Row %' },
            { value: 'count', label: 'Counts' },
          ]}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr className="border-b border-[#E6ECE9] dark:border-[#1E3A2F]">
              <th className="py-2 pr-2 text-left text-[11.5px] font-semibold text-[#5F6F68] dark:text-[#9CB2A8] w-24">
                Actual \ Pred
              </th>
              {types.map((col) => {
                const isColActive = hoveredCell?.col === col;
                return (
                  <th
                    key={col}
                    className={cn(
                      'py-2 px-1 text-center text-[11.5px] font-semibold whitespace-nowrap rounded-t-md transition-colors',
                      isColActive
                        ? 'bg-[#E6F0EC] text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]'
                        : 'text-[#102A22] dark:text-[#E8F1ED]'
                    )}
                  >
                    {typeLabels[col]}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
            {types.map((row) => {
              const isRowActive = hoveredCell?.row === row;
              return (
                <tr key={row}>
                  <th
                    className={cn(
                      'py-2 pr-2 pl-1.5 text-left whitespace-nowrap text-[12px] font-semibold rounded-l-md transition-colors',
                      isRowActive
                        ? 'bg-[#E6F0EC] text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]'
                        : 'text-[#102A22] dark:text-[#E8F1ED]'
                    )}
                  >
                    {typeLabels[row]}
                  </th>
                  {types.map((col) => {
                    const cell = cellMap.get(`${row}:${col}`);
                    const pct = cell?.pct ?? 0;
                    const count = cell?.count ?? 0;
                    const isDiag = row === col;
                    const isHovered = hoveredCell?.row === row && hoveredCell?.col === col;

                    let bgStyle =
                      'bg-[#F8FAF9] text-[#5F6F68] dark:bg-[#0A1A14] dark:text-[#9CB2A8]';
                    if (isDiag) {
                      bgStyle =
                        'bg-[#01402E] text-white font-bold dark:bg-[#10B981] dark:text-[#042419]';
                    } else if (pct >= 5.0) {
                      bgStyle =
                        'bg-[#E6F0EC] text-[#01402E] font-semibold dark:bg-[#10B981]/20 dark:text-[#6EE7B7]';
                    }

                    return (
                      <td key={col} className="p-1">
                        <Link
                          href={`/developer/logs?true=${row}&pred=${col}`}
                          onMouseEnter={() => setHoveredCell({ row, col })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={cn(
                            'block rounded-md py-1.5 px-1 text-[11.5px] font-mono tabular-nums transition-all duration-150',
                            bgStyle,
                            isHovered && 'scale-105 ring-2 ring-[#01402E] shadow-xs z-10 relative'
                          )}
                        >
                          {mode === 'pct' ? `${pct.toFixed(1)}%` : count.toLocaleString()}
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg bg-[#F8FAF9] px-3.5 py-2.5 text-[12px] border border-[#E6ECE9] dark:border-[#1E3A2F] dark:bg-[#0A1A14] min-h-[40px] flex items-center justify-between">
        {hoveredCell && activeCellData ? (
          <div className="flex flex-wrap items-center justify-between w-full gap-2">
            <span>
              <strong className="text-[#102A22] dark:text-[#E8F1ED]">
                {typeLabels[hoveredCell.row]}
              </strong>{' '}
              classified as{' '}
              <strong className="text-[#01402E] dark:text-[#6EE7B7]">
                {typeLabels[hoveredCell.col]}
              </strong>
              :{' '}
              <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                {activeCellData.pct.toFixed(1)}%
              </span>{' '}
              <span className="text-[#7D9188]">
                ({activeCellData.count.toLocaleString()} events)
              </span>
            </span>
            <span className="text-[11px] font-semibold text-[#01402E] dark:text-[#6EE7B7]">
              Click cell to inspect logs →
            </span>
          </div>
        ) : (
          <div>
            <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED] mr-2">
              Primary Confusions:
            </span>
            <span className="text-[#5F6F68] dark:text-[#9CB2A8]">
              {topConfusions.map((c, i) => (
                <span key={i} className="mr-3">
                  {c.trueLabel} → {c.predLabel} ({c.pct}%)
                  {i < topConfusions.length - 1 ? ' · ' : ''}
                </span>
              ))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}


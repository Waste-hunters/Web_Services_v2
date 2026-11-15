'use client';

import React, { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RouteStop } from '@/types/company';

export function SortableStopList({
  stops,
  readOnly = false,
  onReorder,
}: {
  stops: RouteStop[];
  readOnly?: boolean;
  onReorder: (orderedIds: string[]) => void;
}) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const moveItem = (from: number, to: number) => {
    if (from === to || to < 0 || to >= stops.length) return;
    const next = [...stops];
    const [removed] = next.splice(from, 1);
    next.splice(to, 0, removed);
    onReorder(next.map((s) => s.id));
  };

  return (
    <ol className="space-y-2">
      {stops.map((stop, idx) => {
        const isOver = overIdx === idx && dragIdx !== idx;
        return (
          <li
            key={stop.id}
            draggable={!readOnly}
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => {
              if (readOnly) return;
              e.preventDefault();
              setOverIdx(idx);
            }}
            onDragLeave={() => setOverIdx(null)}
            onDrop={(e) => {
              e.preventDefault();
              if (!readOnly && dragIdx !== null) {
                moveItem(dragIdx, idx);
              }
              setDragIdx(null);
              setOverIdx(null);
            }}
            onDragEnd={() => {
              setDragIdx(null);
              setOverIdx(null);
            }}
            className={cn(
              'flex items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2.5 transition-colors dark:bg-[#0D211A]',
              isOver
                ? 'border-[#01402E] bg-[#E6F0EC]/40 dark:border-[#6EE7B7]'
                : 'border-[#E5ECE8] dark:border-[#1E3A2F]'
            )}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {!readOnly && (
                <GripVertical
                  className="h-4 w-4 shrink-0 cursor-grab text-[#7D9188]"
                  aria-hidden="true"
                />
              )}
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#01402E] text-[11px] font-bold text-white dark:bg-[#10B981] dark:text-[#081510]">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  {stop.areaName}
                </p>
                <p className="flex items-center gap-2 text-[11.5px] text-[#7D9188]">
                  <span className="inline-flex items-center gap-0.5">
                    <MapPin className="h-3 w-3" />
                    {stop.sector}
                  </span>
                  <span className="tabular-nums">ETA {stop.eta}</span>
                  <span className="tabular-nums">~{stop.estimatedKg} kg</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                  stop.estimatedFillPct >= 85
                    ? 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#3A1619] dark:text-[#FCA5A5]'
                    : stop.estimatedFillPct >= 70
                      ? 'bg-[#FFFBEB] text-[#D97706] dark:bg-[#33230C] dark:text-[#FCD34D]'
                      : 'bg-[#E6F0EC] text-[#01402E] dark:bg-[#133829] dark:text-[#6EE7B7]'
                )}
              >
                {stop.estimatedFillPct}%
              </span>

              {!readOnly && (
                <div className="flex items-center">
                  <button
                    type="button"
                    aria-label={`Move ${stop.areaName} up`}
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    className="rounded p-1 text-[#7D9188] hover:bg-[#F0F5F2] disabled:opacity-30 dark:hover:bg-[#132E24]"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${stop.areaName} down`}
                    disabled={idx === stops.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    className="rounded p-1 text-[#7D9188] hover:bg-[#F0F5F2] disabled:opacity-30 dark:hover:bg-[#132E24]"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}


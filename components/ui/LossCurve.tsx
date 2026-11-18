'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { TrainingLossPoint } from '@/types/developer';

export interface LossCurveProps {
  data: TrainingLossPoint[];
  className?: string;
}

export function LossCurve({ data, className }: LossCurveProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-[#E6EAE8] text-[12px] text-[#7D9188]">
        No loss metrics available for this training job.
      </div>
    );
  }

  const maxLoss = Math.max(...data.map((d) => Math.max(d.trainLoss, d.valLoss)), 1.5);
  const minLoss = 0;

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between text-[12px]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#2F5FE0] dark:text-[#60A5FA]">
            <span className="h-2 w-2 rounded-full bg-[#2F5FE0]" />
            Train Loss: <strong>{data[data.length - 1].trainLoss}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0E7A4F] dark:text-[#2DD4A0]">
            <span className="h-2 w-2 rounded-full bg-[#0E7A4F]" />
            Val Loss: <strong>{data[data.length - 1].valLoss}</strong>
          </span>
        </div>
        <span className="text-[11px] text-[#66736D] dark:text-[#93A69E]">
          Final Val Acc: <strong>{data[data.length - 1].valAccuracy}%</strong>
        </span>
      </div>

      <div className="relative h-40 w-full flex items-end gap-1 pt-4 border-b border-[#E6EAE8] dark:border-[#1F2E27]">
        {data.map((d, i) => {
          const tH = (d.trainLoss / maxLoss) * 100;
          const vH = (d.valLoss / maxLoss) * 100;
          return (
            <div
              key={i}
              className="group relative flex-1 flex items-end justify-center h-full gap-0.5"
              title={`Epoch ${d.epoch} - Train Loss: ${d.trainLoss}, Val Loss: ${d.valLoss}`}
            >
              <div
                className="w-full rounded-t bg-[#2F5FE0]/80 group-hover:brightness-125"
                style={{ height: `${tH}%` }}
              />
              <div
                className="w-full rounded-t bg-[#0E7A4F]/80 group-hover:brightness-125"
                style={{ height: `${vH}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-between text-[11px] font-mono text-[#7D9188]">
        <span>Epoch 1</span>
        <span>Epoch {Math.round(data.length / 2)}</span>
        <span>Epoch {data.length}</span>
      </div>
    </div>
  );
}


'use client';

import React from 'react';
import { Check, Clock, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface WorkflowGuideStep {
  step: number;
  title: string;
  description: string;
  status: 'complete' | 'current' | 'upcoming';
}

export function WorkflowGuide({ steps }: { steps: WorkflowGuideStep[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {steps.map((st) => {
        const isComplete = st.status === 'complete';
        const isCurrent = st.status === 'current';

        return (
          <div
            key={st.step}
            className={cn(
              'relative rounded-xl border p-4 transition-all flex flex-col justify-between',
              isCurrent
                ? 'border-[#0E7A4F] bg-[#F4FAF6] shadow-sm dark:border-[#10B981] dark:bg-[#092218]'
                : isComplete
                ? 'border-[#E6ECE9] bg-white dark:border-[#1E3A2F] dark:bg-[#0D211A]'
                : 'border-[#EFF3F1] bg-[#FAFBF9] opacity-85 dark:border-[#173127] dark:bg-[#081510]'
            )}
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold',
                    isComplete
                      ? 'bg-[#0E7A4F] text-white dark:bg-[#10B981]'
                      : isCurrent
                      ? 'bg-[#0E7A4F]/20 text-[#0E7A4F] dark:bg-[#10B981]/30 dark:text-[#6EE7B7]'
                      : 'bg-[#E6ECE9] text-[#7D9188] dark:bg-[#1E3A2F]'
                  )}
                >
                  {isComplete ? <Check className="h-3.5 w-3.5" /> : st.step}
                </span>

                <span
                  className={cn(
                    'text-[10px] font-bold uppercase tracking-wider',
                    isCurrent
                      ? 'text-[#0E7A4F] dark:text-[#6EE7B7]'
                      : isComplete
                      ? 'text-[#7D9188]'
                      : 'text-[#94A09A]'
                  )}
                >
                  {isCurrent ? 'Active Stage' : isComplete ? 'Complete' : 'Upcoming'}
                </span>
              </div>

              <h4 className="mt-3 font-[family-name:var(--font-outfit)] text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                {st.title}
              </h4>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#5F6F68] dark:text-[#9CB2A8]">
                {st.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}


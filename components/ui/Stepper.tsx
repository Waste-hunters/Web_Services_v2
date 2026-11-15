'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StepItem {
  id?: string;
  label?: string;
  title?: string;
  description?: string;
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
  className,
}: {
  steps: StepItem[];
  currentStep: number;
  onStepClick?: (index: number) => void;
  className?: string;
}) {
  return (
    <nav aria-label="Progress steps" className={cn('flex items-center gap-2', className)}>
      {steps.map((step, idx) => {
        const stepKey = step.id || step.label || step.title || `step-${idx}`;
        const label = step.label || step.title || `Step ${idx + 1}`;
        const done = idx < currentStep;
        const active = idx === currentStep;
        return (
          <React.Fragment key={stepKey}>
            <button
              type="button"
              disabled={!onStepClick || idx > currentStep}
              onClick={() => onStepClick?.(idx)}
              className={cn(
                'flex items-center gap-2 rounded-lg px-2 py-1 text-left transition-colors',
                onStepClick && idx <= currentStep
                  ? 'cursor-pointer hover:bg-[#F0F5F2] dark:hover:bg-[#132E24]'
                  : 'cursor-default'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold',
                  done
                    ? 'bg-[#01402E] text-white dark:bg-[#10B981] dark:text-[#081510]'
                    : active
                      ? 'border-2 border-[#01402E] bg-[#E6F0EC] text-[#01402E] dark:border-[#6EE7B7] dark:bg-[#133829] dark:text-[#6EE7B7]'
                      : 'border border-[#DCE6E0] bg-white text-[#7D9188] dark:border-[#1E3A2F] dark:bg-[#0D211A]'
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    'block truncate text-[12.5px] font-semibold',
                    active || done
                      ? 'text-[#102A22] dark:text-[#E8F1ED]'
                      : 'text-[#7D9188]'
                  )}
                >
                  {label}
                </span>
              </span>
            </button>
            {idx < steps.length - 1 && (
              <div
                className={cn(
                  'h-[1.5px] flex-1',
                  done ? 'bg-[#01402E] dark:bg-[#10B981]' : 'bg-[#E5ECE8] dark:bg-[#1E3A2F]'
                )}
                aria-hidden="true"
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}


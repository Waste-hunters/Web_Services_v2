'use client';

import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function RatingStars({
  rating,
  max = 5,
  interactive = false,
  onChange,
  size = 'md',
  className,
}: {
  rating: number;
  max?: number;
  interactive?: boolean;
  onChange?: (val: 1 | 2 | 3 | 4 | 5) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {Array.from({ length: max }).map((_, idx) => {
        const starVal = idx + 1;
        const filled = rating >= starVal;
        const half = !filled && rating >= starVal - 0.5;

        return (
          <button
            key={idx}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(starVal as 1 | 2 | 3 | 4 | 5)}
            className={cn(
              'transition-transform',
              interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
            )}
            aria-label={`${starVal} star${starVal > 1 ? 's' : ''}`}
          >
            <Star
              className={cn(
                iconSize,
                filled
                  ? 'fill-[#F59E0B] text-[#F59E0B]'
                  : half
                  ? 'fill-[#F59E0B]/50 text-[#F59E0B]'
                  : 'text-[#D1DDD6] dark:text-[#233F33]'
              )}
            />
          </button>
        );
      })}
    </div>
  );
}


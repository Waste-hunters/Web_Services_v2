'use client';

import React from 'react';

export function PriceRangeSlider({
  min = 0,
  max = 2500,
  value,
  onChange,
}: {
  min?: number;
  max?: number;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] leading-tight">
        <span className="text-[#5F6F68] dark:text-[#9CB2A8]">Max Asking Price</span>
        <span className="font-mono font-bold text-[#0E7A4F] dark:text-[#6EE7B7]">
          {value >= max ? 'Any Price' : `≤ ${value.toLocaleString()} RWF/kg`}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={50}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#0E7A4F] dark:accent-[#10B981] h-1.5 bg-[#E6ECE9] dark:bg-[#1E3A2F] rounded-lg cursor-pointer"
      />
      <div className="flex justify-between text-[9.5px] text-[#7D9188] leading-tight">
        <span>0</span>
        <span>1,000</span>
        <span>2,500 RWF/kg</span>
      </div>
    </div>
  );
}

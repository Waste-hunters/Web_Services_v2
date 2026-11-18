'use client';

import React from 'react';

interface EndpointBadgeProps {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  className?: string;
}

export function EndpointBadge({ method, path, className = '' }: EndpointBadgeProps) {
  const methodStyle =
    method === 'GET'
      ? 'bg-[#E6F0EC] text-[#01402E] border-[#C3E6D5] dark:bg-[#10B981]/15 dark:text-[#6EE7B7] dark:border-[#1E3A2F]'
      : 'bg-[#F0F5F2] text-[#102A22] border-[#E6ECE9] dark:bg-[#122B22] dark:text-[#E8F1ED] dark:border-[#1E3A2F]';

  return (
    <div className={`inline-flex items-center gap-2 font-mono text-[12px] ${className}`}>
      <span className={`px-2 py-0.5 rounded-md font-bold border ${methodStyle}`}>
        {method}
      </span>
      <span className="text-[#102A22] dark:text-[#E8F1ED] font-medium tracking-tight truncate">
        {path}
      </span>
    </div>
  );
}


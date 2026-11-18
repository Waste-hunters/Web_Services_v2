'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LogStreamProps {
  logs: string[];
  title?: string;
  autoScroll?: boolean;
  className?: string;
}

export function LogStream({
  logs,
  title = 'Console Output',
  autoScroll: initialAutoScroll = true,
  className,
}: LogStreamProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(initialAutoScroll);

  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const getLineStyle = (line: string) => {
    if (line.includes('[ERROR]')) return 'text-[#F87171] font-semibold';
    if (line.includes('[WARNING]')) return 'text-[#FBBF24]';
    return 'text-[#E8F1ED]';
  };

  return (
    <div className={cn('overflow-hidden rounded-xl border border-[#1F2E27] bg-[#0A1410] font-mono text-[12px]', className)}>
      <div className="flex items-center justify-between border-b border-[#1F2E27] bg-[#0D1C16] px-4 py-2">
        <div className="flex items-center gap-2 text-[#93A69E]">
          <Terminal className="h-3.5 w-3.5 text-[#2DD4A0]" />
          <span className="font-semibold text-[#E8F1ED]">{title}</span>
        </div>
        <button
          type="button"
          onClick={() => setAutoScroll(!autoScroll)}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#93A69E] hover:text-white transition-colors"
        >
          {autoScroll ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          <span>{autoScroll ? 'Auto-scroll on' : 'Paused'}</span>
        </button>
      </div>

      <div
        ref={containerRef}
        className="max-h-80 overflow-y-auto p-4 space-y-1 [scrollbar-width:none]"
      >
        {logs.length === 0 ? (
          <p className="text-[#66736D] italic">No log entries recorded.</p>
        ) : (
          logs.map((line, idx) => (
            <div key={idx} className={cn('leading-relaxed', getLineStyle(line))}>
              <span className="text-[#4D5E56] select-none mr-2">{idx + 1}</span>
              {line}
            </div>
          ))
        )}
      </div>
    </div>
  );
}


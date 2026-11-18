'use client';

import React, { useState } from 'react';
import { Check, Copy, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface JsonViewerProps {
  data: any;
  initialExpanded?: boolean;
  className?: string;
}

export function JsonViewer({ data, initialExpanded = true, className }: JsonViewerProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(initialExpanded);

  const formatted = JSON.stringify(data, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('relative rounded-xl border border-[#E6EAE8] bg-[#F1F5F3] p-3 text-[12px] font-mono dark:border-[#1F2E27] dark:bg-[#0F1B16]', className)}>
      <div className="flex items-center justify-between pb-2 border-b border-[#E6EAE8] dark:border-[#1F2E27]">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-1.5 font-semibold text-[#0F1B16] dark:text-[#E8F1ED]"
        >
          {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          <span>Payload JSON</span>
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#66736D] hover:bg-white dark:hover:bg-[#1A2E24] transition-colors"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {expanded && (
        <pre className="mt-2 max-h-72 overflow-auto text-[#0F1B16] dark:text-[#E8F1ED] [scrollbar-width:none]">
          {formatted}
        </pre>
      )}
    </div>
  );
}


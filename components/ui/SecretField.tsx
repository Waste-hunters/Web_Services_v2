'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SecretFieldProps {
  value: string;
  maskedPlaceholder?: string;
  className?: string;
}

export function SecretField({
  value,
  maskedPlaceholder = '••••••••••••••••••••••••••••••••',
  className,
}: SecretFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('flex items-center gap-2 rounded-lg border border-[#E6EAE8] bg-[#F8FAF9] px-3 py-1.5 font-mono text-[12px] dark:border-[#1F2E27] dark:bg-[#0F1B16]', className)}>
      <span className="flex-1 truncate text-[#0F1B16] dark:text-[#E8F1ED]">
        {revealed ? value : maskedPlaceholder}
      </span>
      <button
        type="button"
        onClick={() => setRevealed(!revealed)}
        className="text-[#66736D] hover:text-[#0F1B16] dark:hover:text-white transition-colors"
        title={revealed ? 'Hide secret' : 'Reveal secret'}
      >
        {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="text-[#66736D] hover:text-[#0F1B16] dark:hover:text-white transition-colors"
        title="Copy secret"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}


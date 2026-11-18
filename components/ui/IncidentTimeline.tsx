'use client';

import React from 'react';
import type { DeveloperIncident } from '@/types/developer';
import { CheckCircle2, AlertCircle, Info, Search } from 'lucide-react';

interface IncidentTimelineProps {
  incident: DeveloperIncident;
}

export function IncidentTimeline({ incident }: IncidentTimelineProps) {
  const getStatusIcon = (status: DeveloperIncident['status']) => {
    switch (status) {
      case 'investigating':
        return <Search className="w-4 h-4 text-[#5F6F68]" />;
      case 'identified':
        return <AlertCircle className="w-4 h-4 text-[#5F6F68]" />;
      case 'monitoring':
        return <Info className="w-4 h-4 text-[#01402E] dark:text-[#10B981]" />;
      case 'resolved':
        return <CheckCircle2 className="w-4 h-4 text-[#01402E] dark:text-[#10B981]" />;
      default:
        return <Info className="w-4 h-4 text-[#5F6F68]" />;
    }
  };

  return (
    <div className="relative pl-6 space-y-3 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E6ECE9] dark:before:bg-[#1E3A2F]">
      {(incident.updates || []).map((update, idx) => (
        <div key={idx} className="relative group">
          <div className="absolute -left-6 top-0.5 bg-white dark:bg-[#0D211A] p-0.5 rounded-full border border-[#E6ECE9] dark:border-[#1E3A2F]">
            {getStatusIcon(update.status)}
          </div>
          <div className="bg-[#F8FAF9] dark:bg-[#0A1A14] p-3 rounded-xl border border-[#E6ECE9] dark:border-[#1E3A2F]">
            <div className="flex items-center justify-between text-[12px] mb-1">
              <span className="font-semibold capitalize text-[#102A22] dark:text-[#E8F1ED]">{update.status}</span>
              <span className="text-[#7D9188] font-mono text-[11px]">
                {new Date((update as any).time || (update as any).timestamp || Date.now()).toLocaleTimeString()}
              </span>
            </div>
            <p className="text-[12px] text-[#5F6F68] dark:text-[#9CB2A8] leading-relaxed">{update.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import type { DeveloperService } from '@/types/developer';
import { UptimeBar } from './UptimeBar';
import { Badge, type BadgeTone } from './Badge';
import { Activity, Clock, AlertTriangle } from 'lucide-react';

interface ServiceCardProps {
  service: DeveloperService;
  onClick?: () => void;
}

export function ServiceCard({ service, onClick }: ServiceCardProps) {
  const statusConfig: { dot: string; tone: BadgeTone; label: string } = {
    operational: {
      dot: 'bg-[#01402E] dark:bg-[#10B981]',
      tone: 'green' as const,
      label: 'Operational',
    },
    degraded: {
      dot: 'bg-[#64746E]',
      tone: 'neutral' as const,
      label: 'Elevated Latency',
    },
    outage: {
      dot: 'bg-[#64746E]',
      tone: 'neutral' as const,
      label: 'Outage',
    },
    maintenance: {
      dot: 'bg-[#64746E]',
      tone: 'neutral' as const,
      label: 'Maintenance',
    },
  }[service.status];

  const uptime = service.uptimePct90d ?? (service as any).uptime90d ?? 99.9;
  const latency = service.latencyP50Ms ?? (service as any).latencyMs ?? 45;
  const history = service.uptimeDaily90d ?? (service as any).history90d ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 380, damping: 24 } }}
      onClick={onClick}
      className={`rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] transition-colors hover:border-[#01402E]/35 hover:shadow-[0_8px_20px_-6px_rgba(1,64,46,0.08)] dark:border-[#1E3A2F] dark:bg-[#0D211A] ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${statusConfig.dot}`} />
            <h3 className="font-[family-name:var(--font-outfit)] text-[14.5px] font-bold text-[#102A22] dark:text-[#E8F1ED] truncate">
              {service.name}
            </h3>
          </div>
          <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8] mt-0.5 line-clamp-1">
            {service.description}
          </p>
        </div>
        <Badge tone={statusConfig.tone} className="shrink-0">
          {statusConfig.label}
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-2 my-3.5 py-2.5 px-3 bg-[#F8FAF9] dark:bg-[#0A1A14] border border-[#E6ECE9] dark:border-[#173127] rounded-xl text-[12px]">
        <div>
          <div className="text-[#7D9188] flex items-center gap-1 mb-0.5 text-[11px]">
            <Activity className="h-3 w-3" />
            <span>90d Uptime</span>
          </div>
          <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
            {uptime.toFixed(2)}%
          </span>
        </div>
        <div>
          <div className="text-[#7D9188] flex items-center gap-1 mb-0.5 text-[11px]">
            <Clock className="h-3 w-3" />
            <span>Latency</span>
          </div>
          <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
            {latency} ms
          </span>
        </div>
        <div>
          <div className="text-[#7D9188] flex items-center gap-1 mb-0.5 text-[11px]">
            <AlertTriangle className="h-3 w-3" />
            <span>Error Rate</span>
          </div>
          <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED] tabular-nums">
            {service.errorRatePct.toFixed(2)}%
          </span>
        </div>
      </div>

      <div className="mt-3">
        <UptimeBar days={history} history={history} uptimePct={uptime} />
      </div>
    </motion.div>
  );
}

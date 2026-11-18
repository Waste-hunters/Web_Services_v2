'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, AlertCircle, X, ChevronRight } from 'lucide-react';
import { getApiStatusData } from '@/lib/api/developer/apiStatus';
import type { DeveloperIncident, DeveloperService } from '@/types/developer';

export function SystemStatusBanner() {
  return null;
}

function UnusedSystemStatusBanner() {
  const [incidents, setIncidents] = useState<DeveloperIncident[]>([]);
  const [services, setServices] = useState<DeveloperService[]>([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getApiStatusData()
      .then((data) => {
        if (cancelled || !data) return;
        const incList = Array.isArray(data.incidents) ? data.incidents : [];
        const svcList = Array.isArray(data.services) ? data.services : [];

        const active = incList.filter((i) => i && i.status !== 'resolved');
        const degraded = svcList.filter(
          (s) => s && (s.status === 'degraded' || s.status === 'outage')
        );

        setIncidents(active);
        setServices(degraded);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  if (dismissed) return null;

  const activeIncident = incidents[0];
  const degradedService = services[0];

  if (!activeIncident && !degradedService) return null;

  // Major incident or outage
  if (activeIncident && activeIncident.severity === 'major') {
    const latestUpdateMessage =
      activeIncident.updates?.[0]?.message ||
      activeIncident.summary ||
      'Engineers are actively mitigating this issue.';

    return (
      <div className="shrink-0 border-b border-[#DC2626]/20 bg-[#FDECEC] px-6 py-2.5 text-[12.5px] text-[#DC2626] dark:border-[#DC2626]/30 dark:bg-[#DC2626]/15 dark:text-[#F87171]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <AlertCircle className="h-4 w-4 shrink-0 animate-pulse" />
            <span className="truncate">
              <strong>Major Incident ({activeIncident.id}):</strong> {activeIncident.title} — {latestUpdateMessage}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/developer/api"
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
            >
              <span>Live Status</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
            <button
              onClick={() => setDismissed(true)}
              aria-label="Dismiss banner"
              className="rounded p-1 hover:bg-[#DC2626]/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Degraded performance or minor incident
  const label = activeIncident
    ? activeIncident.title
    : `${degradedService?.name || 'A platform service'} is experiencing degraded performance`;

  const latency =
    degradedService?.latencyP50Ms ?? (degradedService as any)?.latencyMs ?? 240;

  const latestMessage =
    activeIncident?.updates?.[0]?.message ||
    activeIncident?.summary ||
    `${degradedService?.name || 'Service'} response times are currently elevated (${latency}ms).`;

  return (
    <div className="shrink-0 border-b border-[#D97706]/20 bg-[#FDF0E1] px-6 py-2.5 text-[12.5px] text-[#B45309] dark:border-[#D97706]/30 dark:bg-[#D97706]/15 dark:text-[#FBBF24]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="truncate">
            <strong>Degraded Performance:</strong> {label} — {latestMessage}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/developer/api"
            className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
          >
            <span>View Telemetry</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss banner"
            className="rounded p-1 hover:bg-[#D97706]/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

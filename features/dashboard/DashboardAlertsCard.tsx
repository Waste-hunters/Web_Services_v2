'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Check } from 'lucide-react';
import type { DashboardSummary } from '@/types/admin';
import { acknowledgeAlert } from '@/lib/api/alerts';
import { getAlertSourceHref } from '@/lib/utils';
import { EmptyState } from '@/components/ui/EmptyState';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';

export function DashboardAlertsCard({
  summary,
  onMutated,
}: {
  summary: DashboardSummary;
  onMutated: () => void;
}) {
  const { t } = useI18n();
  const { success, error: toastError } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleAcknowledge = async (id: string, title: string) => {
    setBusyId(id);
    try {
      await acknowledgeAlert(id);
      success('Alert acknowledged', title);
      onMutated();
    } catch (err) {
      toastError('Failed to acknowledge alert', err instanceof Error ? err.message : undefined);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="flex h-full flex-col rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-[#111827] dark:text-[#E8F1ED]">
          {t('topbar.notifications')}
        </h2>
        <Link
          href="/admin/alerts"
          className="text-[12px] font-semibold lowercase text-[#111827] hover:text-[#01402E] dark:text-[#9CB2A8] dark:hover:text-[#6EE7B7]"
        >
          see all
        </Link>
      </div>

      {summary.latestOpenAlerts.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            title="All clear"
            description="There are no open system alerts requiring attention."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {summary.latestOpenAlerts.slice(0, 4).map((alert) => (
            <div
              key={alert.id}
              className="group flex items-start gap-3 rounded-lg border border-[#E6ECE9] bg-white p-3.5 transition-colors hover:border-[#B9D5C6] dark:border-[#1E3A2F] dark:bg-[#0A1A14]"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F0EC] text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
                <AlertTriangle className="h-[17px] w-[17px]" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={getAlertSourceHref(alert.source)}
                    className="truncate text-[13px] font-semibold text-[#111827] hover:text-[#01402E] dark:text-[#E8F1ED] dark:hover:text-[#6EE7B7]"
                  >
                    {alert.title}
                  </Link>
                  <span className="shrink-0 text-[11px] font-medium lowercase text-[#5F6F68] dark:text-[#9CB2A8]">
                    {alert.severity}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-[#5F6F68] dark:text-[#9CB2A8]">
                  {alert.description}
                </p>
              </div>

              <button
                type="button"
                disabled={busyId === alert.id}
                onClick={() => void handleAcknowledge(alert.id, alert.title)}
                title="Acknowledge alert"
                aria-label={`Acknowledge ${alert.title}`}
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E6ECE9] text-[#5F6F68] opacity-0 transition-opacity hover:border-[#01402E] hover:bg-[#E6F0EC] hover:text-[#01402E] group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-50 dark:border-[#1E3A2F] dark:text-[#9CB2A8]"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

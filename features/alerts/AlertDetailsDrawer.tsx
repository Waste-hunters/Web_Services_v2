'use client';

import React from 'react';
import Link from 'next/link';
import { Check, CheckCheck, ExternalLink } from 'lucide-react';
import type { Alert } from '@/types/admin';
import { formatRelativeTime } from '@/lib/format';
import { getAlertSourceHref } from '@/lib/utils';
import { Drawer } from '@/components/ui/Drawer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export function AlertDetailsDrawer({
  alert,
  onClose,
  onAcknowledge,
  onResolve,
}: {
  alert: Alert | null;
  onClose: () => void;
  onAcknowledge: (a: Alert) => void;
  onResolve: (a: Alert) => void;
}) {
  if (!alert) return null;

  return (
    <Drawer
      open={Boolean(alert)}
      onClose={onClose}
      title={alert.title}
      subtitle={`${alert.severity.toUpperCase()} · ${formatRelativeTime(alert.createdAt)}`}
      footer={
        <>
          {alert.status === 'open' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAcknowledge(alert)}
              leftIcon={<Check className="h-3.5 w-3.5" />}
            >
              Acknowledge
            </Button>
          )}
          {alert.status !== 'resolved' && (
            <Button
              size="sm"
              onClick={() => onResolve(alert)}
              leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
            >
              Resolve
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            tone={
              alert.severity === 'critical'
                ? 'red'
                : alert.severity === 'warning'
                  ? 'amber'
                  : 'blue'
            }
            className="capitalize"
          >
            {alert.severity}
          </Badge>
          <Badge
            tone={
              alert.status === 'resolved'
                ? 'green'
                : alert.status === 'acknowledged'
                  ? 'amber'
                  : 'red'
            }
            className="capitalize"
          >
            {alert.status}
          </Badge>
          <Badge>{alert.type.replace(/_/g, ' ')}</Badge>
        </div>

        <p className="text-[13.5px] leading-6 text-[#102A22] dark:text-[#E8F1ED]">
          {alert.description}
        </p>

        <div className="rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-4 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
          <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#7D9188]">
            Source Entity
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold">{alert.source.label}</span>
            <Link
              href={getAlertSourceHref(alert.source)}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0E7A4F] hover:underline dark:text-[#6EE7B7]"
            >
              Open <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {alert.note && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-800/50 dark:bg-emerald-950/30">
            <p className="text-[11.5px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              Resolution Note
            </p>
            <p className="mt-1 text-[13px] text-[#102A22] dark:text-[#E8F1ED]">{alert.note}</p>
          </div>
        )}

        <div className="space-y-3">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
            Alert Timeline
          </h3>
          <ol className="space-y-3 border-l-2 border-[#E5ECE8] pl-4 dark:border-[#1E3A2F]">
            {alert.resolvedAt && (
              <li className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#0E7A4F]" />
                <p className="text-[13px] font-semibold">
                  Resolved by {alert.resolvedBy ?? 'Admin'}
                </p>
                <p className="text-[11.5px] text-[#7D9188]">
                  {formatRelativeTime(alert.resolvedAt)}
                </p>
              </li>
            )}
            {alert.acknowledgedAt && (
              <li className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#D97706]" />
                <p className="text-[13px] font-semibold">
                  Acknowledged by {alert.acknowledgedBy ?? 'Admin'}
                </p>
                <p className="text-[11.5px] text-[#7D9188]">
                  {formatRelativeTime(alert.acknowledgedAt)}
                </p>
              </li>
            )}
            <li className="relative">
              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
              <p className="text-[13px] font-semibold">Alert triggered</p>
              <p className="text-[11.5px] text-[#7D9188]">{formatRelativeTime(alert.createdAt)}</p>
            </li>
          </ol>
        </div>
      </div>
    </Drawer>
  );
}


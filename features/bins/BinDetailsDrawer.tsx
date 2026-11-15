'use client';

import React from 'react';
import { Edit3, Radio, Wrench } from 'lucide-react';
import type { Bin, BinArea } from '@/types/admin';
import { DISTRICT_MAP, WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import { formatDate, formatRelativeTime } from '@/lib/format';
import { Drawer } from '@/components/ui/Drawer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Sparkline } from '@/components/charts/Sparkline';

export function BinDetailsDrawer({
  bin,
  area,
  onClose,
  onEdit,
  onSetMaintenance,
}: {
  bin: Bin | null;
  area?: BinArea;
  onClose: () => void;
  onEdit: (b: Bin) => void;
  onSetMaintenance: (b: Bin) => void;
}) {
  if (!bin) return null;

  const districtName = area ? DISTRICT_MAP[area.districtId]?.name : undefined;

  return (
    <Drawer
      open={Boolean(bin)}
      onClose={onClose}
      title={bin.code}
      subtitle={`${WASTE_TYPE_CONFIG[bin.wasteType].label} · ${bin.capacityL}L capacity`}
      footer={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(bin)}
            leftIcon={<Edit3 className="h-3.5 w-3.5" />}
          >
            Edit bin
          </Button>
          {bin.status === 'active' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onSetMaintenance(bin)}
              leftIcon={<Wrench className="h-3.5 w-3.5" />}
            >
              Set maintenance
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-4 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone={bin.online ? 'green' : 'red'}>
                <Radio className="h-3 w-3" /> {bin.online ? 'Online' : 'Offline'}
              </Badge>
              <Badge
                tone={
                  bin.status === 'active'
                    ? 'green'
                    : bin.status === 'maintenance'
                      ? 'amber'
                      : 'neutral'
                }
                className="capitalize"
              >
                {bin.status}
              </Badge>
            </div>
            <span className="text-[11.5px] text-[#7D9188]">
              Last ping {formatRelativeTime(bin.lastReadingAt)}
            </span>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-[12.5px]">
              <span className="font-medium text-[#5A6F66] dark:text-[#9CB2A8]">Current Fill Level</span>
              <span className="tabular-nums font-bold">{bin.fillPct}%</span>
            </div>
            <ProgressBar value={bin.fillPct} />
          </div>
        </div>

        {/* 24h Telemetry Sparkline */}
        <div className="rounded-xl border border-[#E5ECE8] p-4 dark:border-[#1E3A2F]">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[12.5px] font-semibold">24-Hour Fill Telemetry</p>
            <span className="text-[11.5px] text-[#7D9188]">12 readings</span>
          </div>
          <Sparkline
            data={bin.history24h}
            width={380}
            height={72}
            color={bin.fillPct >= 90 ? '#DC2626' : '#0E7A4F'}
            className="w-full"
          />
        </div>

        {/* Metadata */}
        <dl className="divide-y divide-[#EFF4F1] rounded-xl border border-[#E5ECE8] text-[13px] dark:divide-[#152D24] dark:border-[#1E3A2F]">
          <div className="flex justify-between px-4 py-2.5">
            <dt className="text-[#5A6F66] dark:text-[#9CB2A8]">Assigned Area</dt>
            <dd className="font-medium">{area?.name ?? 'Unassigned'}</dd>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <dt className="text-[#5A6F66] dark:text-[#9CB2A8]">District & Sector</dt>
            <dd className="font-medium">
              {districtName ? `${districtName} · ${area?.sector}` : '—'}
            </dd>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <dt className="text-[#5A6F66] dark:text-[#9CB2A8]">Waste Stream</dt>
            <dd>
              <Badge dotColor={WASTE_TYPE_CONFIG[bin.wasteType].color}>
                {WASTE_TYPE_CONFIG[bin.wasteType].label}
              </Badge>
            </dd>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <dt className="text-[#5A6F66] dark:text-[#9CB2A8]">Registered</dt>
            <dd className="font-medium">{formatDate(bin.createdAt)}</dd>
          </div>
        </dl>

        {/* Events */}
        <div className="space-y-3">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
            Recent Telemetry Events
          </h3>
          <ol className="space-y-3 border-l-2 border-[#E5ECE8] pl-4 dark:border-[#1E3A2F]">
            {bin.events.slice(0, 5).map((ev) => (
              <li key={ev.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#0E7A4F] dark:bg-[#10B981]" />
                <p className="text-[13px] font-medium">{ev.message}</p>
                <p className="text-[11px] text-[#7D9188]">{formatRelativeTime(ev.timestamp)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Drawer>
  );
}


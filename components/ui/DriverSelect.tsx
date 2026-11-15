'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, MapPin, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover } from './Popover';
import { DRIVER_STATUS_CONFIG } from '@/lib/constants/company';
import { haversineKm } from '@/lib/api/company/routes';
import type { CompanyDriverProfile } from '@/types/company';

export function DriverSelect({
  drivers,
  value,
  targetLat,
  targetLng,
  disabled = false,
  placeholder = 'Assign driver',
  onSelect,
  className,
}: {
  drivers: CompanyDriverProfile[];
  value?: string;
  targetLat?: number;
  targetLng?: number;
  disabled?: boolean;
  placeholder?: string;
  onSelect: (driverId: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  const selected = drivers.find((d) => d.id === value);

  const sortedDrivers = useMemo(() => {
    return [...drivers]
      .filter((d) => d.active)
      .sort((a, b) => {
        const rank = (s: CompanyDriverProfile['status']) =>
          s === 'available' ? 0 : s === 'on_route' ? 1 : s === 'on_break' ? 2 : 3;
        const rDiff = rank(a.status) - rank(b.status);
        if (rDiff !== 0) return rDiff;
        if (targetLat !== undefined && targetLng !== undefined) {
          return (
            haversineKm(a.lat, a.lng, targetLat, targetLng) -
            haversineKm(b.lat, b.lng, targetLat, targetLng)
          );
        }
        return a.stopsAssignedToday - b.stopsAssignedToday;
      });
  }, [drivers, targetLat, targetLng]);

  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      align="right"
      className="w-72 p-1.5"
      trigger={
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            'inline-flex h-8 items-center justify-between gap-2 rounded-lg border border-[#E5ECE8] bg-white px-2.5 text-[12.5px] font-medium text-[#102A22] transition-colors hover:border-[#01402E]/40 hover:bg-[#F7FAF8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]',
            className
          )}
        >
          {selected ? (
            <span className="flex items-center gap-1.5 truncate">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: DRIVER_STATUS_CONFIG[selected.status].color }}
              />
              <span className="truncate">{selected.name}</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[#01402E] dark:text-[#6EE7B7]">
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{placeholder}</span>
            </span>
          )}
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#7D9188]" aria-hidden="true" />
        </button>
      }
    >
      <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7D9188]">
        Available &amp; active drivers
      </div>
      <div className="max-h-64 space-y-0.5 overflow-y-auto">
        {sortedDrivers.map((drv) => {
          const unavailable = drv.status === 'off_duty' || drv.status === 'on_break';
          const cfg = DRIVER_STATUS_CONFIG[drv.status];
          const dist =
            targetLat !== undefined && targetLng !== undefined
              ? haversineKm(drv.lat, drv.lng, targetLat, targetLng).toFixed(1)
              : null;

          return (
            <button
              key={drv.id}
              type="button"
              disabled={unavailable}
              onClick={() => {
                onSelect(drv.id);
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] transition-colors',
                unavailable
                  ? 'cursor-not-allowed opacity-45'
                  : 'hover:bg-[#F0F5F2] dark:hover:bg-[#132E24]',
                drv.id === value && 'bg-[#E6F0EC] dark:bg-[#133829]'
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: cfg.color }}
                  />
                  <span className="truncate font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {drv.name}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#7D9188]">
                  <span>{drv.stopsAssignedToday} of 8 stops</span>
                  {unavailable && <span>· {cfg.label}</span>}
                </div>
              </div>
              {dist && (
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-[#475E54] tabular-nums dark:text-[#A4B8AF]">
                  <MapPin className="h-3 w-3 text-[#7D9188]" aria-hidden="true" />
                  {dist} km
                </span>
              )}
            </button>
          );
        })}
      </div>
    </Popover>
  );
}


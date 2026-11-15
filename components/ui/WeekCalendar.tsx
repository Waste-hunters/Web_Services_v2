'use client';

import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { COLLECTION_STATUS_CONFIG } from '@/lib/constants/company';
import type { CompanyCollection } from '@/types/company';

const HOURS = [6, 8, 10, 12, 14, 16, 18];

function getWeekMonday(offsetWeeks: number): Date {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(now);
  mon.setDate(now.getDate() + diffToMon + offsetWeeks * 7);
  mon.setHours(0, 0, 0, 0);
  return mon;
}

function formatIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function WeekCalendar({
  items,
  readOnly = false,
  canSchedule = true,
  onSelectCollection,
  onCreateSlot,
}: {
  items: CompanyCollection[];
  readOnly?: boolean;
  canSchedule?: boolean;
  onSelectCollection: (item: CompanyCollection) => void;
  onCreateSlot: (dateIso: string, startTime: string) => void;
}) {
  const [weekOffset, setWeekOffset] = useState(0);

  const days = useMemo(() => {
    const mon = getWeekMonday(weekOffset);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      return {
        iso: formatIso(d),
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateNum: d.getDate(),
        monthLabel: d.toLocaleDateString('en-US', { month: 'short' }),
      };
    });
  }, [weekOffset]);

  const byDateHour = useMemo(() => {
    const map = new Map<string, CompanyCollection[]>();
    for (const c of items) {
      const h = Number(c.windowStart.split(':')[0] || 8);
      const bucket = Math.max(6, Math.min(18, Math.floor(h / 2) * 2));
      const key = `${c.scheduledDate}|${bucket}`;
      const list = map.get(key) ?? [];
      list.push(c);
      map.set(key, list);
    }
    return map;
  }, [items]);

  return (
    <div className="rounded-xl border border-[#E5ECE8] bg-white dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5ECE8] px-4 py-3 dark:border-[#1E3A2F]">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWeekOffset((w) => w - 1)}
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWeekOffset(0)}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWeekOffset((w) => w + 1)}
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
          {days[0].monthLabel} {days[0].dateNum} – {days[6].monthLabel} {days[6].dateNum}
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[780px]">
          <div className="grid grid-cols-[76px_repeat(7,1fr)] border-b border-[#E5ECE8] bg-[#F7FAF8] dark:border-[#1E3A2F] dark:bg-[#081510]">
            <div className="px-2 py-2.5 text-[11px] font-semibold text-[#7D9188]">Time</div>
            {days.map((d) => (
              <div
                key={d.iso}
                className="border-l border-[#E5ECE8] px-2.5 py-2 text-center dark:border-[#1E3A2F]"
              >
                <p className="text-[11px] font-semibold uppercase text-[#7D9188]">{d.label}</p>
                <p className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  {d.dateNum}
                </p>
              </div>
            ))}
          </div>

          {HOURS.map((hour) => {
            const label = `${String(hour).padStart(2, '0')}:00`;
            return (
              <div
                key={hour}
                className="grid grid-cols-[76px_repeat(7,1fr)] border-b border-[#F0F5F2] last:border-b-0 dark:border-[#173127]"
              >
                <div className="px-2 py-3 text-[11.5px] font-medium text-[#7D9188] tabular-nums">
                  {label}
                </div>
                {days.map((d) => {
                  const slotItems = byDateHour.get(`${d.iso}|${hour}`) ?? [];
                  return (
                    <div
                      key={`${d.iso}-${hour}`}
                      className="group relative min-h-[72px] border-l border-[#E5ECE8] p-1.5 dark:border-[#1E3A2F]"
                    >
                      <div className="space-y-1">
                        {slotItems.slice(0, 3).map((col) => {
                          const cfg = COLLECTION_STATUS_CONFIG[col.status];
                          return (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => onSelectCollection(col)}
                              className="block w-full truncate rounded-md px-1.5 py-1 text-left text-[11px] font-medium transition-opacity hover:opacity-85"
                              style={{
                                backgroundColor: `${cfg.color}18`,
                                color: cfg.color,
                                borderLeft: `3px solid ${cfg.color}`,
                              }}
                            >
                              {col.windowStart} · {col.areaName}
                            </button>
                          );
                        })}
                        {slotItems.length > 3 && (
                          <p className="px-1 text-[10.5px] font-medium text-[#7D9188]">
                            +{slotItems.length - 3} more
                          </p>
                        )}
                      </div>
                      {!readOnly && canSchedule && (
                        <button
                          type="button"
                          onClick={() => onCreateSlot(d.iso, label)}
                          title={`Schedule collection on ${d.iso} at ${label}`}
                          className={cn(
                            'mt-1 hidden w-full items-center justify-center gap-1 rounded border border-dashed border-[#CBD8D1] py-0.5 text-[10.5px] text-[#7D9188] group-hover:flex hover:border-[#01402E] hover:text-[#01402E] dark:border-[#1E3A2F]'
                          )}
                        >
                          <Plus className="h-3 w-3" /> Add
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


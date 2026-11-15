'use client';

import React, { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Copy, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { DAYS_OF_WEEK, SHIFT_CONFIG } from '@/lib/constants/company';
import type { CompanyDriverProfile, DayOfWeek, DriverShift, ShiftType } from '@/types/company';

const CYCLE: ShiftType[] = ['morning', 'afternoon', 'off'];
const RECOMMENDED_DAILY_MIN_DRIVERS = 12;

export function ShiftGrid({
  drivers,
  shifts,
  readOnly = false,
  dirty = false,
  saving = false,
  onChangeShift,
  onSave,
  onCopyLastWeek,
}: {
  drivers: CompanyDriverProfile[];
  shifts: DriverShift[];
  readOnly?: boolean;
  dirty?: boolean;
  saving?: boolean;
  onChangeShift: (driverId: string, day: DayOfWeek, next: ShiftType) => void;
  onSave: () => void;
  onCopyLastWeek: () => void;
}) {
  const shiftByDriver = useMemo(
    () => new Map(shifts.map((s) => [s.driverId, s.shifts])),
    [shifts]
  );

  const coverageByDay = useMemo(() => {
    return DAYS_OF_WEEK.map((day) => {
      let activeCount = 0;
      for (const drv of drivers) {
        const s = shiftByDriver.get(drv.id)?.[day] ?? 'off';
        if (s !== 'off') activeCount += 1;
      }
      return {
        day,
        activeCount,
        short: activeCount < RECOMMENDED_DAILY_MIN_DRIVERS,
      };
    });
  }, [drivers, shiftByDriver]);

  const anyShortage = coverageByDay.some((c) => c.short);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5ECE8] bg-white px-4 py-3 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="flex items-center gap-2 text-[12.5px]">
          {anyShortage ? (
            <>
              <AlertTriangle className="h-4 w-4 text-[#D97706]" />
              <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                Coverage gap detected below {RECOMMENDED_DAILY_MIN_DRIVERS} scheduled drivers on one or more days.
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                All 7 days meet the minimum {RECOMMENDED_DAILY_MIN_DRIVERS}-driver shift demand.
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={readOnly}
            onClick={onCopyLastWeek}
          >
            <Copy className="mr-1.5 h-3.5 w-3.5" />
            Copy last week
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={readOnly || !dirty || saving}
            loading={saving}
            onClick={onSave}
          >
            <Save className="mr-1.5 h-3.5 w-3.5" />
            Save schedule
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-[#01402E] text-white dark:bg-[#013325]">
              <tr>
                <th className="px-4 py-3.5 text-[12.5px] font-medium text-white">Driver</th>
                {coverageByDay.map((c) => (
                  <th key={c.day} className="px-2 py-3 text-center text-[12.5px] font-medium text-white">
                    <span className="block">{c.day}</span>
                    <span
                      className={cn(
                        'text-[10.5px] font-medium',
                        c.short ? 'text-[#FCD34D]' : 'text-[#A7F3D0]'
                      )}
                    >
                      {c.activeCount} on
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#152D24]">
              {drivers.map((drv) => {
                const map = shiftByDriver.get(drv.id);
                return (
                  <tr key={drv.id} className="hover:bg-[#F7FAF8]/60 dark:hover:bg-[#132E24]/40">
                    <td className="px-4 py-2.5">
                      <p className="text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                        {drv.name}
                      </p>
                      <p className="text-[11px] text-[#7D9188]">{drv.vehicle.plate}</p>
                    </td>
                    {DAYS_OF_WEEK.map((day) => {
                      const val: ShiftType = map?.[day] ?? 'off';
                      const cfg = SHIFT_CONFIG[val];
                      const next = CYCLE[(CYCLE.indexOf(val) + 1) % CYCLE.length];
                      return (
                        <td key={day} className="px-2 py-2 text-center">
                          <button
                            type="button"
                            disabled={readOnly}
                            title={`Click to switch shift (${cfg.hours})`}
                            onClick={() => onChangeShift(drv.id, day, next)}
                            className={cn(
                              'inline-flex min-w-[82px] flex-col items-center rounded-lg border px-2 py-1.5 text-[11.5px] font-semibold transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-60',
                              cfg.pillClass
                            )}
                          >
                            <span>{cfg.label}</span>
                            <span className="text-[9.5px] font-normal opacity-80">{cfg.hours}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


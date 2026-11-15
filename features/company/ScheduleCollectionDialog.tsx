'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckSquare, Clock } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { getStore } from '@/lib/mock/store';
import { DISTRICT_MAP, WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import { COMPANY_SERVICE_DISTRICT_IDS, DAYS_OF_WEEK } from '@/lib/constants/company';
import { getCompanyTodayIso } from '@/lib/api/company/dashboard';
import { scheduleCollection } from '@/lib/api/company/collections';
import { useToast } from '@/providers/ToastProvider';
import type { DayOfWeek } from '@/types/company';

export function ScheduleCollectionDialog({
  open,
  onClose,
  onCreated,
  initialDate,
  initialStartTime,
  initialAreaId,
  canSchedule = true,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  initialDate?: string;
  initialStartTime?: string;
  initialAreaId?: string;
  canSchedule?: boolean;
}) {
  const { success, error } = useToast();

  const db = getStore();
  const serviceAreas = useMemo(
    () =>
      db.areas.filter((a) =>
        (COMPANY_SERVICE_DISTRICT_IDS as readonly string[]).includes(a.districtId)
      ),
    [db.areas]
  );

  const [districtId, setDistrictId] = useState<string>(COMPANY_SERVICE_DISTRICT_IDS[0]);
  const [areaId, setAreaId] = useState<string>('');
  const [selectedBinIds, setSelectedBinIds] = useState<string[]>([]);
  const [scheduledDate, setScheduledDate] = useState<string>(getCompanyTodayIso());
  const [windowStart, setWindowStart] = useState<string>('08:00');
  const [windowEnd, setWindowEnd] = useState<string>('10:00');
  const [priority, setPriority] = useState<'normal' | 'high'>('normal');
  const [driverId, setDriverId] = useState<string>('');
  const [recurrence, setRecurrence] = useState<'once' | 'daily' | 'weekly'>('once');
  const [recurrenceDays, setRecurrenceDays] = useState<DayOfWeek[]>(['Mon', 'Thu']);
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    Promise.resolve().then(() => {
      const store = getStore();
      const targetArea = initialAreaId
        ? store.areas.find((a) => a.id === initialAreaId)
        : store.areas.find((a) =>
            (COMPANY_SERVICE_DISTRICT_IDS as readonly string[]).includes(a.districtId)
          );
      if (targetArea) {
        setDistrictId(targetArea.districtId);
        setAreaId(targetArea.id);
        const areaBins = store.bins.filter((b) => b.areaId === targetArea.id);
        setSelectedBinIds(
          areaBins.filter((b) => b.fillPct >= 80).map((b) => b.id) ||
            areaBins.slice(0, 2).map((b) => b.id)
        );
      }
      setScheduledDate(initialDate || getCompanyTodayIso());
      if (initialStartTime) {
        setWindowStart(initialStartTime);
        const endH = Math.min(20, Number(initialStartTime.split(':')[0] || 8) + 2);
        setWindowEnd(`${String(endH).padStart(2, '0')}:00`);
      } else {
        setWindowStart('08:00');
        setWindowEnd('10:00');
      }
      setPriority('normal');
      setDriverId('');
      setRecurrence('once');
      setNotes('');
    });
  }, [open, initialDate, initialStartTime, initialAreaId]);

  const areasInDistrict = useMemo(
    () => serviceAreas.filter((a) => a.districtId === districtId),
    [serviceAreas, districtId]
  );

  const binsInArea = useMemo(
    () => db.bins.filter((b) => b.areaId === areaId),
    [db.bins, areaId]
  );

  const selectedWasteTypes = useMemo(() => {
    const selectedSet = new Set(selectedBinIds);
    return Array.from(
      new Set(binsInArea.filter((b) => selectedSet.has(b.id)).map((b) => b.wasteType))
    );
  }, [binsInArea, selectedBinIds]);

  const activeDrivers = useMemo(
    () =>
      db.companyDrivers.filter(
        (d) => d.active && (d.status === 'available' || d.status === 'on_route')
      ),
    [db.companyDrivers]
  );

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrictId(nextDistrict);
    const firstArea = serviceAreas.find((a) => a.districtId === nextDistrict);
    setAreaId(firstArea?.id ?? '');
    setSelectedBinIds([]);
  };

  const handleAreaChange = (nextAreaId: string) => {
    setAreaId(nextAreaId);
    const highBins = db.bins
      .filter((b) => b.areaId === nextAreaId && b.fillPct >= 80)
      .map((b) => b.id);
    setSelectedBinIds(highBins);
  };

  const selectAllHighFill = () => {
    const ids = binsInArea.filter((b) => b.fillPct >= 80).map((b) => b.id);
    setSelectedBinIds(ids.length > 0 ? ids : binsInArea.slice(0, 3).map((b) => b.id));
  };

  const toggleBin = (id: string) => {
    setSelectedBinIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleRecurrenceDay = (day: DayOfWeek) => {
    setRecurrenceDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSchedule) return;
    setSubmitting(true);
    try {
      const created = await scheduleCollection({
        districtId,
        areaId,
        binIds: selectedBinIds,
        scheduledDate,
        windowStart,
        windowEnd,
        priority,
        driverId: driverId || undefined,
        recurrence,
        recurrenceDays: recurrence === 'weekly' ? recurrenceDays : undefined,
        notes: notes.trim() || undefined,
      });
      success(`Collection ${created.code} scheduled`, `${created.areaName} (${selectedBinIds.length} bins)`);
      onCreated();
      onClose();
    } catch (err) {
      error('Could not schedule collection', err instanceof Error ? err.message : 'Check form inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Schedule Collection"
      subtitle="Create a targeted smart-bin pickup in Kigali Green Collect service regions."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Service Region
            </label>
            <Select
              aria-label="Service Region"
              value={districtId}
              options={COMPANY_SERVICE_DISTRICT_IDS.map((id) => ({
                value: id,
                label: DISTRICT_MAP[id]?.name ?? id,
              }))}
              onChange={(e) => handleDistrictChange(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Bin Area
            </label>
            <Select
              aria-label="Bin Area"
              value={areaId}
              options={areasInDistrict.map((a) => ({
                value: a.id,
                label: `${a.name} (${a.sector})`,
              }))}
              onChange={(e) => handleAreaChange(e.target.value)}
            />
          </div>
        </div>

        {/* Bins checklist */}
        <div className="rounded-xl border border-[#E5ECE8] bg-[#F7FAF8] p-3 dark:border-[#1E3A2F] dark:bg-[#081510]">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Bins to collect ({selectedBinIds.length} selected of {binsInArea.length})
            </span>
            <button
              type="button"
              onClick={selectAllHighFill}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              Select all &gt;= 80%
            </button>
          </div>

          {binsInArea.length === 0 ? (
            <p className="py-3 text-[12px] text-[#7D9188]">No bins linked to this area.</p>
          ) : (
            <div className="grid max-h-40 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
              {binsInArea.map((bin) => {
                const checked = selectedBinIds.includes(bin.id);
                const wt = WASTE_TYPE_CONFIG[bin.wasteType];
                return (
                  <label
                    key={bin.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E5ECE8] bg-white px-2.5 py-1.5 text-[12px] dark:border-[#1E3A2F] dark:bg-[#0D211A]"
                  >
                    <span className="flex items-center gap-2">
                      <Checkbox
                        checked={checked}
                        ariaLabel={`Select bin ${bin.code}`}
                        onCheckedChange={() => toggleBin(bin.id)}
                      />
                      <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                        {bin.code}
                      </span>
                      <span className="text-[11px]" style={{ color: wt.color }}>
                        {wt.label}
                      </span>
                    </span>
                    <span
                      className={
                        bin.fillPct >= 80
                          ? 'font-bold text-[#DC2626] tabular-nums'
                          : 'font-medium text-[#475E54] tabular-nums dark:text-[#A4B8AF]'
                      }
                    >
                      {bin.fillPct}%
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {selectedWasteTypes.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#7D9188]">Waste types:</span>
              {selectedWasteTypes.map((type) => (
                <span
                  key={type}
                  className="rounded px-1.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: `${WASTE_TYPE_CONFIG[type].color}18`,
                    color: WASTE_TYPE_CONFIG[type].color,
                  }}
                >
                  {WASTE_TYPE_CONFIG[type].label}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 flex items-center gap-1 text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              <Calendar className="h-3.5 w-3.5 text-[#7D9188]" />
              Date
            </label>
            <Input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-1 text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              <Clock className="h-3.5 w-3.5 text-[#7D9188]" />
              Window Start
            </label>
            <Input
              type="time"
              value={windowStart}
              onChange={(e) => setWindowStart(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Window End
            </label>
            <Input
              type="time"
              value={windowEnd}
              onChange={(e) => setWindowEnd(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Priority
            </label>
            <Select
              aria-label="Priority"
              value={priority}
              options={[
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'High priority' },
              ]}
              onChange={(e) => setPriority(e.target.value as 'normal' | 'high')}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Assign Driver (Optional)
            </label>
            <Select
              aria-label="Assign Driver"
              value={driverId}
              options={[
                { value: '', label: 'Leave unassigned' },
                ...activeDrivers.map((d) => ({
                  value: d.id,
                  label: `${d.name} (${d.stopsAssignedToday}/8 stops)`,
                })),
              ]}
              onChange={(e) => setDriverId(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Recurrence
            </label>
            <Select
              aria-label="Recurrence"
              value={recurrence}
              options={[
                { value: 'once', label: 'One-time pickup' },
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
              ]}
              onChange={(e) => setRecurrence(e.target.value as 'once' | 'daily' | 'weekly')}
            />
          </div>
        </div>

        {recurrence === 'weekly' && (
          <div>
            <p className="mb-1.5 text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Repeat on days
            </p>
            <div className="flex flex-wrap gap-1.5">
              {DAYS_OF_WEEK.map((day) => {
                const active = recurrenceDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleRecurrenceDay(day)}
                    className={
                      active
                        ? 'rounded-md bg-[#01402E] px-2.5 py-1 text-[12px] font-semibold text-white'
                        : 'rounded-md border border-[#E5ECE8] px-2.5 py-1 text-[12px] text-[#475E54] dark:border-[#1E3A2F] dark:text-[#A4B8AF]'
                    }
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            Dispatch Notes (Optional)
          </label>
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Gate code, weighing bridge instruction, or contact note..."
          />
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E5ECE8] pt-3 dark:border-[#1E3A2F]">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={!canSchedule || selectedBinIds.length === 0 || submitting}
            loading={submitting}
          >
            Schedule collection
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

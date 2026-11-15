'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMockQuery } from '@/providers/QueryProvider';
import { getDistrictSettings, updateDistrictSettings } from '@/lib/api/district/settings';
import { useToast } from '@/providers/ToastProvider';
import type { DistrictSettings } from '@/types/district';

export default function DistrictSettingsPage() {
  const toast = useToast();
  const { data, isLoading: loading, refetch } = useMockQuery(['district', 'settings'], getDistrictSettings);
  const [form, setForm] = useState<DistrictSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await updateDistrictSettings(form);
      toast.success('Settings saved', 'Gasabo District fee & enforcement rules updated.');
      refetch();
    } catch (err) {
      toast.error('Save failed', err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="District Settings"
        description="Configure monthly waste tariffs, grace periods, and collection enforcement rules for Gasabo District."
      />

      <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
        <div className="rounded-xl border border-[#E6ECE9] bg-white p-6 space-y-4 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
            Officer & District Profile
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">District Name</label>
              <input
                type="text"
                value={form.sectorName}
                onChange={(e) => setForm({ ...form, sectorName: e.target.value })}
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Officer Name</label>
              <input
                type="text"
                value={form.officerName}
                onChange={(e) => setForm({ ...form, officerName: e.target.value })}
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Email</label>
              <input
                type="email"
                value={form.officerEmail}
                onChange={(e) => setForm({ ...form, officerEmail: e.target.value })}
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Phone</label>
              <input
                type="text"
                value={form.officerPhone}
                onChange={(e) => setForm({ ...form, officerPhone: e.target.value })}
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E6ECE9] bg-white p-6 space-y-4 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <h2 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
            Tariff & Enforcement Rules
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Residential Fee (RWF)
              </label>
              <input
                type="number"
                min={1000}
                step={500}
                value={form.residentialFeeRwf}
                onChange={(e) => setForm({ ...form, residentialFeeRwf: Number(e.target.value) })}
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm tabular-nums text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Business Baseline (RWF)
              </label>
              <input
                type="number"
                min={5000}
                step={1000}
                value={form.businessFeeRwf}
                onChange={(e) => setForm({ ...form, businessFeeRwf: Number(e.target.value) })}
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm tabular-nums text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Grace Period (Days)
              </label>
              <input
                type="number"
                min={1}
                max={45}
                value={form.gracePeriodDays}
                onChange={(e) => setForm({ ...form, gracePeriodDays: Number(e.target.value) })}
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm tabular-nums text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-center gap-3 text-sm font-medium text-[#102A22] cursor-pointer dark:text-[#E8F1ED]">
              <Checkbox
                checked={form.autoHoldOverdue}
                ariaLabel="Automatically apply pickup hold when overdue exceeds grace period"
                onCheckedChange={(checked) => setForm({ ...form, autoHoldOverdue: checked })}
              />
              <span>Automatically apply pickup hold when overdue exceeds grace period</span>
            </label>

            <label className="flex items-center gap-3 text-sm font-medium text-[#102A22] cursor-pointer dark:text-[#E8F1ED]">
              <Checkbox
                checked={form.requirePaymentBeforePickup}
                ariaLabel="Require payment verification before marking collections completed"
                onCheckedChange={(checked) =>
                  setForm({ ...form, requirePaymentBeforePickup: checked })
                }
              />
              <span>Require payment verification before marking collections completed</span>
            </label>

            <label className="flex items-center gap-3 text-sm font-medium text-[#102A22] cursor-pointer dark:text-[#E8F1ED]">
              <Checkbox
                checked={form.smsRemindersEnabled}
                ariaLabel="Enable automated monthly SMS payment reminders"
                onCheckedChange={(checked) => setForm({ ...form, smsRemindersEnabled: checked })}
              />
              <span>Enable automated monthly SMS reminders (day {form.reminderDayOfMonth} of month)</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            <Save className="h-4 w-4" />
            Save settings
          </Button>
        </div>
      </form>
    </div>
  );
}

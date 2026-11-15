'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { Bin, BinArea, WasteType } from '@/types/admin';
import {
  ALL_WASTE_TYPES,
  BIN_CAPACITIES_L,
  DISTRICT_MAP,
  WASTE_TYPE_CONFIG,
} from '@/lib/constants/admin';
import { createBin, previewNextBinCode, updateBin } from '@/lib/api/bins';
import { getStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/providers/ToastProvider';

export function BinFormDialog({
  open,
  onClose,
  bin,
  areas,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  bin?: Bin | null;
  areas: BinArea[];
  onSaved?: () => void;
}) {
  const isEdit = Boolean(bin);
  const { success, error: toastError } = useToast();

  const [areaId, setAreaId] = useState<string>('');
  const [orgId, setOrgId] = useState<string>('');
  const [wasteType, setWasteType] = useState<WasteType>('plastic');
  const [capacityL, setCapacityL] = useState<number>(240);
  const [status, setStatus] = useState<'active' | 'maintenance' | 'retired'>('active');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const orgs = useMemo(() => getStore().organizations ?? [], [open]);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      if (bin) {
        setAreaId(bin.areaId ?? '');
        setOrgId(bin.orgId ?? '');
        setWasteType(bin.wasteType);
        setCapacityL(bin.capacityL);
        setStatus(bin.status);
        setNote(bin.note ?? '');
      } else {
        setAreaId(areas[0]?.id ?? '');
        setOrgId('');
        setWasteType('plastic');
        setCapacityL(240);
        setStatus('active');
        setNote('');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, bin, areas]);

  const codePreview = useMemo(
    () => (isEdit && bin ? bin.code : previewNextBinCode(areaId || null)),
    [isEdit, bin, areaId]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isEdit && bin) {
        await updateBin(bin.id, {
          areaId: areaId || null,
          orgId: orgId || null,
          wasteType,
          capacityL,
          status,
          note: note.trim() || undefined,
        });
        if (orgId && orgId !== bin.orgId) {
          emitPortalEvent(
            'bin.assigned',
            {
              binId: bin.id,
              binCode: bin.code,
              organizationId: orgId,
              assignedAt: new Date().toISOString(),
            },
            'admin'
          );
        }
        success('Bin updated', bin.code);
      } else {
        const created = await createBin({
          areaId: areaId || null,
          orgId: orgId || null,
          wasteType,
          capacityL,
          status,
          note: note.trim() || undefined,
        });
        if (orgId) {
          emitPortalEvent(
            'bin.assigned',
            {
              binId: created.id,
              binCode: created.code,
              organizationId: orgId,
              assignedAt: new Date().toISOString(),
            },
            'admin'
          );
        }
        success('Bin registered', created.code);
      }
      onSaved?.();
      onClose();
    } catch (err) {
      toastError('Could not save bin', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit ${bin?.code}` : 'Register Smart Bin'}
      subtitle="Assign bin stream type, capacity, and collection zone."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="bin-form" loading={submitting}>
            {isEdit ? 'Save changes' : 'Register Bin'}
          </Button>
        </>
      }
    >
      <form id="bin-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] px-4 py-3 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D9188]">
            {isEdit ? 'Bin Code' : 'Generated Bin Code Preview'}
          </p>
          <p className="mt-0.5 font-mono text-[15px] font-bold text-[#0E7A4F] dark:text-[#6EE7B7]">
            {codePreview}
          </p>
        </div>

        <Select
          label="Assigned Bin Area"
          placeholder="Unassigned"
          value={areaId}
          onChange={(e) => setAreaId(e.target.value)}
          options={areas.map((a) => ({
            value: a.id,
            label: `${a.name} (${DISTRICT_MAP[a.districtId]?.name ?? a.districtId})`,
          }))}
        />

        <Select
          label="Assigned Organization (Optional)"
          placeholder="None — Municipal public bin"
          value={orgId}
          onChange={(e) => setOrgId(e.target.value)}
          options={[
            { value: '', label: 'None — Municipal public bin' },
            ...orgs.map((o) => ({
              value: o.id,
              label: `${o.name} (${o.sector})`,
            })),
          ]}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Waste type"
            value={wasteType}
            onChange={(e) => setWasteType(e.target.value as WasteType)}
            options={ALL_WASTE_TYPES.map((w) => ({
              value: w,
              label: WASTE_TYPE_CONFIG[w].label,
            }))}
          />
          <Select
            label="Capacity"
            value={String(capacityL)}
            onChange={(e) => setCapacityL(Number(e.target.value))}
            options={BIN_CAPACITIES_L.map((c) => ({
              value: String(c),
              label: `${c} L`,
            }))}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as Bin['status'])}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'maintenance', label: 'Maintenance' },
              { value: 'retired', label: 'Retired' },
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
            Placement note
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Gate entrance, sensor model, or collection bay note..."
            className="w-full rounded-lg border border-[#E5ECE8] bg-white px-3 py-2 text-[13px] focus:border-[#0E7A4F] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#0D211A]"
          />
        </div>
      </form>
    </Dialog>
  );
}


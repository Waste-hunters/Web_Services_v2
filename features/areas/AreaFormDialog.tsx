'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { BinArea } from '@/types/admin';
import { RWANDA_DISTRICTS } from '@/lib/constants/admin';
import { createArea, updateArea } from '@/lib/api/areas';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { RwandaMapPanel } from '@/components/maps/RwandaMapPanel';
import { useToast } from '@/providers/ToastProvider';

export function AreaFormDialog({
  open,
  onClose,
  area,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  area?: BinArea | null;
  onSaved?: () => void;
}) {
  const isEdit = Boolean(area);
  const { success, error: toastError } = useToast();

  const [name, setName] = useState('');
  const [districtId, setDistrictId] = useState(RWANDA_DISTRICTS[0].id);
  const [sector, setSector] = useState(RWANDA_DISTRICTS[0].sectors[0]);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState<string>('-1.9441');
  const [lng, setLng] = useState<string>('30.0619');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedDistrict = useMemo(
    () => RWANDA_DISTRICTS.find((d) => d.id === districtId) ?? RWANDA_DISTRICTS[0],
    [districtId]
  );

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      if (area) {
        setName(area.name);
        setDistrictId(area.districtId);
        setSector(area.sector);
        setStatus(area.status);
        setDescription(area.description ?? '');
        setLat(String(area.lat ?? RWANDA_DISTRICTS[0].lat));
        setLng(String(area.lng ?? RWANDA_DISTRICTS[0].lng));
      } else {
        const def = RWANDA_DISTRICTS[0];
        setName('');
        setDistrictId(def.id);
        setSector(def.sectors[0]);
        setStatus('active');
        setDescription('');
        setLat(String(def.lat));
        setLng(String(def.lng));
      }
      setErrors({});
    });
    return () => {
      cancelled = true;
    };
  }, [open, area]);

  useEffect(() => {
    if (selectedDistrict && !selectedDistrict.sectors.includes(sector)) {
      let cancelled = false;
      Promise.resolve().then(() => {
        if (cancelled) return;
        setSector(selectedDistrict.sectors[0] ?? '');
        if (!isEdit) {
          setLat(String(selectedDistrict.lat));
          setLng(String(selectedDistrict.lng));
        }
      });
      return () => {
        cancelled = true;
      };
    }
    return undefined;
  }, [selectedDistrict, sector, isEdit]);

  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  const validCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Area name is required.';
    if (!districtId) next.districtId = 'Select a district.';
    if (!sector) next.sector = 'Select a sector.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      if (isEdit && area) {
        await updateArea(area.id, {
          name: name.trim(),
          districtId,
          sector,
          status,
          description: description.trim() || undefined,
          lat: validCoords ? parsedLat : undefined,
          lng: validCoords ? parsedLng : undefined,
        });
        success('Bin area updated', name.trim());
      } else {
        await createArea({
          name: name.trim(),
          districtId,
          sector,
          status,
          description: description.trim() || undefined,
          lat: validCoords ? parsedLat : undefined,
          lng: validCoords ? parsedLng : undefined,
        });
        success('Bin area created', name.trim());
      }
      onSaved?.();
      onClose();
    } catch (err) {
      toastError('Could not save bin area', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit ${area?.name}` : 'Create Bin Area'}
      subtitle="Define a designated waste collection zone and pin its coordinates."
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="area-form" loading={submitting}>
            {isEdit ? 'Save changes' : 'Create Area'}
          </Button>
        </>
      }
    >
      <form id="area-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Area name"
            required
            placeholder="e.g. Kimironko Central Market Zone"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="District"
            required
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            options={RWANDA_DISTRICTS.map((d) => ({ value: d.id, label: d.name }))}
          />
          <Select
            label="Sector"
            required
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            options={selectedDistrict.sectors.map((s) => ({ value: s, label: s }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} />
          <Input label="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} />
        </div>

        <RwandaMapPanel
          markers={[]}
          height={220}
          interactivePicker
          pickerValue={validCoords ? { lat: parsedLat, lng: parsedLng } : { lat: selectedDistrict.lat, lng: selectedDistrict.lng }}
          onPickCoordinate={(coords) => {
            setLat(String(coords.lat));
            setLng(String(coords.lng));
          }}
        />

        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
            Notes / landmarks
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Access notes for collection trucks or landmark details..."
            className="w-full rounded-lg border border-[#E5ECE8] bg-white px-3 py-2 text-[13px] focus:border-[#0E7A4F] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#0D211A]"
          />
        </div>
      </form>
    </Dialog>
  );
}


'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { User, UserStatus } from '@/types/admin';
import { RWANDA_DISTRICTS } from '@/lib/constants/admin';
import { formatPhoneRwanda } from '@/lib/utils';
import { updateUser } from '@/lib/api/users';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/providers/ToastProvider';

export function EditUserDialog({
  open,
  onClose,
  user,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  user: User | null;
  onSaved?: () => void;
}) {
  const { success, error: toastError } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [sector, setSector] = useState('');
  const [status, setStatus] = useState<UserStatus>('active');
  const [submitting, setSubmitting] = useState(false);

  const selectedDistrict = useMemo(
    () => RWANDA_DISTRICTS.find((d) => d.id === districtId),
    [districtId]
  );

  useEffect(() => {
    if (!open || !user) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setName(user.name);
      setPhone(user.phone);
      setDistrictId(user.districtId ?? '');
      setSector(user.sector ?? '');
      setStatus(user.status);
    });
    return () => {
      cancelled = true;
    };
  }, [open, user]);

  useEffect(() => {
    if (selectedDistrict && sector && !selectedDistrict.sectors.includes(sector)) {
      let cancelled = false;
      Promise.resolve().then(() => {
        if (!cancelled) setSector(selectedDistrict.sectors[0] ?? '');
      });
      return () => {
        cancelled = true;
      };
    }
    return undefined;
  }, [selectedDistrict, sector]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || name.trim().length < 2) return;
    setSubmitting(true);
    try {
      await updateUser(user.id, {
        name: name.trim(),
        phone: formatPhoneRwanda(phone),
        districtId: districtId || undefined,
        sector: sector || undefined,
        status,
      });
      success('User updated', name.trim());
      onSaved?.();
      onClose();
    } catch (err) {
      toastError('Update failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={user ? `Edit ${user.name}` : 'Edit user'}
      subtitle={user?.email}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="edit-user-form" loading={submitting}>
            Save changes
          </Button>
        </>
      }
    >
      <form id="edit-user-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <Input label="Full name" required value={name} onChange={(e) => setName(e.target.value)} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Select
            label="Account status"
            value={status}
            onChange={(e) => setStatus(e.target.value as UserStatus)}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'suspended', label: 'Suspended' },
            ]}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="District"
            placeholder="None assigned"
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            options={RWANDA_DISTRICTS.map((d) => ({ value: d.id, label: d.name }))}
          />
          <Select
            label="Sector"
            placeholder="None"
            disabled={!selectedDistrict}
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            options={(selectedDistrict?.sectors ?? []).map((s) => ({ value: s, label: s }))}
          />
        </div>
      </form>
    </Dialog>
  );
}


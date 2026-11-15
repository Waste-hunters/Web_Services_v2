'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { RWANDA_DISTRICTS } from '@/lib/constants/admin';
import { generatePassword, formatPhoneRwanda } from '@/lib/utils';
import { createDistrictUser } from '@/lib/api/users';
import { getStore } from '@/lib/mock/store';
import { useToast } from '@/providers/ToastProvider';
import { CredentialsDialog } from './CredentialsDialog';

export function AddUserDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}) {
  const { success, error: toastError } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+250 788 ');
  const [districtId, setDistrictId] = useState(RWANDA_DISTRICTS[0]?.id ?? 'dist-gasabo');
  const [sector, setSector] = useState(RWANDA_DISTRICTS[0]?.sectors[0] ?? 'Kimironko');
  const [password, setPassword] = useState('');
  const [mustChangePassword, setMustChangePassword] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [credentials, setCredentials] = useState<{ email: string; password: string } | null>(null);

  const selectedDistrict = useMemo(
    () => RWANDA_DISTRICTS.find((d) => d.id === districtId) ?? RWANDA_DISTRICTS[0],
    [districtId]
  );

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      const len = getStore().settings.security.generatedPasswordLength || 12;
      setName('');
      setEmail('');
      setPhone('+250 788 ');
      setDistrictId(RWANDA_DISTRICTS[0].id);
      setSector(RWANDA_DISTRICTS[0].sectors[0]);
      setPassword(generatePassword(len));
      setMustChangePassword(getStore().settings.security.requirePasswordChangeFirstLogin);
      setErrors({});
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (selectedDistrict && !selectedDistrict.sectors.includes(sector)) {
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

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!/^\+?250\s?7[2389]\d[\s\d]{5,8}$/.test(phone.trim())) {
      next.phone = 'Enter a valid Rwandan phone number (e.g. +250 788 123 456).';
    }
    if (!districtId) next.districtId = 'Select a district.';
    if (!sector) next.sector = 'Select a sector.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await createDistrictUser({
        name: name.trim(),
        email: email.trim(),
        phone: formatPhoneRwanda(phone),
        districtId,
        sector,
        password,
        mustChangePassword,
      });
      success('District user created', `${res.user.name} added to ${selectedDistrict.name}`);
      onCreated?.();
      onClose();
      setCredentials({ email: res.user.email, password: res.generatedPassword });
    } catch (err) {
      toastError('Could not create user', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const dirty = Boolean(name.trim() || email.trim());

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title="Create District User"
        subtitle="Provision a district portal administrator assigned to one of Rwanda's 30 districts."
        dirty={dirty}
        footer={
          <>
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="add-district-user-form" loading={submitting}>
              Create District User
            </Button>
          </>
        }
      >
        <form id="add-district-user-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <Input
            label="Full name"
            required
            placeholder="e.g. Alice Uwimana"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Email address"
              type="email"
              required
              placeholder="name@district.gov.rw"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <Input
              label="Phone number"
              required
              placeholder="+250 788 123 456"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={errors.phone}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="District"
              required
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              error={errors.districtId}
              options={RWANDA_DISTRICTS.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.province})`,
              }))}
            />
            <Select
              label="Sector"
              required
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              error={errors.sector}
              options={(selectedDistrict?.sectors ?? []).map((s) => ({ value: s, label: s }))}
            />
          </div>

          <Input
            label="Initial password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            rightAdornment={
              <button
                type="button"
                onClick={() => setPassword(generatePassword(12))}
                aria-label="Regenerate temporary password"
                className="rounded-md p-1 text-[#0E7A4F] hover:bg-[#E8F5EF] dark:text-[#6EE7B7]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            }
          />

          <div className="rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-3 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
            <Switch
              checked={mustChangePassword}
              onCheckedChange={setMustChangePassword}
              label="Require password change on first login"
              description="User will be routed to /auth/change-password upon signing in."
              size="sm"
            />
          </div>
        </form>
      </Dialog>

      <CredentialsDialog
        open={Boolean(credentials)}
        onClose={() => setCredentials(null)}
        email={credentials?.email ?? ''}
        password={credentials?.password ?? ''}
        mustChangePassword={mustChangePassword}
      />
    </>
  );
}


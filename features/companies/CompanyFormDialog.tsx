'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Company, WasteType } from '@/types/admin';
import { ALL_WASTE_TYPES, RWANDA_DISTRICTS, WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import { formatPhoneRwanda, generatePassword } from '@/lib/utils';
import { createCompany, updateCompany } from '@/lib/api/companies';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { MultiSelectChips } from '@/components/ui/MultiSelectChips';
import { Switch } from '@/components/ui/Switch';
import { useToast } from '@/providers/ToastProvider';
import { CredentialsDialog } from '@/features/users/CredentialsDialog';

export function CompanyFormDialog({
  open,
  onClose,
  company,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  company?: Company | null;
  onSaved?: () => void;
}) {
  const isEdit = Boolean(company);
  const { success, error: toastError } = useToast();

  const [name, setName] = useState('');
  const [registrationNo, setRegistrationNo] = useState('');
  const [tin, setTin] = useState('');
  const [description, setDescription] = useState('');
  const [districtId, setDistrictId] = useState(RWANDA_DISTRICTS[0].id);
  const [sector, setSector] = useState(RWANDA_DISTRICTS[0].sectors[0]);
  const [address, setAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('+250 788 ');
  const [wasteTypes, setWasteTypes] = useState<WasteType[]>(['plastic', 'organic']);
  const [password, setPassword] = useState('');
  const [mustChangePassword, setMustChangePassword] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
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
      if (company) {
        setName(company.name);
        setRegistrationNo(company.registrationNo);
        setTin(company.tin ?? '');
        setDescription(company.description ?? '');
        setDistrictId(company.districtId);
        setSector(company.sector);
        setAddress(company.address);
        setContactName(company.contactName);
        setContactEmail(company.contactEmail);
        setContactPhone(company.contactPhone);
        setWasteTypes(company.wasteTypes);
        setPassword('');
      } else {
        setName('');
        setRegistrationNo('RDB-WST-2026-');
        setTin('');
        setDescription('');
        setDistrictId(RWANDA_DISTRICTS[0].id);
        setSector(RWANDA_DISTRICTS[0].sectors[0]);
        setAddress('');
        setContactName('');
        setContactEmail('');
        setContactPhone('+250 788 ');
        setWasteTypes(['plastic', 'organic']);
        setPassword(generatePassword(12));
        setMustChangePassword(true);
      }
      setErrors({});
    });
    return () => {
      cancelled = true;
    };
  }, [open, company]);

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
    if (name.trim().length < 2) next.name = 'Company name is required.';
    if (registrationNo.trim().length < 4) next.registrationNo = 'Registration number is required.';
    if (contactName.trim().length < 2) next.contactName = 'Primary contact name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) next.contactEmail = 'Valid email required.';
    if (!contactPhone.trim()) next.contactPhone = 'Contact phone is required.';
    if (wasteTypes.length === 0) next.wasteTypes = 'Select at least one waste type.';
    if (!isEdit && password.length < 8) next.password = 'Password must be at least 8 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isEdit && company) {
        await updateCompany(company.id, {
          name: name.trim(),
          registrationNo: registrationNo.trim(),
          tin: tin.trim() || undefined,
          description: description.trim() || undefined,
          districtId,
          sector,
          address: address.trim(),
          contactName: contactName.trim(),
          contactEmail: contactEmail.trim(),
          contactPhone: formatPhoneRwanda(contactPhone),
          wasteTypes,
        });
        success('Company updated', name.trim());
        onSaved?.();
        onClose();
      } else {
        const res = await createCompany({
          name: name.trim(),
          registrationNo: registrationNo.trim(),
          tin: tin.trim() || undefined,
          description: description.trim() || undefined,
          districtId,
          sector,
          address: address.trim() || `${sector}, ${selectedDistrict.name}`,
          contactName: contactName.trim(),
          contactEmail: contactEmail.trim(),
          contactPhone: formatPhoneRwanda(contactPhone),
          wasteTypes,
          password,
          mustChangePassword,
        });
        success('Company registered', res.company.name);
        onSaved?.();
        onClose();
        setCredentials({ email: res.company.contactEmail, password: res.generatedPassword });
      }
    } catch (err) {
      toastError('Action failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title={isEdit ? `Edit ${company?.name}` : 'Create Waste Collection Company'}
        subtitle="Manage company registration details, operating district, and licensed waste streams."
        maxWidth="max-w-2xl"
        footer={
          <>
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="company-form" loading={submitting}>
              {isEdit ? 'Save changes' : 'Create Company'}
            </Button>
          </>
        }
      >
        <form id="company-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Company name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              placeholder="e.g. Kigali Clean Solutions Ltd"
            />
            <Input
              label="Registration number (RDB)"
              required
              value={registrationNo}
              onChange={(e) => setRegistrationNo(e.target.value)}
              error={errors.registrationNo}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="TIN number"
              value={tin}
              onChange={(e) => setTin(e.target.value)}
              placeholder="Optional 9-digit TIN"
            />
            <Select
              label="Primary district"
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

          <Input
            label="Street / office address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. KN 4 Ave, Kiyovu"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Contact person"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              error={errors.contactName}
            />
            <Input
              label="Contact email"
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              error={errors.contactEmail}
            />
            <Input
              label="Contact phone"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              error={errors.contactPhone}
            />
          </div>

          <MultiSelectChips
            label="Licensed waste types"
            value={wasteTypes}
            onChange={setWasteTypes}
            error={errors.wasteTypes}
            options={ALL_WASTE_TYPES.map((w) => ({
              value: w,
              label: WASTE_TYPE_CONFIG[w].label,
              color: WASTE_TYPE_CONFIG[w].color,
            }))}
          />

          <div className="space-y-1.5">
            <label className="block text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
              Operational summary
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Collection routes, fleet notes, or service contract scope..."
              className="w-full rounded-lg border border-[#E5ECE8] bg-white px-3 py-2 text-[13px] focus:border-[#0E7A4F] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#0D211A]"
            />
          </div>

          {!isEdit && (
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-3.5 sm:grid-cols-2 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
              <Input
                label="Portal account password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                rightAdornment={
                  <button
                    type="button"
                    onClick={() => setPassword(generatePassword(12))}
                    aria-label="Regenerate password"
                    className="rounded-md p-1 text-[#0E7A4F] hover:bg-[#E8F5EF]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                }
              />
              <div className="flex items-center">
                <Switch
                  checked={mustChangePassword}
                  onCheckedChange={setMustChangePassword}
                  label="Force password change on first login"
                  size="sm"
                />
              </div>
            </div>
          )}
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


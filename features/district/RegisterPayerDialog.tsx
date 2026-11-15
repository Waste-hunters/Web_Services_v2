'use client';

import React, { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { KIMIRONKO_ZONES } from '@/lib/constants/district';
import { importDistrictPayersCsv, registerDistrictPayer } from '@/lib/api/district/payers';
import { getStore } from '@/lib/mock/store';
import { useToast } from '@/providers/ToastProvider';
import type { KimironkoZone, PayerCategory, PayerType } from '@/types/district';

export function RegisterPayerDialog({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const toast = useToast();
  const [mode, setMode] = useState<'single' | 'csv'>('single');
  const [name, setName] = useState('');
  const [type, setType] = useState<PayerType>('resident');
  const [category, setCategory] = useState<PayerCategory>('Household');
  const [zone, setZone] = useState<KimironkoZone>('Bibare');
  const [phone, setPhone] = useState('+250 788 ');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [monthlyFeeRwf, setMonthlyFeeRwf] = useState('5000');
  const [linkedOrgId, setLinkedOrgId] = useState('');
  const [csvText, setCsvText] = useState(
    'Pacifique Niyonzima,resident,Household,Bibare,+250 788 123 456,KG 15 Ave Plot 88,5000\nKimironko Dental Care,business,Commercial,Kibagabaga,+250 788 654 321,KG 28 Ave Suite 4,40000'
  );
  const [saving, setSaving] = useState(false);

  const organizations = getStore().organizations ?? [];

  const handleTypeChange = (val: string) => {
    const nextType = val as PayerType;
    setType(nextType);
    if (nextType === 'resident') {
      setCategory('Household');
      setMonthlyFeeRwf('5000');
    } else {
      setCategory('Commercial');
      setMonthlyFeeRwf('35000');
    }
  };

  const handleSubmitSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await registerDistrictPayer({
        name,
        type,
        category,
        zone,
        phone,
        email: email || undefined,
        address,
        monthlyFeeRwf: Number(monthlyFeeRwf) || 5000,
        organizationId: type === 'business' && linkedOrgId ? linkedOrgId : undefined,
      });
      toast.success('Payer registered', `${created.name} (${created.code}) added to ${created.zone}.`);
      setName('');
      setAddress('');
      setEmail('');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error('Registration failed', err instanceof Error ? err.message : 'Unable to register payer.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const lines = csvText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const rows = lines.map((line) => {
        const [rName, rType, rCat, rZone, rPhone, rAddr, rFee] = line.split(',').map((s) => s.trim());
        const validZone = KIMIRONKO_ZONES.includes(rZone as KimironkoZone)
          ? (rZone as KimironkoZone)
          : 'Bibare';
        return {
          name: rName || 'Unnamed Payer',
          type: (rType === 'business' ? 'business' : 'resident') as PayerType,
          category: (['Household', 'Commercial', 'Hospitality', 'Institution'].includes(rCat)
            ? rCat
            : rType === 'business'
              ? 'Commercial'
              : 'Household') as PayerCategory,
          zone: validZone,
          phone: rPhone || '+250 788 000 000',
          address: rAddr || `${validZone} Cell, Kimironko`,
          monthlyFeeRwf: Number(rFee) || 5000,
        };
      });
      const res = await importDistrictPayersCsv(rows);
      toast.success('CSV import complete', `${res.imported} payers added to Kimironko Sector.`);
      onSuccess();
      onClose();
    } catch (err) {
      toast.error('Import failed', err instanceof Error ? err.message : 'Invalid CSV format.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Register waste payer"
      subtitle="Add a household or commercial account in Kimironko Sector"
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        <SegmentedControl
          value={mode}
          onChange={(v) => setMode(v as 'single' | 'csv')}
          options={[
            { value: 'single', label: 'Single account' },
            { value: 'csv', label: 'CSV batch import' },
          ]}
        />

        {mode === 'single' ? (
          <form onSubmit={handleSubmitSingle} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Full name / Business name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jean Claude Mugabo"
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Account type</label>
                <Select
                  ariaLabel="Account type"
                  value={type}
                  onChange={handleTypeChange}
                  options={[
                    { value: 'resident', label: 'Resident' },
                    { value: 'business', label: 'Business' },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Category</label>
                <Select
                  ariaLabel="Category"
                  value={category}
                  onChange={(v) => setCategory(v as PayerCategory)}
                  options={[
                    { value: 'Household', label: 'Household' },
                    { value: 'Commercial', label: 'Commercial' },
                    { value: 'Hospitality', label: 'Hospitality' },
                    { value: 'Institution', label: 'Institution' },
                  ]}
                />
              </div>
            </div>

            {type === 'business' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  Link to an organization account (optional)
                </label>
                <Select
                  ariaLabel="Link to organization account"
                  value={linkedOrgId}
                  onChange={setLinkedOrgId}
                  options={[
                    { value: '', label: 'None / Unlinked' },
                    ...organizations.map((o) => ({ value: o.id, label: `${o.name} (${o.sector})` })),
                  ]}
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Zone (Cell)</label>
                <Select
                  ariaLabel="Zone"
                  value={zone}
                  onChange={(v) => setZone(v as KimironkoZone)}
                  options={KIMIRONKO_ZONES.map((z) => ({ value: z, label: z }))}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  Monthly fee (RWF)
                </label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={monthlyFeeRwf}
                  onChange={(e) => setMonthlyFeeRwf(e.target.value)}
                  className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm tabular-nums text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Phone</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+250 788 123 456"
                  className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="billing@business.rw"
                  className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Street / Plot address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="KG 15 Ave, Plot 42"
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Register payer
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmitCsv} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                CSV rows (Name, type, category, zone, phone, address, monthlyFeeRwf)
              </label>
              <textarea
                rows={5}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] p-3 font-mono text-xs text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Import rows
              </Button>
            </div>
          </form>
        )}
      </div>
    </Dialog>
  );
}


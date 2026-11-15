'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { DISTRICT_MAP } from '@/lib/constants/admin';
import { COMPANY_SERVICE_DISTRICT_IDS, VEHICLE_TYPE_CONFIG } from '@/lib/constants/company';
import { createCompanyDriver, updateCompanyDriver } from '@/lib/api/company/drivers';
import { useToast } from '@/providers/ToastProvider';
import type { CompanyDriverProfile, VehicleType } from '@/types/company';

export function DriverFormDialog({
  open,
  driver,
  onClose,
  onSaved,
}: {
  open: boolean;
  driver?: CompanyDriverProfile | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { success, error } = useToast();
  const isEdit = Boolean(driver);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+250 788 ');
  const [email, setEmail] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('RW-DL-');
  const [vehicleType, setVehicleType] = useState<VehicleType>('truck');
  const [vehiclePlate, setVehiclePlate] = useState('RAD ');
  const [vehicleCapacityKg, setVehicleCapacityKg] = useState(5000);
  const [assignedRegions, setAssignedRegions] = useState<string[]>(['dist-gasabo']);
  const [submitting, setSubmitting] = useState(false);

  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    email: string;
    password: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    Promise.resolve().then(() => {
      setCreatedCredentials(null);
      setCopied(false);
      if (driver) {
        setName(driver.name);
        setPhone(driver.phone);
        setEmail(driver.email);
        setLicenseNumber(driver.licenseNumber);
        setVehicleType(driver.vehicle.type);
        setVehiclePlate(driver.vehicle.plate);
        setVehicleCapacityKg(driver.vehicle.capacityKg);
        setAssignedRegions(driver.assignedRegions);
      } else {
        setName('');
        setPhone('+250 788 ');
        setEmail('');
        setLicenseNumber('RW-DL-2026-');
        setVehicleType('truck');
        setVehiclePlate('RAE ');
        setVehicleCapacityKg(5000);
        setAssignedRegions(['dist-gasabo', 'dist-kicukiro']);
      }
    });
  }, [open, driver]);

  const toggleRegion = (distId: string) => {
    setAssignedRegions((prev) =>
      prev.includes(distId) ? prev.filter((id) => id !== distId) : [...prev, distId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name,
        phone,
        email,
        licenseNumber,
        vehicleType,
        vehiclePlate,
        vehicleCapacityKg: Number(vehicleCapacityKg) || 1500,
        assignedRegions,
      };

      if (isEdit && driver) {
        await updateCompanyDriver(driver.id, payload);
        success('Driver updated', `${name} details saved.`);
        onSaved();
        onClose();
      } else {
        const res = await createCompanyDriver(payload);
        setCreatedCredentials({
          name: res.driver.name,
          email: res.driver.email,
          password: res.temporaryPassword,
        });
        success('Driver account created', `${res.driver.name} added to fleet.`);
        onSaved();
      }
    } catch (err) {
      error('Could not save driver', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyPassword = async () => {
    if (!createdCredentials) return;
    try {
      await navigator.clipboard.writeText(
        `Email: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard rejection
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={
        createdCredentials
          ? 'Driver Credentials Generated'
          : isEdit
            ? `Edit Driver · ${driver?.name}`
            : 'Add New Driver'
      }
      subtitle={
        createdCredentials
          ? 'Share this one-time temporary password with the driver before closing.'
          : 'Creates or updates a Driver profile and fleet assignment.'
      }
      maxWidth="max-w-2xl"
    >
      {createdCredentials ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <p className="text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              {createdCredentials.name}
            </p>
            <div className="mt-2 space-y-1.5 text-[12.5px]">
              <p className="text-[#475E54] dark:text-[#A4B8AF]">
                Login Email: <strong className="text-[#102A22] dark:text-[#E8F1ED]">{createdCredentials.email}</strong>
              </p>
              <div className="flex items-center justify-between rounded-lg border border-[#E5ECE8] bg-white px-3 py-2 dark:border-[#1E3A2F] dark:bg-[#081510]">
                <code className="text-[13.5px] font-bold tracking-wider text-[#01402E] dark:text-[#6EE7B7]">
                  {createdCredentials.password}
                </code>
                <Button type="button" variant="outline" size="sm" onClick={handleCopyPassword}>
                  {copied ? <Check className="mr-1 h-3.5 w-3.5" /> : <Copy className="mr-1 h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <Button variant="primary" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Full Name
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jean Claude Habimana"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Phone (+250)
              </label>
              <Input
                value={phone}
                onChange={(e) => {
                  const val = e.target.value.startsWith('+250') ? e.target.value : `+250 ${e.target.value.replace(/^\+?250\s*/, '')}`;
                  setPhone(val);
                }}
                placeholder="+250 788 123 456"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="driver@wastrica.rw"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Driver License Number
              </label>
              <Input
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Vehicle Type
              </label>
              <Select
                aria-label="Vehicle Type"
                value={vehicleType}
                options={Object.entries(VEHICLE_TYPE_CONFIG).map(([key, cfg]) => ({
                  value: key,
                  label: cfg.label,
                }))}
                onChange={(e) => {
                  const next = e.target.value as VehicleType;
                  setVehicleType(next);
                  setVehicleCapacityKg(VEHICLE_TYPE_CONFIG[next].defaultCapacityKg);
                }}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Vehicle Plate
              </label>
              <Input
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(e.target.value.toUpperCase())}
                placeholder="RAE 412 C"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Capacity (kg)
              </label>
              <Input
                type="number"
                min={100}
                max={15000}
                value={vehicleCapacityKg}
                onChange={(e) => setVehicleCapacityKg(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Assigned Service Regions
            </p>
            <div className="flex flex-wrap gap-2">
              {COMPANY_SERVICE_DISTRICT_IDS.map((distId) => {
                const checked = assignedRegions.includes(distId);
                const label = DISTRICT_MAP[distId]?.name ?? distId;
                return (
                  <label
                    key={distId}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5ECE8] px-3 py-1.5 text-[12.5px] dark:border-[#1E3A2F]"
                  >
                    <Checkbox
                      checked={checked}
                      ariaLabel={`Assign ${label}`}
                      onCheckedChange={() => toggleRegion(distId)}
                    />
                    <span>{label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {!isEdit && (
            <div className="flex items-center gap-2 rounded-lg bg-[#F7FAF8] px-3 py-2 text-[12px] text-[#475E54] dark:bg-[#081510] dark:text-[#A4B8AF]">
              <RefreshCw className="h-3.5 w-3.5 text-[#01402E] dark:text-[#6EE7B7]" />
              A 12-character temporary password will be generated upon creation.
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-[#E5ECE8] pt-3 dark:border-[#1E3A2F]">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting || assignedRegions.length === 0}
              loading={submitting}
            >
              {isEdit ? 'Save changes' : 'Create driver'}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, Camera, MapPin, Phone, Truck, User } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Timeline } from '@/components/ui/Timeline';
import { DriverSelect } from '@/components/ui/DriverSelect';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DISTRICT_MAP, WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import { COLLECTION_STATUS_CONFIG } from '@/lib/constants/company';
import {
  assignDriverToCollection,
  rescheduleCollection,
  updateCollectionStatus,
} from '@/lib/api/company/collections';
import { getStore } from '@/lib/mock/store';
import { useToast } from '@/providers/ToastProvider';
import type { CompanyCollection, CompanyDriverProfile } from '@/types/company';

export function CollectionDrawer({
  collection,
  drivers,
  readOnly = false,
  canSchedule = true,
  onClose,
  onChanged,
}: {
  collection: CompanyCollection | null;
  drivers: CompanyDriverProfile[];
  readOnly?: boolean;
  canSchedule?: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const { toast, success, error } = useToast();
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('11:00');
  const [busy, setBusy] = useState(false);

  if (!collection) return null;

  const cfg = COLLECTION_STATUS_CONFIG[collection.status];
  const assignedDriver = collection.driverId
    ? drivers.find((d) => d.id === collection.driverId)
    : undefined;
  const districtName = DISTRICT_MAP[collection.districtId]?.name ?? collection.districtId;

  const handleAssign = async (driverId: string) => {
    try {
      const res = await assignDriverToCollection(collection.id, driverId);
      const picked = drivers.find((d) => d.id === driverId);
      onChanged();
      toast({
        variant: 'success',
        title: `Assigned ${picked?.name ?? 'driver'} to ${collection.code}`,
        description: collection.areaName,
        actionLabel: 'Undo',
        onAction: () => {
          void assignDriverToCollection(collection.id, res.previousDriverId).then(onChanged);
        },
      });
    } catch (err) {
      error('Assignment failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await rescheduleCollection(
        collection.id,
        newDate || collection.scheduledDate,
        newStart,
        newEnd
      );
      success('Collection rescheduled', `${collection.code} moved to ${newDate || collection.scheduledDate}`);
      setRescheduleOpen(false);
      onChanged();
    } catch (err) {
      error('Reschedule failed', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleMarkComplete = async () => {
    setBusy(true);
    try {
      await updateCollectionStatus(collection.id, 'completed');
      success('Collection completed', `${collection.code} marked completed.`);
      onChanged();
    } catch (err) {
      error('Update failed', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleCancelCollection = async () => {
    setBusy(true);
    try {
      await updateCollectionStatus(collection.id, 'cancelled', 'Cancelled by Company Dispatcher');
      success('Collection cancelled', `${collection.code} has been cancelled.`);
      setCancelConfirmOpen(false);
      onChanged();
      onClose();
    } catch (err) {
      error('Cancel failed', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Drawer
        open={Boolean(collection)}
        onClose={onClose}
        title={`${collection.code} · ${collection.areaName}`}
        subtitle={`${districtName} · ${collection.scheduledDate} (${collection.windowStart}–${collection.windowEnd})`}
        widthClass="max-w-[520px]"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {!readOnly && canSchedule && collection.status !== 'completed' && collection.status !== 'cancelled' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setNewDate(collection.scheduledDate);
                    setNewStart(collection.windowStart);
                    setNewEnd(collection.windowEnd);
                    setRescheduleOpen((v) => !v);
                  }}
                >
                  <Calendar className="mr-1.5 h-3.5 w-3.5" />
                  Reschedule
                </Button>
              )}
              {!readOnly && collection.status !== 'completed' && collection.status !== 'cancelled' && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setCancelConfirmOpen(true)}
                >
                  Cancel pickup
                </Button>
              )}
            </div>
            {!readOnly && collection.status === 'in_progress' && (
              <Button variant="primary" size="sm" loading={busy} onClick={handleMarkComplete}>
                Mark completed
              </Button>
            )}
          </div>
        }
      >
        <div className="space-y-5">
          {/* Status bar */}
          <div className="flex items-center justify-between rounded-xl border border-[#E5ECE8] bg-[#F7FAF8] p-3 dark:border-[#1E3A2F] dark:bg-[#081510]">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold"
                style={{ backgroundColor: `${cfg.color}18`, color: cfg.color }}
              >
                {cfg.label}
              </span>
              {collection.priority === 'high' && <Badge tone="red">High Priority</Badge>}
            </div>
            <span className="text-[12.5px] font-semibold text-[#102A22] tabular-nums dark:text-[#E8F1ED]">
              {collection.status === 'completed'
                ? `${collection.collectedKg} kg collected`
                : `~${collection.estimatedKg} kg est.`}
            </span>
          </div>

          {rescheduleOpen && (
            <form
              onSubmit={handleReschedule}
              className="space-y-3 rounded-xl border border-[#01402E]/30 bg-[#F7FAF8] p-3.5 dark:border-[#1E3A2F] dark:bg-[#081510]"
            >
              <p className="text-[12.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                New pickup window
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
                <Input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} />
                <Input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setRescheduleOpen(false)}>
                  Close
                </Button>
                <Button type="submit" variant="primary" size="sm" loading={busy}>
                  Apply
                </Button>
              </div>
            </form>
          )}

          {/* Pickup site card */}
          {(() => {
            const isOrg = (() => {
              try {
                const store = getStore();
                const payer = store.districtPayers?.find(
                  (p) =>
                    p.phone === collection.contactPhone ||
                    p.name.toLowerCase() === collection.contactPerson.toLowerCase() ||
                    collection.notes?.toLowerCase().includes('umutuzo') ||
                    collection.address.toLowerCase().includes('umutuzo')
                );
                return (
                  Boolean(payer?.organizationId) ||
                  collection.address.toLowerCase().includes('umutuzo') ||
                  collection.notes?.toLowerCase().includes('hotel')
                );
              } catch {
                return false;
              }
            })();

            return (
              <div className="rounded-xl border border-[#E5ECE8] p-4 dark:border-[#1E3A2F]">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
                    Pickup Location
                  </h3>
                  {isOrg && (
                    <Badge tone="green" size="sm">
                      Organization
                    </Badge>
                  )}
                </div>
                <p className="flex items-start gap-2 text-[13.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#01402E] dark:text-[#6EE7B7]" />
                  {collection.address} ({collection.sector}, {districtName})
                </p>
                <div className="mt-2 flex flex-wrap gap-4 text-[12.5px] text-[#475E54] dark:text-[#A4B8AF]">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-[#7D9188]" />
                    {collection.contactPerson}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#7D9188]" />
                    {collection.contactPhone}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Driver assignment */}
          <div className="rounded-xl border border-[#E5ECE8] p-4 dark:border-[#1E3A2F]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
                  Assigned Driver &amp; Vehicle
                </h3>
                {assignedDriver ? (
                  <div className="mt-1.5">
                    <Link
                      href={`/company/drivers/${assignedDriver.id}`}
                      className="text-[14px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                    >
                      {assignedDriver.name}
                    </Link>
                    <p className="flex items-center gap-1.5 text-[12px] text-[#7D9188]">
                      <Truck className="h-3.5 w-3.5" />
                      {assignedDriver.vehicle.plate} ({assignedDriver.vehicle.type})
                    </p>
                  </div>
                ) : (
                  <p className="mt-1 text-[13px] font-medium text-[#D97706]">
                    No driver assigned yet
                  </p>
                )}
              </div>

              {!readOnly && collection.status !== 'completed' && collection.status !== 'cancelled' && (
                <DriverSelect
                  drivers={drivers}
                  value={collection.driverId}
                  targetLat={collection.lat}
                  targetLng={collection.lng}
                  placeholder={assignedDriver ? 'Reassign' : 'Assign'}
                  onSelect={handleAssign}
                />
              )}
            </div>
          </div>

          {/* Bins table */}
          <div className="overflow-hidden rounded-xl border border-[#E5ECE8] dark:border-[#1E3A2F]">
            <div className="border-b border-[#E5ECE8] bg-[#F7FAF8] px-4 py-2.5 text-[12px] font-semibold uppercase tracking-wider text-[#7D9188] dark:border-[#1E3A2F] dark:bg-[#081510]">
              Bins ({collection.bins.length})
            </div>
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[#F0F5F2] text-[#7D9188] dark:border-[#173127]">
                <tr>
                  <th className="px-4 py-2 font-medium">Bin Code</th>
                  <th className="px-4 py-2 font-medium">Waste</th>
                  <th className="px-4 py-2 font-medium">Fill</th>
                  <th className="px-4 py-2 text-right font-medium">Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F5F2] dark:divide-[#173127]">
                {collection.bins.map((b) => (
                  <tr key={b.binId}>
                    <td className="px-4 py-2 font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      {b.code}
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className="rounded px-1.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: `${WASTE_TYPE_CONFIG[b.wasteType].color}18`,
                          color: WASTE_TYPE_CONFIG[b.wasteType].color,
                        }}
                      >
                        {WASTE_TYPE_CONFIG[b.wasteType].label}
                      </span>
                    </td>
                    <td className="px-4 py-2 tabular-nums">{b.fillAtSchedule}%</td>
                    <td className="px-4 py-2 text-right tabular-nums">
                      {b.collectedKg > 0 ? `${b.collectedKg} kg` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Timeline */}
          <div className="rounded-xl border border-[#E5ECE8] p-4 dark:border-[#1E3A2F]">
            <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
              Collection Timeline
            </h3>
            <Timeline items={collection.timeline} />
          </div>

          {/* Proof & notes */}
          <div className="rounded-xl border border-[#E5ECE8] p-4 dark:border-[#1E3A2F]">
            <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
              Proof &amp; Driver Notes
            </h3>
            {collection.proofPhotos.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {collection.proofPhotos.map((label) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 rounded-lg border border-[#E5ECE8] bg-[#F7FAF8] p-2.5 text-[12px] text-[#475E54] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#A4B8AF]"
                  >
                    <Camera className="h-4 w-4 text-[#01402E] dark:text-[#6EE7B7]" />
                    <span className="truncate">{label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[12px] text-[#7D9188]">No photo proof uploaded yet.</p>
            )}
            {collection.notes && (
              <p className="mt-2.5 text-[12.5px] text-[#475E54] dark:text-[#A4B8AF]">
                {collection.notes}
              </p>
            )}
          </div>
        </div>
      </Drawer>

      <ConfirmDialog
        open={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        onConfirm={handleCancelCollection}
        title={`Cancel ${collection.code}?`}
        description={`This will cancel scheduled pickup at ${collection.areaName} (${collection.scheduledDate}).`}
        confirmLabel="Cancel collection"
        tone="danger"
        loading={busy}
      />
    </>
  );
}

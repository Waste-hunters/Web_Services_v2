'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Link2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { useMockQuery } from '@/providers/QueryProvider';
import { subscribeStore } from '@/lib/mock/store';
import { subscribePortalEvent } from '@/lib/events/bus';
import {
  linkPayerToCollection,
  listDistrictCollections,
  updateDistrictCollectionStatus,
  verifyCollectionPayment,
} from '@/lib/api/district/collections';
import { listDistrictPayers } from '@/lib/api/district/payers';
import {
  COLLECTION_VERIFICATION_CONFIG,
  DISTRICT_COLLECTION_STATUS_CONFIG,
  KIMIRONKO_ZONES,
} from '@/lib/constants/district';
import { useToast } from '@/providers/ToastProvider';
import type {
  CollectionVerificationStatus,
  DistrictCollectionLink,
  DistrictCollectionStatus,
  KimironkoZone,
} from '@/types/district';

export default function DistrictCollectionsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DistrictCollectionStatus | 'all'>('all');
  const [verificationFilter, setVerificationFilter] = useState<CollectionVerificationStatus | 'all'>('all');
  const [zoneFilter, setZoneFilter] = useState<KimironkoZone | 'all'>('all');
  const [activeCollection, setActiveCollection] = useState<DistrictCollectionLink | null>(null);
  const [linkPayerId, setLinkPayerId] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: collections, isLoading: loading, refetch } = useMockQuery(
    ['district', 'collections', search, statusFilter, verificationFilter, zoneFilter],
    () =>
      listDistrictCollections({
        search,
        status: statusFilter,
        verification: verificationFilter,
        zone: zoneFilter,
      })
  );

  const { data: payers } = useMockQuery(['district', 'payers-list'], () => listDistrictPayers());

  useEffect(() => {
    const unsubStore = subscribeStore(refetch);
    const unsubEvent = subscribePortalEvent('company:collection_status_changed', () => refetch());
    return () => {
      unsubStore();
      unsubEvent();
    };
  }, [refetch]);

  const stats = useMemo(() => {
    const list = collections ?? [];
    return {
      total: list.length,
      verified: list.filter((c) => c.paymentVerified === 'verified').length,
      held: list.filter((c) => c.paymentVerified === 'held' || c.status === 'blocked').length,
      completed: list.filter((c) => c.status === 'completed').length,
    };
  }, [collections]);

  const openDrawer = (col: DistrictCollectionLink) => {
    setActiveCollection(col);
    setLinkPayerId(col.payerId ?? payers?.[0]?.id ?? '');
  };

  const handleLinkPayer = async () => {
    if (!activeCollection || !linkPayerId) return;
    setSaving(true);
    try {
      const updated = await linkPayerToCollection(activeCollection.id, linkPayerId);
      setActiveCollection(updated);
      toast.success('Payer linked', `${updated.code} linked to ${updated.payerName}.`);
      refetch();
    } catch (err) {
      toast.error('Link failed', err instanceof Error ? err.message : 'Unable to link payer.');
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyPayment = async (col: DistrictCollectionLink) => {
    setSaving(true);
    try {
      const updated = await verifyCollectionPayment(col.id);
      if (activeCollection?.id === col.id) setActiveCollection(updated);
      toast.success('Payment verified', `${updated.code} cleared for collection.`);
      refetch();
    } catch (err) {
      toast.error('Verification blocked', err instanceof Error ? err.message : 'Cannot verify.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (
    col: DistrictCollectionLink,
    nextStatus: DistrictCollectionStatus
  ) => {
    setSaving(true);
    try {
      const updated = await updateDistrictCollectionStatus(col.id, nextStatus);
      if (activeCollection?.id === col.id) setActiveCollection(updated);
      toast.success('Status updated', `${updated.code} marked ${nextStatus.replace('_', ' ')}.`);
      refetch();
    } catch (err) {
      toast.error('Action blocked', err instanceof Error ? err.message : 'Cannot update status.');
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnDef<DistrictCollectionLink>[] = [
    {
      key: 'code',
      header: 'Collection',
      render: (c) => (
        <div>
          <p className="font-mono text-xs font-semibold text-[#102A22] dark:text-[#6EE7B7]">{c.code}</p>
          <p className="text-xs text-[#5F6F68] dark:text-[#A7B9B0]">
            {c.scheduledDate} · {c.windowStart}–{c.windowEnd}
          </p>
        </div>
      ),
    },
    {
      key: 'payer',
      header: 'Linked Payer',
      render: (c) =>
        c.payerId && c.payerName ? (
          <div>
            <Link
              href={`/district/payers/${c.payerId}`}
              onClick={(e) => e.stopPropagation()}
              className="font-medium text-[#102A22] hover:text-[#01402E] hover:underline dark:text-[#E8F1ED] dark:hover:text-[#6EE7B7]"
            >
              {c.payerName}
            </Link>
            <p className="text-xs text-[#5F6F68] dark:text-[#A7B9B0]">{c.zone}</p>
          </div>
        ) : (
          <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Unlinked ({c.zone})</span>
        ),
    },
    {
      key: 'driver',
      header: 'Driver & Load',
      render: (c) => (
        <div>
          <p className="text-sm font-medium text-[#102A22] dark:text-[#E8F1ED]">{c.driverName}</p>
          <p className="text-xs tabular-nums text-[#5F6F68] dark:text-[#A7B9B0]">
            {c.collectedKg > 0 ? `${c.collectedKg} kg collected` : `Est. ${c.estimatedKg} kg`}
          </p>
        </div>
      ),
    },
    {
      key: 'verification',
      header: 'Payment Gate',
      render: (c) => {
        const cfg = COLLECTION_VERIFICATION_CONFIG[c.paymentVerified];
        return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => {
        const cfg = DISTRICT_COLLECTION_STATUS_CONFIG[c.status];
        return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            openDrawer(c);
          }}
        >
          Manage
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Collections Tracking"
        description="Link scheduled pickups to payers, enforce payment verification, and sync completion with Company dispatch."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="District Pickups"
          value={stats.total}
          icon={Truck}
          sublabel="Synced with Kigali Green Collect"
        />
        <AdminStatCard
          label="Payment Verified"
          value={stats.verified}
          icon={ShieldCheck}
          sublabel="Cleared for collection"
        />
        <AdminStatCard
          label="Held / Blocked"
          value={stats.held}
          icon={ShieldAlert}
          sublabel="Overdue holds enforced"
        />
        <AdminStatCard
          label="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          sublabel="Verified & weighed"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D9188]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search collection code, payer, driver..."
            className="h-8.5 w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] pl-8 pr-3 text-[12.5px] text-[#102A22] placeholder:text-[#7D9188] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED] dark:placeholder:text-[#748E82] dark:focus:border-[#10B981] dark:focus:bg-[#081510]"
          />
        </div>
        <div className="w-40">
          <Select
            ariaLabel="Filter by zone"
            value={zoneFilter}
            onChange={(v) => setZoneFilter(v as KimironkoZone | 'all')}
            options={[
              { value: 'all', label: 'All zones' },
              ...KIMIRONKO_ZONES.map((z) => ({ value: z, label: z })),
            ]}
          />
        </div>
        <div className="w-44">
          <Select
            ariaLabel="Filter by verification"
            value={verificationFilter}
            onChange={(v) => setVerificationFilter(v as CollectionVerificationStatus | 'all')}
            options={[
              { value: 'all', label: 'All verification' },
              { value: 'verified', label: 'Payment verified' },
              { value: 'unverified', label: 'Needs check' },
              { value: 'held', label: 'Held (Overdue)' },
            ]}
          />
        </div>
        <div className="w-36">
          <Select
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as DistrictCollectionStatus | 'all')}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'pending', label: 'Pending' },
              { value: 'in_progress', label: 'In progress' },
              { value: 'completed', label: 'Completed' },
              { value: 'blocked', label: 'Blocked' },
            ]}
          />
        </div>
      </div>

      <DataTable
        data={collections ?? []}
        columns={columns}
        rowKey={(c) => c.id}
        loading={loading}
        onRowClick={openDrawer}
        emptyState={
          <EmptyState
            title="No collections match filters"
            description="Adjust filters to view Kimironko sector pickups."
          />
        }
      />

      <Drawer
        open={Boolean(activeCollection)}
        onClose={() => setActiveCollection(null)}
        title={activeCollection ? `Collection ${activeCollection.code}` : 'Collection'}
        subtitle={
          activeCollection
            ? `${activeCollection.zone} · ${activeCollection.scheduledDate} (${activeCollection.windowStart}–${activeCollection.windowEnd})`
            : undefined
        }
      >
        {activeCollection && (
          <div className="space-y-6">
            <div className="rounded-xl border border-[#E6ECE9] bg-[#F7F9F8] p-4 space-y-2.5 text-sm dark:border-[#1E3A2F] dark:bg-[#081510]">
              <div className="flex items-center justify-between">
                <span className="text-[#7D9188]">Payment Gate</span>
                <Badge tone={COLLECTION_VERIFICATION_CONFIG[activeCollection.paymentVerified].tone}>
                  {COLLECTION_VERIFICATION_CONFIG[activeCollection.paymentVerified].label}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#7D9188]">Pickup Status</span>
                <Badge tone={DISTRICT_COLLECTION_STATUS_CONFIG[activeCollection.status].tone}>
                  {DISTRICT_COLLECTION_STATUS_CONFIG[activeCollection.status].label}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#7D9188]">Driver</span>
                <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{activeCollection.driverName}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#7D9188]">
                Link to Sector Payer
              </label>
              <Select
                ariaLabel="Select payer to link"
                value={linkPayerId}
                onChange={setLinkPayerId}
                options={(payers ?? []).map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.zone} · ${p.paymentStatus})`,
                }))}
              />
              <Button
                variant="secondary"
                className="w-full"
                loading={saving}
                onClick={handleLinkPayer}
              >
                <Link2 className="h-4 w-4" />
                Save payer link
              </Button>
            </div>

            <div className="space-y-2.5 border-t border-[#E6ECE9] pt-4 dark:border-[#1E3A2F]">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7D9188]">
                Verification & Dispatch Actions
              </p>
              <Button
                variant="secondary"
                className="w-full"
                loading={saving}
                disabled={activeCollection.paymentVerified === 'verified'}
                onClick={() => handleVerifyPayment(activeCollection)}
              >
                <ShieldCheck className="h-4 w-4" />
                Verify payment before pickup
              </Button>
              <Button
                className="w-full"
                loading={saving}
                disabled={activeCollection.status === 'completed'}
                onClick={() => handleStatusChange(activeCollection, 'completed')}
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark pickup completed
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

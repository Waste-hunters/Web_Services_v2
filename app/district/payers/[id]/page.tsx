'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CreditCard, Lock, Mail, Unlock } from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useMockQuery } from '@/providers/QueryProvider';
import { subscribeStore } from '@/lib/mock/store';
import { getDistrictPayerById, togglePayerHold } from '@/lib/api/district/payers';
import {
  COLLECTION_VERIFICATION_CONFIG,
  DISTRICT_COLLECTION_STATUS_CONFIG,
  PAYMENT_STATUS_CONFIG,
  formatRwf,
} from '@/lib/constants/district';
import { RecordPaymentDialog } from '@/features/district/RecordPaymentDialog';
import { SendReminderDialog } from '@/features/district/SendReminderDialog';
import { useToast } from '@/providers/ToastProvider';
import type { DistrictCollectionLink, DistrictPayment } from '@/types/district';

export default function DistrictPayerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const toast = useToast();
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);

  const { data, isLoading: loading, refetch } = useMockQuery(
    ['district', 'payer-detail', id],
    () => getDistrictPayerById(id)
  );

  useEffect(() => {
    const unsub = subscribeStore(refetch);
    return () => unsub();
  }, [refetch]);

  const payer = data?.payer ?? null;
  const payments = data?.payments ?? [];
  const collections = data?.collections ?? [];

  const handleToggleHold = async () => {
    if (!payer) return;
    try {
      await togglePayerHold(payer.id, !payer.holdActive);
      toast.success(
        payer.holdActive ? 'Hold lifted' : 'Collection hold applied',
        `${payer.name} updated.`
      );
      refetch();
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : 'Unable to update hold.');
    }
  };

  const paymentCols: ColumnDef<DistrictPayment>[] = [
    {
      key: 'receipt',
      header: 'Receipt',
      render: (p) => <span className="font-mono text-xs font-medium text-[#102A22] dark:text-[#E8F1ED]">{p.receiptNo}</span>,
    },
    {
      key: 'month',
      header: 'Cycle',
      render: (p) => <span className="text-[#102A22] dark:text-[#E8F1ED]">{p.monthLabel}</span>,
    },
    {
      key: 'method',
      header: 'Method',
      render: (p) => <Badge tone="neutral">{p.method}</Badge>,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (p) => <span className="font-semibold tabular-nums text-[#01402E] dark:text-[#6EE7B7]">{formatRwf(p.amountRwf)}</span>,
    },
    {
      key: 'date',
      header: 'Date',
      align: 'right',
      render: (p) => (
        <span className="text-xs text-[#7D9188] dark:text-[#9CB2A8]">
          {new Date(p.recordedAt).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      ),
    },
  ];

  const collectionCols: ColumnDef<DistrictCollectionLink>[] = [
    {
      key: 'code',
      header: 'Collection',
      render: (c) => <span className="font-mono text-xs font-medium text-[#102A22] dark:text-[#E8F1ED]">{c.code}</span>,
    },
    {
      key: 'date',
      header: 'Scheduled',
      render: (c) => (
        <span className="text-xs text-[#7D9188] dark:text-[#9CB2A8]">
          {c.scheduledDate} · {c.windowStart}–{c.windowEnd}
        </span>
      ),
    },
    {
      key: 'verification',
      header: 'Verification',
      render: (c) => (
        <Badge tone={COLLECTION_VERIFICATION_CONFIG[c.paymentVerified].tone}>
          {COLLECTION_VERIFICATION_CONFIG[c.paymentVerified].label}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => (
        <Badge tone={DISTRICT_COLLECTION_STATUS_CONFIG[c.status].tone}>
          {DISTRICT_COLLECTION_STATUS_CONFIG[c.status].label}
        </Badge>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!payer) {
    return (
      <EmptyState
        title="Payer account not found"
        description="This payer record may have been removed or the ID is invalid."
      />
    );
  }

  const statusCfg = PAYMENT_STATUS_CONFIG[payer.paymentStatus];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/district/payers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D9188] hover:text-[#01402E] dark:hover:text-[#6EE7B7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to payers
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(payer.organizationId || payer.id === 'pay-001') && (
          <Badge tone="green" className="font-semibold">
            Organization account · Umutuzo Grand Hotel
          </Badge>
        )}
      </div>

      <AdminPageHeader
        title={payer.name}
        description={`${payer.code} · ${payer.category} · ${payer.zone} Cell, Kimironko`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setReminderOpen(true)}>
              <Mail className="h-4 w-4" />
              Send reminder
            </Button>
            <Button variant="secondary" onClick={handleToggleHold}>
              {payer.holdActive ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              {payer.holdActive ? 'Lift hold' : 'Apply hold'}
            </Button>
            <Button onClick={() => setPaymentOpen(true)}>
              <CreditCard className="h-4 w-4" />
              Record payment
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] sm:grid-cols-2 lg:grid-cols-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div>
          <p className="text-xs font-semibold text-[#7D9188]">Account Status</p>
          <div className="mt-1.5 flex items-center gap-2">
            <Badge tone={statusCfg.tone}>{statusCfg.label}</Badge>
            {payer.holdActive && <Badge tone="red">Pickup Hold</Badge>}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-[#7D9188]">Monthly Fee</p>
          <p className="mt-1 font-[family-name:var(--font-outfit)] text-xl font-bold tabular-nums text-[#102A22] dark:text-[#E8F1ED]">
            {formatRwf(payer.monthlyFeeRwf)}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-[#7D9188]">Paid This Month</p>
          <p className="mt-1 font-[family-name:var(--font-outfit)] text-xl font-bold tabular-nums text-[#01402E] dark:text-[#6EE7B7]">
            {formatRwf(payer.paidThisMonthRwf)}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-[#7D9188]">Outstanding Balance</p>
          <p
            className={`mt-1 font-[family-name:var(--font-outfit)] text-xl font-bold tabular-nums ${
              payer.balanceRwf > 0 ? 'text-[#D97706]' : 'text-[#01402E] dark:text-[#6EE7B7]'
            }`}
          >
            {formatRwf(payer.balanceRwf)}
          </p>
        </div>
      </div>
        <div>
          <p className="text-xs text-slate-500">Remaining Balance</p>
          <p className="mt-1 font-[family-name:var(--font-outfit)] text-xl font-semibold tabular-nums text-slate-900">
            {formatRwf(payer.balanceRwf)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DataTable
          data={payments}
          columns={paymentCols}
          rowKey={(p) => p.id}
          headerBar={
            <h2 className="font-[family-name:var(--font-outfit)] text-base font-semibold text-slate-900">
              Payment History
            </h2>
          }
          emptyState={
            <EmptyState
              title="No payments recorded yet"
              description="Record a payment to generate a receipt."
            />
          }
        />

        <DataTable
          data={collections}
          columns={collectionCols}
          rowKey={(c) => c.id}
          headerBar={
            <h2 className="font-[family-name:var(--font-outfit)] text-base font-semibold text-slate-900">
              Linked Collections
            </h2>
          }
          emptyState={
            <EmptyState
              title="No linked collections"
              description="Link pickups to this payer in the Collections page."
            />
          }
        />
      </div>

      <RecordPaymentDialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        payers={[payer]}
        initialPayer={payer}
        onSuccess={refetch}
      />

      <SendReminderDialog
        open={reminderOpen}
        onClose={() => setReminderOpen(false)}
        targetPayers={[payer]}
        onSuccess={refetch}
      />
    </div>
  );
}


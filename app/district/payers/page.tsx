'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Download,
  Lock,
  Mail,
  Search,
  ShieldCheck,
  Unlock,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState } from '@/components/ui/EmptyState';
import { useMockQuery } from '@/providers/QueryProvider';
import { subscribeStore } from '@/lib/mock/store';
import {
  listDistrictPayers,
  listDistrictPayments,
  togglePayerHold,
} from '@/lib/api/district/payers';
import {
  KIMIRONKO_ZONES,
  PAYMENT_STATUS_CONFIG,
  formatRwf,
} from '@/lib/constants/district';
import { RegisterPayerDialog } from '@/features/district/RegisterPayerDialog';
import { RecordPaymentDialog } from '@/features/district/RecordPaymentDialog';
import { SendReminderDialog } from '@/features/district/SendReminderDialog';
import { useToast } from '@/providers/ToastProvider';
import type {
  DistrictPayer,
  DistrictPayment,
  KimironkoZone,
  PayerType,
  PaymentStatus,
} from '@/types/district';

export default function DistrictPayersPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<'payers' | 'payments' | 'zones'>('payers');
  const [viewMode, setViewMode] = useState<'table' | 'grouped'>('table');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<PayerType | 'all'>('all');
  const [zoneFilter, setZoneFilter] = useState<KimironkoZone | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [registerOpen, setRegisterOpen] = useState(false);
  const [paymentDialogPayer, setPaymentDialogPayer] = useState<DistrictPayer | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);

  const {
    data: payers,
    isLoading: loadingPayers,
    refetch: refetchPayers,
  } = useMockQuery(
    ['district', 'payers', search, typeFilter, zoneFilter, statusFilter],
    () =>
      listDistrictPayers({
        search,
        type: typeFilter,
        zone: zoneFilter,
        status: statusFilter,
      })
  );

  const {
    data: payments,
    isLoading: loadingPayments,
    refetch: refetchPayments,
  } = useMockQuery(['district', 'payments', search], () => listDistrictPayments(search));

  const refetchAll = () => {
    refetchPayers();
    refetchPayments();
  };

  useEffect(() => {
    const unsub = subscribeStore(refetchAll);
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const list = payers ?? [];
    const totalCollected = list.reduce((s, p) => s + p.paidThisMonthRwf, 0);
    const totalOutstanding = list.reduce((s, p) => s + p.balanceRwf, 0);
    const overdueCount = list.filter((p) => p.paymentStatus === 'overdue').length;
    return {
      total: list.length,
      totalCollected,
      totalOutstanding,
      overdueCount,
    };
  }, [payers]);

  const handleToggleHold = async (payer: DistrictPayer) => {
    try {
      await togglePayerHold(payer.id, !payer.holdActive);
      toast.success(
        payer.holdActive ? 'Hold lifted' : 'Collection hold applied',
        `${payer.name} updated.`
      );
      refetchAll();
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : 'Unable to update hold.');
    }
  };

  const handleExportCsv = () => {
    const rows = payers ?? [];
    const header = 'Code,Name,Type,Category,Zone,Phone,MonthlyFeeRwf,PaidRwf,BalanceRwf,Status,HoldActive';
    const body = rows.map((p) =>
      [
        p.code,
        `"${p.name.replace(/"/g, '""')}"`,
        p.type,
        p.category,
        p.zone,
        p.phone,
        p.monthlyFeeRwf,
        p.paidThisMonthRwf,
        p.balanceRwf,
        p.paymentStatus,
        p.holdActive ? 'Yes' : 'No',
      ].join(',')
    );
    const blob = new Blob([[header, ...body].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kimironko-payers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const payerColumns: ColumnDef<DistrictPayer>[] = [
    {
      key: 'name',
      header: 'Payer',
      render: (p) => (
        <div>
          <Link
            href={`/district/payers/${p.id}`}
            className="font-medium text-[#102A22] hover:text-[#01402E] hover:underline dark:text-[#E8F1ED] dark:hover:text-[#6EE7B7]"
          >
            {p.name}
          </Link>
          <p className="text-xs text-[#7D9188] dark:text-[#9CB2A8]">
            {p.code} · {p.category}
          </p>
        </div>
      ),
    },
    {
      key: 'zone',
      header: 'Zone',
      render: (p) => <span className="text-[#102A22] dark:text-[#E8F1ED]">{p.zone}</span>,
    },
    {
      key: 'fee',
      header: 'Monthly Fee',
      align: 'right',
      render: (p) => (
        <span className="tabular-nums text-[#102A22] dark:text-[#E8F1ED]">{formatRwf(p.monthlyFeeRwf)}</span>
      ),
    },
    {
      key: 'balance',
      header: 'Balance',
      align: 'right',
      render: (p) => (
        <span
          className={`font-medium tabular-nums ${
            p.balanceRwf > 0 ? 'text-[#D97706]' : 'text-[#01402E] dark:text-[#6EE7B7]'
          }`}
        >
          {formatRwf(p.balanceRwf)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => {
        const cfg = PAYMENT_STATUS_CONFIG[p.paymentStatus];
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={cfg.tone}>{cfg.label}</Badge>
            {p.holdActive && <Badge tone="red">Hold</Badge>}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (p) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={(e) => {
              e.stopPropagation();
              setPaymentDialogPayer(p);
              setPaymentOpen(true);
            }}
          >
            Pay
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              handleToggleHold(p);
            }}
            title={p.holdActive ? 'Lift pickup hold' : 'Apply pickup hold'}
          >
            {p.holdActive ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          </Button>
        </div>
      ),
    },
  ];

  const paymentColumns: ColumnDef<DistrictPayment>[] = [
    {
      key: 'receipt',
      header: 'Receipt No',
      render: (pay) => (
        <span className="font-mono text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">{pay.receiptNo}</span>
      ),
    },
    {
      key: 'payer',
      header: 'Payer',
      render: (pay) => (
        <Link
          href={`/district/payers/${pay.payerId}`}
          className="font-medium text-[#102A22] hover:text-[#01402E] hover:underline dark:text-[#E8F1ED] dark:hover:text-[#6EE7B7]"
        >
          {pay.payerName}
        </Link>
      ),
    },
    {
      key: 'zone',
      header: 'Zone',
      render: (pay) => <span className="text-[#7D9188] dark:text-[#9CB2A8]">{pay.zone}</span>,
    },
    {
      key: 'method',
      header: 'Method',
      render: (pay) => <Badge tone="neutral">{pay.method}</Badge>,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (pay) => (
        <span className="font-semibold tabular-nums text-[#01402E] dark:text-[#6EE7B7]">
          {formatRwf(pay.amountRwf)}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Recorded',
      align: 'right',
      render: (pay) => (
        <span className="text-xs text-[#7D9188] dark:text-[#9CB2A8]">
          {new Date(pay.recordedAt).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      ),
    },
  ];

  const selectedPayers = useMemo(
    () => (payers ?? []).filter((p) => selectedIds.includes(p.id)),
    [payers, selectedIds]
  );

  const groupedByZone = useMemo(() => {
    return KIMIRONKO_ZONES.map((zone) => ({
      zone,
      items: (payers ?? []).filter((p) => p.zone === zone),
    }));
  }, [payers]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Payer Management"
        description="Register households and businesses, record waste fee payments, and manage overdue holds."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={handleExportCsv}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setPaymentDialogPayer(null);
                setPaymentOpen(true);
              }}
            >
              <CreditCard className="h-4 w-4" />
              Record payment
            </Button>
            <Button onClick={() => setRegisterOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Register payer
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Matching Payers"
          value={stats.total}
          icon={Users}
          sublabel="Gasabo District registry"
        />
        <AdminStatCard
          label="Collected (Nov 2026)"
          value={formatRwf(stats.totalCollected)}
          icon={Wallet}
          sublabel="Verified district receipts"
        />
        <AdminStatCard
          label="Outstanding Balance"
          value={formatRwf(stats.totalOutstanding)}
          icon={CreditCard}
          sublabel="Unpaid Nov cycle fees"
        />
        <AdminStatCard
          label="Overdue Accounts"
          value={stats.overdueCount}
          icon={ShieldCheck}
          sublabel="Eligible for SMS reminder"
        />
      </div>

      <Tabs
        value={activeTab}
        onChange={(v) => setActiveTab(v as 'payers' | 'payments' | 'zones')}
        items={[
          { value: 'payers', label: 'Payers Registry', count: payers?.length ?? 0 },
          { value: 'payments', label: 'Payments History', count: payments?.length ?? 0 },
          { value: 'zones', label: 'Zones Summary', count: KIMIRONKO_ZONES.length },
        ]}
      />

      {activeTab === 'payers' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D9188]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, code, phone..."
                  className="h-9 w-full rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] py-1.5 pl-9 pr-3 text-sm text-[#102A22] placeholder:text-[#7D9188] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED] dark:placeholder:text-[#748E82] dark:focus:border-[#10B981] dark:focus:bg-[#081510]"
                />
              </div>
              <div className="w-36">
                <Select
                  ariaLabel="Filter by type"
                  value={typeFilter}
                  onChange={(v) => setTypeFilter(v as PayerType | 'all')}
                  options={[
                    { value: 'all', label: 'All types' },
                    { value: 'resident', label: 'Resident' },
                    { value: 'business', label: 'Business' },
                  ]}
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
              <div className="w-36">
                <Select
                  ariaLabel="Filter by status"
                  value={statusFilter}
                  onChange={(v) => setStatusFilter(v as PaymentStatus | 'all')}
                  options={[
                    { value: 'all', label: 'All statuses' },
                    { value: 'paid', label: 'Paid' },
                    { value: 'partial', label: 'Partial' },
                    { value: 'overdue', label: 'Overdue' },
                    { value: 'pending', label: 'Pending' },
                  ]}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              {selectedIds.length > 0 && (
                <Button size="sm" variant="secondary" onClick={() => setReminderOpen(true)}>
                  <Mail className="h-3.5 w-3.5" />
                  Remind ({selectedIds.length})
                </Button>
              )}
              <SegmentedControl
                value={viewMode}
                onChange={(v) => setViewMode(v as 'table' | 'grouped')}
                options={[
                  { value: 'table', label: 'Table' },
                  { value: 'grouped', label: 'By zone' },
                ]}
              />
            </div>
          </div>

          {viewMode === 'table' ? (
            <DataTable
              data={payers ?? []}
              columns={payerColumns}
              rowKey={(p) => p.id}
              loading={loadingPayers}
              selectable
              selectedIds={selectedIds}
              onToggleSelect={(id) =>
                setSelectedIds((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
              onToggleSelectAll={() =>
                setSelectedIds((prev) =>
                  prev.length === (payers ?? []).length ? [] : (payers ?? []).map((p) => p.id)
                )
              }
              emptyState={
                <EmptyState
                  title="No payers match your filters"
                  description="Adjust your search or zone filter, or register a new payer."
                />
              }
            />
          ) : (
            <div className="space-y-4">
              {groupedByZone.map((group) => (
                <div
                  key={group.zone}
                  className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-[#F0F4F2] pb-3 dark:border-[#173127]">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                        {group.zone} Cell
                      </h3>
                      <span className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8]">Gasabo District</span>
                    </div>
                    <Badge tone="neutral">{group.items.length} accounts</Badge>
                  </div>
                  {group.items.length === 0 ? (
                    <p className="text-[13px] text-[#7D9188] dark:text-[#9CB2A8]">No payers in this zone match active filters.</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((p) => (
                        <Link
                          key={p.id}
                          href={`/district/payers/${p.id}`}
                          className="group/card flex flex-col justify-between rounded-lg border border-[#E6ECE9] bg-[#FAFBF9] p-3.5 transition-all hover:border-[#01402E] hover:bg-white hover:shadow-xs dark:border-[#1E3A2F] dark:bg-[#081510] dark:hover:border-[#10B981] dark:hover:bg-[#0D211A]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13.5px] font-semibold text-[#102A22] group-hover/card:text-[#01402E] dark:text-[#E8F1ED] dark:group-hover/card:text-[#6EE7B7]">
                                {p.name}
                              </p>
                              <p className="truncate text-[11.5px] text-[#7D9188] dark:text-[#9CB2A8]">{p.address}</p>
                            </div>
                            <Badge tone={PAYMENT_STATUS_CONFIG[p.paymentStatus].tone}>
                              {PAYMENT_STATUS_CONFIG[p.paymentStatus].label}
                            </Badge>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-[#EFF3F1] pt-2.5 text-[11.5px] dark:border-[#173127]">
                            <span className="text-[#5F6F68] dark:text-[#9CB2A8]">
                              Fee: {formatRwf(p.monthlyFeeRwf)}
                            </span>
                            <span
                              className={`font-bold tabular-nums ${
                                p.balanceRwf > 0 ? 'text-[#D97706]' : 'text-[#01402E] dark:text-[#6EE7B7]'
                              }`}
                            >
                              Bal: {formatRwf(p.balanceRwf)}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <DataTable
          data={payments ?? []}
          columns={paymentColumns}
          rowKey={(pay) => pay.id}
          loading={loadingPayments}
          emptyState={
            <EmptyState
              title="No payment receipts found"
              description="Recorded payments will appear here with receipt numbers."
            />
          }
        />
      )}

      {activeTab === 'zones' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {KIMIRONKO_ZONES.map((zone) => {
            const zPayers = (payers ?? []).filter((p) => p.zone === zone);
            const collected = zPayers.reduce((s, p) => s + p.paidThisMonthRwf, 0);
            const expected = zPayers.reduce((s, p) => s + p.monthlyFeeRwf, 0);
            const rate = expected > 0 ? Math.round((collected / expected) * 100) : 0;
            const overdue = zPayers.filter((p) => p.paymentStatus === 'overdue').length;
            const partial = zPayers.filter((p) => p.paymentStatus === 'partial').length;
            const paid = zPayers.filter((p) => p.paymentStatus === 'paid').length;
            const totalAccounts = zPayers.length;

            return (
              <div
                key={zone}
                onClick={() => {
                  setZoneFilter(zone);
                  setActiveTab('payers');
                }}
                className="group flex cursor-pointer flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 text-left shadow-[0_1px_2px_rgba(16,42,34,0.03)] transition-all hover:border-[#01402E] hover:shadow-xs dark:border-[#1E3A2F] dark:bg-[#0D211A]"
              >
                <div>
                  {/* Header: Cell Name + accounts count + quiet badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-[family-name:var(--font-outfit)] text-[16px] font-bold text-[#102A22] group-hover:text-[#01402E] dark:text-[#E8F1ED] dark:group-hover:text-[#6EE7B7]">
                        {zone} Cell
                      </h3>
                      <p className="text-[12px] text-[#7D9188]">
                        Gasabo District · {totalAccounts} accounts
                      </p>
                    </div>
                    <Badge tone={rate >= 80 ? 'green' : rate >= 60 ? 'amber' : 'red'}>
                      {rate}%
                    </Badge>
                  </div>

                  {/* Revenue & Single Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="font-[family-name:var(--font-outfit)] text-[20px] font-bold tracking-tight tabular-nums text-[#102A22] dark:text-[#E8F1ED]">
                        {formatRwf(collected)}
                      </span>
                      <span className="text-[11.5px] text-[#7D9188]">
                        of {formatRwf(expected)}
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFF3F1] dark:bg-[#1A3329]">
                      <div
                        className="h-full rounded-full bg-[#01402E] transition-all duration-300 dark:bg-[#10B981]"
                        style={{ width: `${Math.min(100, Math.max(0, rate))}%` }}
                      />
                    </div>
                  </div>

                  {/* Simple Clean Status Line (No nested boxes) */}
                  <div className="mt-4 flex items-center justify-between text-[12px] text-[#5F6F68] dark:text-[#9CB2A8]">
                    <span>
                      <strong className="font-semibold text-[#01402E] dark:text-[#6EE7B7]">{paid}</strong> paid
                    </span>
                    <span className="text-[#CBD5E1] dark:text-[#2A4438]">·</span>
                    <span>
                      <strong className="font-semibold text-[#D97706]">{partial}</strong> partial
                    </span>
                    <span className="text-[#CBD5E1] dark:text-[#2A4438]">·</span>
                    <span className={overdue > 0 ? 'font-semibold text-[#DC2626]' : ''}>
                      <strong>{overdue}</strong> overdue
                    </span>
                  </div>
                </div>

                {/* Subtle Action Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-[#EFF3F1] pt-3 text-[12px] font-medium text-[#01402E] group-hover:underline dark:border-[#173127] dark:text-[#6EE7B7]">
                  <span>View {zone} payers</span>
                  <span aria-hidden="true">→</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RegisterPayerDialog
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onSuccess={refetchAll}
      />

      <RecordPaymentDialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        payers={payers ?? []}
        initialPayer={paymentDialogPayer}
        onSuccess={refetchAll}
      />

      <SendReminderDialog
        open={reminderOpen}
        onClose={() => setReminderOpen(false)}
        targetPayers={
          selectedPayers.length > 0
            ? selectedPayers
            : (payers ?? []).filter((p) => p.balanceRwf > 0)
        }
        onSuccess={() => {
          setSelectedIds([]);
          refetchAll();
        }}
      />
    </div>
  );
}

'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  MoreHorizontal,
  Plus,
  Power,
  PowerOff,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import type { Company, WasteType } from '@/types/admin';
import {
  ALL_WASTE_TYPES,
  DISTRICT_MAP,
  RWANDA_DISTRICTS,
  WASTE_TYPE_CONFIG,
} from '@/lib/constants/admin';
import { formatNumber } from '@/lib/format';
import { downloadCsv } from '@/lib/utils';
import {
  getCompanyStatsSummary,
  listCompanies,
  setCompanyStatus,
  setCompanyVerification,
} from '@/lib/api/companies';
import { useMockQuery } from '@/providers/QueryProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Badge } from '@/components/ui/Badge';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { MultiSelectChips } from '@/components/ui/MultiSelectChips';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CompanyFormDialog } from '@/features/companies/CompanyFormDialog';

function CompaniesPageInner() {
  const router = useRouter();
  const { t } = useI18n();
  const { success, error: toastError } = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [districtId, setDistrictId] = useState('all');
  const [verification, setVerification] = useState<'all' | 'verified' | 'pending' | 'rejected'>('all');
  const [status, setStatus] = useState<'all' | 'active' | 'deactivated'>('all');
  const [wasteTypes, setWasteTypes] = useState<WasteType[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState<Company | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const statsQuery = useMockQuery(['companies-stats'], getCompanyStatsSummary);
  const listQuery = useMockQuery(
    ['companies-list', debouncedSearch, districtId, verification, status, wasteTypes, page, pageSize],
    () =>
      listCompanies({
        search: debouncedSearch,
        districtId,
        verification,
        status,
        wasteTypes,
        page,
        pageSize,
      })
  );

  const hasFilters =
    Boolean(searchInput) ||
    districtId !== 'all' ||
    verification !== 'all' ||
    status !== 'all' ||
    wasteTypes.length > 0;

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDistrictId('all');
    setVerification('all');
    setStatus('all');
    setWasteTypes([]);
    setPage(1);
  };

  const handleExportCsv = async () => {
    const all = await listCompanies({
      search: debouncedSearch,
      districtId,
      verification,
      status,
      wasteTypes,
      page: 1,
      pageSize: 500,
    });
    downloadCsv(
      'wastrica-companies.csv',
      all.items.map((c) => ({
        name: c.name,
        registrationNo: c.registrationNo,
        district: DISTRICT_MAP[c.districtId]?.name ?? '',
        sector: c.sector,
        contactName: c.contactName,
        contactEmail: c.contactEmail,
        verification: c.verification,
        status: c.status,
        drivers: c.drivers,
        collectionsThisMonth: c.collectionsThisMonth,
      })),
      [
        { key: 'name', header: 'Company' },
        { key: 'registrationNo', header: 'RDB Reg' },
        { key: 'district', header: 'District' },
        { key: 'sector', header: 'Sector' },
        { key: 'contactName', header: 'Contact' },
        { key: 'contactEmail', header: 'Email' },
        { key: 'verification', header: 'Verification' },
        { key: 'status', header: 'Status' },
        { key: 'drivers', header: 'Drivers' },
        { key: 'collectionsThisMonth', header: 'Collections/mo' },
      ]
    );
    success('Exported companies CSV', `${all.items.length} rows`);
  };

  const handleVerify = async (company: Company, next: 'verified' | 'rejected') => {
    try {
      await setCompanyVerification(company.id, next);
      success(next === 'verified' ? 'Company verified' : 'Company rejected', company.name);
      void listQuery.refetch();
      void statsQuery.refetch();
    } catch (err) {
      toastError('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleToggleStatus = async (company: Company, nextStatus: 'active' | 'deactivated') => {
    try {
      await setCompanyStatus(company.id, nextStatus);
      success(nextStatus === 'active' ? 'Company reactivated' : 'Company deactivated', company.name);
      setConfirmDeactivate(null);
      void listQuery.refetch();
      void statsQuery.refetch();
    } catch (err) {
      toastError('Action failed', err instanceof Error ? err.message : undefined);
    }
  };

  const stats = statsQuery.data;

  const columns: ColumnDef<Company>[] = [
    {
      id: 'company',
      header: t('companies.colCompany'),
      render: (c) => (
        <div className="min-w-[180px]">
          <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{c.name}</p>
          <p className="font-mono text-[11.5px] text-[#7D9188]">{c.registrationNo}</p>
        </div>
      ),
    },
    {
      id: 'location',
      header: t('companies.colLocation'),
      render: (c) => (
        <div>
          <p className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
            {DISTRICT_MAP[c.districtId]?.name ?? c.districtId}
          </p>
          <p className="text-[11.5px] text-[#7D9188]">{c.sector}</p>
        </div>
      ),
    },
    {
      id: 'contact',
      header: t('companies.contactSection'),
      render: (c) => (
        <div>
          <p className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{c.contactName}</p>
          <p className="text-[11.5px] text-[#7D9188]">{c.contactEmail}</p>
        </div>
      ),
    },
    {
      id: 'waste',
      header: t('companies.colWasteTypes'),
      render: (c) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {c.wasteTypes.slice(0, 3).map((w) => (
            <Badge key={w} dotColor={WASTE_TYPE_CONFIG[w].color}>
              {WASTE_TYPE_CONFIG[w].label}
            </Badge>
          ))}
          {c.wasteTypes.length > 3 && <Badge>+{c.wasteTypes.length - 3}</Badge>}
        </div>
      ),
    },
    {
      id: 'ops',
      header: t('companies.colDrivers'),
      render: (c) => (
        <div className="tabular-nums">
          <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {formatNumber(c.collectionsThisMonth)} / mo
          </p>
          <p className="text-[11.5px] text-[#7D9188]">{c.drivers} drivers</p>
        </div>
      ),
    },
    {
      id: 'status',
      header: t('common.status'),
      render: (c) => (
        <div className="flex flex-col items-start gap-1">
          <Badge
            tone={
              c.verification === 'verified'
                ? 'green'
                : c.verification === 'pending'
                  ? 'amber'
                  : 'red'
            }
            className="capitalize"
          >
            {c.verification}
          </Badge>
          {c.status === 'deactivated' && (
            <Badge tone="neutral">{t('common.deactivated')}</Badge>
          )}
        </div>
      ),
    },
    {
      id: 'actions',
      header: '',
      align: 'right',
      render: (c) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu
            align="right"
            trigger={
              <IconButton label={`Actions for ${c.name}`} size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </IconButton>
            }
            items={[
              {
                id: 'view',
                label: t('common.viewDetails'),
                icon: <Eye className="h-3.5 w-3.5" />,
                onClick: () => router.push(`/admin/companies/${c.id}`),
              },
              {
                id: 'edit',
                label: t('common.edit'),
                icon: <Edit3 className="h-3.5 w-3.5" />,
                onClick: () => {
                  setEditingCompany(c);
                  setFormOpen(true);
                },
              },
              ...(c.verification === 'pending'
                ? [
                    {
                      id: 'verify',
                      label: t('companies.verify'),
                      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
                      onClick: () => void handleVerify(c, 'verified'),
                    },
                    {
                      id: 'reject',
                      label: t('companies.reject'),
                      icon: <XCircle className="h-3.5 w-3.5" />,
                      danger: true,
                      onClick: () => void handleVerify(c, 'rejected'),
                    },
                  ]
                : []),
              c.status === 'active'
                ? {
                    id: 'deactivate',
                    label: t('companies.deactivate'),
                    icon: <PowerOff className="h-3.5 w-3.5" />,
                    danger: true,
                    separatorBefore: true,
                    onClick: () => setConfirmDeactivate(c),
                  }
                : {
                    id: 'reactivate',
                    label: t('companies.reactivate'),
                    icon: <Power className="h-3.5 w-3.5" />,
                    separatorBefore: true,
                    onClick: () => void handleToggleStatus(c, 'active'),
                  },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={t('companies.title')}
        subtitle={`${t('companies.subtitle')} · ${formatNumber(stats?.total ?? 41)}`}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleExportCsv()}
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              {t('common.exportCsv')}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditingCompany(null);
                setFormOpen(true);
              }}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              {t('companies.addCompany')}
            </Button>
          </>
        }
      />

      {/* 4 Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: t('companies.statTotal'),
            value: stats?.total ?? 41,
            sublabel: 'All registered partners',
            icon: Building2,
            active: verification === 'all' && status === 'all',
            onClick: () => clearFilters(),
          },
          {
            label: t('companies.statVerified'),
            value: stats?.verified ?? 36,
            sublabel: 'Licensed & active',
            icon: ShieldCheck,
            active: verification === 'verified' && status === 'active',
            onClick: () => {
              setVerification('verified');
              setStatus('active');
              setPage(1);
            },
          },
          {
            label: t('companies.statPending'),
            value: stats?.pending ?? 3,
            sublabel: 'Awaiting review',
            icon: Clock,
            active: verification === 'pending',
            onClick: () => {
              setVerification('pending');
              setStatus('all');
              setPage(1);
            },
          },
          {
            label: t('companies.statDeactivated'),
            value: stats?.deactivated ?? 2,
            sublabel: 'Suspended operations',
            icon: PowerOff,
            active: status === 'deactivated',
            onClick: () => {
              setStatus('deactivated');
              setVerification('all');
              setPage(1);
            },
          },
        ].map((card) => (
          <AdminStatCard
            key={card.label}
            label={card.label}
            value={formatNumber(card.value)}
            sublabel={card.sublabel}
            icon={card.icon}
            active={card.active}
            onClick={card.onClick}
          />
        ))}
      </div>

      {/* Filters bar */}
      <div className="space-y-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D9188]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('companies.searchPlaceholder')}
              className="h-9 w-full rounded-lg border border-[#E5ECE8] bg-[#F5F7F6] pl-9 pr-3 text-[13px] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510]"
            />
          </div>

          <select
            value={districtId}
            onChange={(e) => {
              setDistrictId(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by district"
            className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] lg:col-span-3 dark:border-[#1E3A2F] dark:bg-[#081510]"
          >
            <option value="all">{t('users.allDistricts')}</option>
            {RWANDA_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={verification}
            onChange={(e) => {
              setVerification(e.target.value as typeof verification);
              setPage(1);
            }}
            aria-label="Filter by verification"
            className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] lg:col-span-2 dark:border-[#1E3A2F] dark:bg-[#081510]"
          >
            <option value="all">All verification</option>
            <option value="verified">{t('common.verified')}</option>
            <option value="pending">{t('common.pending')}</option>
            <option value="rejected">{t('common.rejected')}</option>
          </select>

          <div className="flex items-center gap-2 lg:col-span-2">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as typeof status);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="h-9 flex-1 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] dark:border-[#1E3A2F] dark:bg-[#081510]"
            >
              <option value="all">All status</option>
              <option value="active">{t('common.active')}</option>
              <option value="deactivated">{t('common.deactivated')}</option>
            </select>
            {hasFilters && (
              <IconButton label={t('common.clearFilters')} onClick={clearFilters} variant="outline">
                <X className="h-4 w-4" />
              </IconButton>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#EFF4F1] pt-3 dark:border-[#152D24]">
          <span className="text-[12px] font-medium text-[#7D9188]">Waste streams:</span>
          <MultiSelectChips<WasteType>
            value={wasteTypes}
            onChange={(next) => {
              setWasteTypes(next);
              setPage(1);
            }}
            options={ALL_WASTE_TYPES.map((w) => ({
              value: w,
              label: WASTE_TYPE_CONFIG[w].label,
              color: WASTE_TYPE_CONFIG[w].color,
            }))}
          />
        </div>
      </div>

      {listQuery.error ? (
        <ErrorState onRetry={() => void listQuery.refetch()} />
      ) : (
        <DataTable
          data={listQuery.data?.items ?? []}
          columns={columns}
          rowKey={(c) => c.id}
          loading={listQuery.isLoading}
          onRowClick={(c) => router.push(`/admin/companies/${c.id}`)}
          emptyState={
            <EmptyState
              icon={<Building2 className="h-5 w-5" />}
              title="No matching companies"
              description="Try clearing filters or register a new collection company."
              actionLabel={hasFilters ? t('common.clearFilters') : undefined}
              onAction={hasFilters ? clearFilters : undefined}
            />
          }
          footer={
            listQuery.data && listQuery.data.total > 0 ? (
              <Pagination
                page={page}
                pageSize={pageSize}
                total={listQuery.data.total}
                onPageChange={setPage}
                onPageSizeChange={(next) => {
                  setPageSize(next);
                  setPage(1);
                }}
              />
            ) : undefined
          }
        />
      )}

      <CompanyFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingCompany(null);
        }}
        company={editingCompany}
        onSaved={() => {
          void listQuery.refetch();
          void statsQuery.refetch();
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        onClose={() => setConfirmDeactivate(null)}
        onConfirm={() => {
          if (confirmDeactivate) return handleToggleStatus(confirmDeactivate, 'deactivated');
          return undefined;
        }}
        title="Deactivate collection company"
        description={`Deactivating ${confirmDeactivate?.name ?? ''} will suspend portal access for all ${confirmDeactivate?.drivers ?? 0} assigned drivers.`}
        confirmLabel="Deactivate company"
        requireMatchText={confirmDeactivate?.name}
      />
    </div>
  );
}

export default function AdminCompaniesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#7D9188]">Loading companies...</div>}>
      <CompaniesPageInner />
    </Suspense>
  );
}

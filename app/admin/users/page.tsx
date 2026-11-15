'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Ban,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  KeyRound,
  MoreHorizontal,
  PowerOff,
  Search,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  UserX,
  X,
} from 'lucide-react';
import type { Role, User, UserStatus } from '@/types/admin';
import { DISTRICT_MAP, ROLE_BADGE_CLASSES, RWANDA_DISTRICTS } from '@/lib/constants/admin';
import { formatDate, formatNumber, formatRelativeTime } from '@/lib/format';
import { downloadCsv } from '@/lib/utils';
import {
  bulkUpdateUserStatus,
  getUserStatusCounts,
  listAllFilteredUsers,
  listUsers,
  resetUserPassword,
  setUserStatus,
} from '@/lib/api/users';
import { useMockQuery } from '@/providers/QueryProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { AddUserDialog } from '@/features/users/AddUserDialog';
import { EditUserDialog } from '@/features/users/EditUserDialog';
import { UserDetailsDrawer } from '@/features/users/UserDetailsDrawer';
import { CredentialsDialog } from '@/features/users/CredentialsDialog';

function UsersManagementInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const { success, error: toastError } = useToast();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') ?? '');
  const [role, setRole] = useState<Role | 'all'>(
    (searchParams.get('role') as Role | 'all') || 'all'
  );
  const [status, setStatus] = useState<UserStatus | 'all'>(
    (searchParams.get('status') as UserStatus | 'all') || 'all'
  );
  const [districtId, setDistrictId] = useState<string>(searchParams.get('districtId') || 'all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [addOpen, setAddOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [drawerUser, setDrawerUser] = useState<User | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState<User | null>(null);
  const [credentials, setCredentials] = useState<{ email: string; password: string } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (debouncedSearch) nextParams.set('search', debouncedSearch);
    if (role !== 'all') nextParams.set('role', role);
    if (status !== 'all') nextParams.set('status', status);
    if (districtId !== 'all') nextParams.set('districtId', districtId);
    const qs = nextParams.toString();
    router.replace(qs ? `/admin/users?${qs}` : '/admin/users', { scroll: false });
  }, [debouncedSearch, role, status, districtId, router]);

  const countsQuery = useMockQuery(['users-status-counts'], getUserStatusCounts);
  const usersQuery = useMockQuery(
    ['users-list', debouncedSearch, role, status, districtId, sort, page, pageSize],
    () =>
      listUsers({
        search: debouncedSearch,
        role,
        status,
        districtId,
        sort,
        page,
        pageSize,
      })
  );

  const hasFilters =
    Boolean(searchInput) || role !== 'all' || status !== 'all' || districtId !== 'all';

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setRole('all');
    setStatus('all');
    setDistrictId('all');
    setPage(1);
  };

  const handleExportCsv = async () => {
    const rows = await listAllFilteredUsers({
      search: debouncedSearch,
      role,
      status,
      districtId,
      sort,
    });
    const toExport =
      selectedIds.length > 0 ? rows.filter((u) => selectedIds.includes(u.id)) : rows;
    downloadCsv(
      'wastrica-users.csv',
      toExport.map((u) => ({
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        status: u.status,
        district: u.districtId ? DISTRICT_MAP[u.districtId]?.name ?? '' : '',
        sector: u.sector ?? '',
        createdAt: formatDate(u.createdAt),
      })),
      [
        { key: 'name', header: 'Name' },
        { key: 'email', header: 'Email' },
        { key: 'phone', header: 'Phone' },
        { key: 'role', header: 'Role' },
        { key: 'status', header: 'Status' },
        { key: 'district', header: 'District' },
        { key: 'sector', header: 'Sector' },
        { key: 'createdAt', header: 'Created' },
      ]
    );
    success('Exported CSV', `${toExport.length} users exported`);
  };

  const handleResetPassword = async (u: User) => {
    try {
      const res = await resetUserPassword(u.id);
      setCredentials({ email: res.user.email, password: res.newPassword });
      success('Password reset', `Temporary credentials ready for ${u.name}`);
    } catch (err) {
      toastError('Reset failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleToggleSuspend = async (u: User) => {
    const nextStatus: UserStatus = u.status === 'suspended' ? 'active' : 'suspended';
    try {
      await setUserStatus(u.id, nextStatus);
      success(nextStatus === 'active' ? 'User reactivated' : 'User suspended', u.name);
      if (drawerUser?.id === u.id) {
        setDrawerUser({ ...u, status: nextStatus });
      }
      void usersQuery.refetch();
      void countsQuery.refetch();
    } catch (err) {
      toastError('Status update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDeactivate = async () => {
    if (!confirmDeactivate) return;
    try {
      await setUserStatus(confirmDeactivate.id, 'inactive');
      success('User deactivated', confirmDeactivate.name);
      setConfirmDeactivate(null);
      void usersQuery.refetch();
      void countsQuery.refetch();
    } catch (err) {
      toastError('Deactivation failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleBulkStatus = async (next: UserStatus) => {
    if (selectedIds.length === 0) return;
    const updated = await bulkUpdateUserStatus(selectedIds, next);
    success('Bulk update complete', `${updated} users set to ${next}`);
    setSelectedIds([]);
    void usersQuery.refetch();
    void countsQuery.refetch();
  };

  const columns: ColumnDef<User>[] = [
    {
      id: 'name',
      header: t('users.colUser'),
      sortable: true,
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#102A22] dark:text-[#E8F1ED]">{u.name}</p>
            <p className="truncate text-[11.5px] text-[#7D9188]">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      id: 'role',
      header: t('users.colRole'),
      render: (u) => (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium capitalize ${
            ROLE_BADGE_CLASSES[u.role]
          }`}
        >
          {u.role}
        </span>
      ),
    },
    {
      id: 'location',
      header: t('users.colScope'),
      render: (u) => {
        const dist = u.districtId ? DISTRICT_MAP[u.districtId]?.name : undefined;
        return dist ? (
          <div>
            <p className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{dist}</p>
            {u.sector && <p className="text-[11.5px] text-[#7D9188]">{u.sector}</p>}
          </div>
        ) : (
          <span className="text-[#7D9188]">—</span>
        );
      },
    },
    {
      id: 'status',
      header: t('common.status'),
      render: (u) => (
        <div className="flex items-center gap-1.5">
          <Badge
            tone={u.status === 'active' ? 'green' : u.status === 'suspended' ? 'red' : 'neutral'}
            className="capitalize"
          >
            {u.status}
          </Badge>
          {u.mustChangePassword && (
            <Badge tone="amber" title="Must change password on next login">
              1st login
            </Badge>
          )}
        </div>
      ),
    },
    {
      id: 'created',
      header: t('users.colLastLogin'),
      sortable: true,
      render: (u) => (
        <div>
          <p className="text-[12.5px] text-[#102A22] dark:text-[#E8F1ED]">
            {u.lastLoginAt ? formatRelativeTime(u.lastLoginAt) : 'Never'}
          </p>
          <p className="text-[11px] text-[#7D9188]">Joined {formatDate(u.createdAt)}</p>
        </div>
      ),
    },
    {
      id: 'actions',
      header: '',
      align: 'right',
      render: (u) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu
            align="right"
            trigger={
              <IconButton label={`Actions for ${u.name}`} size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </IconButton>
            }
            items={[
              {
                id: 'view',
                label: t('common.viewDetails'),
                icon: <Eye className="h-3.5 w-3.5" />,
                onClick: () => setDrawerUser(u),
              },
              {
                id: 'edit',
                label: t('common.edit'),
                icon: <Edit3 className="h-3.5 w-3.5" />,
                onClick: () => setEditUser(u),
              },
              {
                id: 'reset',
                label: t('users.menuResetPwd'),
                icon: <KeyRound className="h-3.5 w-3.5" />,
                onClick: () => void handleResetPassword(u),
              },
              {
                id: 'toggle',
                label: u.status === 'suspended' ? t('users.menuReactivate') : t('users.menuSuspend'),
                icon:
                  u.status === 'suspended' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Ban className="h-3.5 w-3.5" />
                  ),
                separatorBefore: true,
                onClick: () => void handleToggleSuspend(u),
              },
              {
                id: 'deactivate',
                label: t('users.menuDeactivate'),
                icon: <PowerOff className="h-3.5 w-3.5" />,
                danger: true,
                onClick: () => setConfirmDeactivate(u),
              },
            ]}
          />
        </div>
      ),
    },
  ];

  const counts = countsQuery.data;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={t('users.title')}
        subtitle={`${t('users.subtitle')} · ${formatNumber(counts?.all ?? 1248)} total`}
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
              onClick={() => setAddOpen(true)}
              leftIcon={<UserPlus className="h-3.5 w-3.5" />}
            >
              {t('users.addUser')}
            </Button>
          </>
        }
      />

      {/* 4 Summary stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {(
          [
            {
              key: 'all',
              label: t('common.all'),
              count: counts?.all ?? 1248,
              sublabel: 'All portal accounts',
              icon: Users,
            },
            {
              key: 'active',
              label: t('common.active'),
              count: counts?.active ?? 1102,
              sublabel: 'Enabled & verified',
              icon: UserCheck,
            },
            {
              key: 'inactive',
              label: t('common.inactive'),
              count: counts?.inactive ?? 96,
              sublabel: 'Awaiting activation',
              icon: UserMinus,
            },
            {
              key: 'suspended',
              label: t('common.suspended'),
              count: counts?.suspended ?? 50,
              sublabel: 'Access restricted',
              icon: UserX,
            },
          ] as const
        ).map((card) => (
          <AdminStatCard
            key={card.key}
            label={card.label}
            value={formatNumber(card.count)}
            sublabel={card.sublabel}
            icon={card.icon}
            active={status === card.key}
            onClick={() => {
              setStatus(card.key);
              setPage(1);
            }}
          />
        ))}
      </div>

      {/* Filters bar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] sm:grid-cols-2 lg:grid-cols-12 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="relative lg:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D9188]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('users.searchPlaceholder')}
            className="h-9 w-full rounded-lg border border-[#E5ECE8] bg-[#F5F7F6] pl-9 pr-3 text-[13px] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510]"
          />
        </div>

        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value as Role | 'all');
            setPage(1);
          }}
          aria-label="Filter by role"
          className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] lg:col-span-2 dark:border-[#1E3A2F] dark:bg-[#081510]"
        >
          <option value="all">{t('users.allRoles')}</option>
          <option value="admin">Admin</option>
          <option value="district">District</option>
          <option value="company">Company</option>
          <option value="organization">Organization</option>
          <option value="buyer">Buyer</option>
          <option value="driver">Driver</option>
          <option value="developer">Developer</option>
        </select>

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

        <div className="flex items-center gap-2 lg:col-span-3">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort users"
            className="h-9 flex-1 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] dark:border-[#1E3A2F] dark:bg-[#081510]"
          >
            <option value="newest">{t('users.sortNewest')}</option>
            <option value="oldest">{t('users.sortOldest')}</option>
            <option value="name_asc">{t('users.sortNameAsc')}</option>
            <option value="name_desc">{t('users.sortNameDesc')}</option>
          </select>
          {hasFilters && (
            <IconButton label={t('common.clearFilters')} onClick={clearFilters} variant="outline">
              <X className="h-4 w-4" />
            </IconButton>
          )}
        </div>
      </div>

      {/* Bulk actions bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#01402E]/30 bg-[#E6F0EC] px-4 py-2.5 text-[13px] dark:border-[#10B981]/30 dark:bg-[#10B981]/15">
          <span className="font-semibold text-[#01402E] dark:text-[#6EE7B7]">
            {t('common.selectedCount', { count: selectedIds.length })}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => void handleBulkStatus('active')}>
              {t('users.bulkReactivate')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => void handleBulkStatus('suspended')}>
              {t('users.bulkSuspend')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => void handleExportCsv()}>
              {t('common.exportCsv')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      )}

      {usersQuery.error ? (
        <ErrorState onRetry={() => void usersQuery.refetch()} />
      ) : (
        <DataTable
          data={usersQuery.data?.items ?? []}
          columns={columns}
          rowKey={(u) => u.id}
          loading={usersQuery.isLoading}
          selectable
          selectedIds={selectedIds}
          onToggleSelect={(id) =>
            setSelectedIds((prev) =>
              prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
            )
          }
          onToggleSelectAll={(checked) => {
            const ids = (usersQuery.data?.items ?? []).map((u) => u.id);
            setSelectedIds(checked ? ids : []);
          }}
          sortBy={sort.startsWith('name') ? 'name' : 'created'}
          sortDir={sort === 'name_asc' || sort === 'oldest' ? 'asc' : 'desc'}
          onSort={(colId) => {
            if (colId === 'name') {
              setSort((prev) => (prev === 'name_asc' ? 'name_desc' : 'name_asc'));
            } else {
              setSort((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
            }
          }}
          onRowClick={(u) => setDrawerUser(u)}
          emptyState={
            <EmptyState
              title={t('users.emptyTitle')}
              description={t('users.emptyBody')}
              actionLabel={hasFilters ? t('common.clearFilters') : undefined}
              onAction={hasFilters ? clearFilters : undefined}
            />
          }
          footer={
            usersQuery.data && usersQuery.data.total > 0 ? (
              <Pagination
                page={page}
                pageSize={pageSize}
                total={usersQuery.data.total}
                onPageChange={setPage}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize);
                  setPage(1);
                }}
              />
            ) : undefined
          }
        />
      )}

      <AddUserDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={() => {
          void usersQuery.refetch();
          void countsQuery.refetch();
        }}
      />

      <EditUserDialog
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        user={editUser}
        onSaved={() => {
          void usersQuery.refetch();
          void countsQuery.refetch();
        }}
      />

      <UserDetailsDrawer
        user={drawerUser}
        onClose={() => setDrawerUser(null)}
        onEdit={(u) => {
          setDrawerUser(null);
          setEditUser(u);
        }}
        onResetPassword={(u) => void handleResetPassword(u)}
        onToggleSuspend={(u) => void handleToggleSuspend(u)}
      />

      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        onClose={() => setConfirmDeactivate(null)}
        onConfirm={handleDeactivate}
        title="Deactivate user account"
        description={`Are you sure you want to deactivate ${confirmDeactivate?.name ?? 'this user'}? They will no longer be able to sign in until reactivated.`}
        confirmLabel="Deactivate user"
      />

      <CredentialsDialog
        open={Boolean(credentials)}
        onClose={() => setCredentials(null)}
        title="Password Reset Credentials"
        email={credentials?.email ?? ''}
        password={credentials?.password ?? ''}
      />
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#7D9188]">Loading users...</div>}>
      <UsersManagementInner />
    </Suspense>
  );
}

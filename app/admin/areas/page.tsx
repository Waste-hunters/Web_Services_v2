'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Download,
  Edit3,
  Globe,
  List,
  Map as MapIcon,
  MapPin,
  MoreHorizontal,
  PauseCircle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { BinArea } from '@/types/admin';
import { DISTRICT_MAP, RWANDA_DISTRICTS } from '@/lib/constants/admin';
import { formatDate, formatNumber } from '@/lib/format';
import { downloadCsv } from '@/lib/utils';
import {
  deleteArea,
  getAreasSummary,
  listAllAreas,
  listAreas,
  toggleAreaStatus,
} from '@/lib/api/areas';
import { useMockQuery } from '@/providers/QueryProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Switch } from '@/components/ui/Switch';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { RwandaMapPanel } from '@/components/maps/RwandaMapPanel';
import { AreaFormDialog } from '@/features/areas/AreaFormDialog';

function AreasPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const { success, error: toastError } = useToast();

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') ?? '');
  const [districtId, setDistrictId] = useState(searchParams.get('districtId') ?? 'all');
  const [sector, setSector] = useState('all');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [formOpen, setFormOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<BinArea | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<BinArea | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const dist = districtId !== 'all' ? DISTRICT_MAP[districtId] : undefined;
    if ((dist && sector !== 'all' && !dist.sectors.includes(sector)) || (districtId === 'all' && sector !== 'all')) {
      let cancelled = false;
      Promise.resolve().then(() => {
        if (!cancelled) setSector('all');
      });
      return () => {
        cancelled = true;
      };
    }
    return undefined;
  }, [districtId, sector]);

  const statsQuery = useMockQuery(['areas-summary'], getAreasSummary);
  const listQuery = useMockQuery(
    ['areas-list', debouncedSearch, districtId, sector, status, page, pageSize],
    () => listAreas({ search: debouncedSearch, districtId, sector, status, page, pageSize })
  );
  const allAreasQuery = useMockQuery(['areas-all-map'], listAllAreas, {
    enabled: viewMode === 'map',
  });

  const selectedDistrict = districtId !== 'all' ? DISTRICT_MAP[districtId] : undefined;
  const hasFilters =
    Boolean(searchInput) || districtId !== 'all' || sector !== 'all' || status !== 'all';

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDistrictId('all');
    setSector('all');
    setStatus('all');
    setPage(1);
  };

  const handleToggleStatus = async (area: BinArea) => {
    try {
      const updated = await toggleAreaStatus(area.id);
      success(
        updated.status === 'active' ? 'Area activated' : 'Area deactivated',
        area.name
      );
      void listQuery.refetch();
      void statsQuery.refetch();
      if (viewMode === 'map') void allAreasQuery.refetch();
    } catch (err) {
      toastError('Toggle failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      const res = await deleteArea(confirmDelete.id);
      success(
        'Bin area deleted',
        `${confirmDelete.name}${res.unassignedBins > 0 ? ` · ${res.unassignedBins} bins unassigned` : ''}`
      );
      setConfirmDelete(null);
      void listQuery.refetch();
      void statsQuery.refetch();
    } catch (err) {
      toastError('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleExportCsv = async () => {
    const all = await listAllAreas();
    downloadCsv(
      'wastrica-bin-areas.csv',
      all.map((a) => ({
        name: a.name,
        district: DISTRICT_MAP[a.districtId]?.name ?? a.districtId,
        sector: a.sector,
        status: a.status,
        bins: a.binCount,
        lat: a.lat ?? '',
        lng: a.lng ?? '',
        createdAt: formatDate(a.createdAt),
      })),
      [
        { key: 'name', header: 'Area Name' },
        { key: 'district', header: 'District' },
        { key: 'sector', header: 'Sector' },
        { key: 'status', header: 'Status' },
        { key: 'bins', header: 'Bins' },
        { key: 'lat', header: 'Latitude' },
        { key: 'lng', header: 'Longitude' },
        { key: 'createdAt', header: 'Created' },
      ]
    );
    success('Exported bin areas CSV', `${all.length} rows`);
  };

  const mapMarkers = useMemo(() => {
    const base = allAreasQuery.data ?? [];
    return base
      .filter((a) => {
        if (districtId !== 'all' && a.districtId !== districtId) return false;
        if (sector !== 'all' && a.sector !== sector) return false;
        if (status !== 'all' && a.status !== status) return false;
        if (debouncedSearch && !a.name.toLowerCase().includes(debouncedSearch.toLowerCase())) {
          return false;
        }
        return true;
      })
      .map((a) => {
        const dist = DISTRICT_MAP[a.districtId];
        return {
          id: a.id,
          title: a.name,
          subtitle: `${dist?.name ?? ''} · ${a.sector}`,
          lat: a.lat ?? dist?.lat ?? -1.9441,
          lng: a.lng ?? dist?.lng ?? 30.0619,
          tone: a.status === 'active' ? ('green' as const) : ('gray' as const),
          meta: [
            { label: 'Bins assigned', value: String(a.binCount) },
            { label: 'Status', value: a.status },
          ],
          actionLabel: 'View bins in area',
          onAction: () => router.push(`/admin/bins?areaId=${a.id}`),
        };
      });
  }, [allAreasQuery.data, districtId, sector, status, debouncedSearch, router]);

  const stats = statsQuery.data;

  const columns: ColumnDef<BinArea>[] = [
    {
      id: 'name',
      header: 'Bin Area',
      render: (a) => (
        <div>
          <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{a.name}</p>
          {a.description && (
            <p className="max-w-[260px] truncate text-[11.5px] text-[#7D9188]">{a.description}</p>
          )}
        </div>
      ),
    },
    {
      id: 'district',
      header: 'Location',
      render: (a) => (
        <div>
          <p className="font-medium">{DISTRICT_MAP[a.districtId]?.name ?? a.districtId}</p>
          <p className="text-[11.5px] text-[#7D9188]">{a.sector}</p>
        </div>
      ),
    },
    {
      id: 'bins',
      header: 'Assigned Bins',
      align: 'right',
      render: (a) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/admin/bins?areaId=${a.id}`);
          }}
          className="tabular-nums font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
        >
          {formatNumber(a.binCount)} bins
        </button>
      ),
    },
    {
      id: 'coords',
      header: 'Coordinates',
      render: (a) => (
        <span className="tabular-nums font-mono text-[11.5px] text-[#5A6F66] dark:text-[#9CB2A8]">
          {a.lat?.toFixed(4) ?? '—'}, {a.lng?.toFixed(4) ?? '—'}
        </span>
      ),
    },
    {
      id: 'status',
      header: t('common.status'),
      render: (a) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Switch
            size="sm"
            checked={a.status === 'active'}
            onCheckedChange={() => void handleToggleStatus(a)}
            label={a.status === 'active' ? t('common.active') : t('common.inactive')}
          />
        </div>
      ),
    },
    {
      id: 'actions',
      header: '',
      align: 'right',
      render: (a) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu
            align="right"
            trigger={
              <IconButton label={`Actions for ${a.name}`} size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </IconButton>
            }
            items={[
              {
                id: 'bins',
                label: 'View assigned bins',
                icon: <MapPin className="h-3.5 w-3.5" />,
                onClick: () => router.push(`/admin/bins?areaId=${a.id}`),
              },
              {
                id: 'edit',
                label: t('common.edit'),
                icon: <Edit3 className="h-3.5 w-3.5" />,
                onClick: () => {
                  setEditingArea(a);
                  setFormOpen(true);
                },
              },
              {
                id: 'delete',
                label: t('common.delete'),
                icon: <Trash2 className="h-3.5 w-3.5" />,
                danger: true,
                separatorBefore: true,
                onClick: () => setConfirmDelete(a),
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
        title={t('areas.title')}
        subtitle={`${t('areas.subtitle')} · ${formatNumber(stats?.total ?? 214)}`}
        actions={
          <>
            <SegmentedControl<'list' | 'map'>
              ariaLabel="Switch between list and map view"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: 'list', label: 'List' },
                { value: 'map', label: 'Map' },
              ]}
            />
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
                setEditingArea(null);
                setFormOpen(true);
              }}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              {t('areas.addArea')}
            </Button>
          </>
        }
      />

      {/* 4 Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStatCard
          label="Total Bin Areas"
          value={formatNumber(stats?.total ?? 214)}
          icon={MapPin}
          sublabel="Designated collection zones"
          active={status === 'all'}
          onClick={() => {
            setStatus('all');
            setPage(1);
          }}
        />
        <AdminStatCard
          label="Active Zones"
          value={formatNumber(stats?.active ?? 201)}
          icon={CheckCircle2}
          sublabel="Currently serviced"
          active={status === 'active'}
          onClick={() => {
            setStatus('active');
            setPage(1);
          }}
        />
        <AdminStatCard
          label="Inactive Zones"
          value={formatNumber(stats?.inactive ?? 13)}
          icon={PauseCircle}
          sublabel="Temporarily paused"
          active={status === 'inactive'}
          onClick={() => {
            setStatus('inactive');
            setPage(1);
          }}
        />
        <AdminStatCard
          label="Districts Covered"
          value={`${formatNumber(stats?.districtsCovered ?? 30)} / 30`}
          icon={Globe}
          sublabel="National coverage"
        />
      </div>

      {/* Filters bar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] sm:grid-cols-2 lg:grid-cols-12 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="relative lg:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D9188]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('areas.searchPlaceholder')}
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
          value={sector}
          disabled={!selectedDistrict}
          onChange={(e) => {
            setSector(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by sector"
          className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] disabled:opacity-50 lg:col-span-3 dark:border-[#1E3A2F] dark:bg-[#081510]"
        >
          <option value="all">All sectors</option>
          {(selectedDistrict?.sectors ?? []).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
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
            <option value="inactive">{t('common.inactive')}</option>
          </select>
          {hasFilters && (
            <IconButton label={t('common.clearFilters')} onClick={clearFilters} variant="outline">
              <X className="h-4 w-4" />
            </IconButton>
          )}
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="space-y-2">
          <RwandaMapPanel markers={mapMarkers} height={460} />
          <p className="flex items-center gap-1.5 text-[12px] text-[#7D9188]">
            <List className="h-3.5 w-3.5" /> Switch back to List view to toggle area statuses inline.
          </p>
        </div>
      ) : listQuery.error ? (
        <ErrorState onRetry={() => void listQuery.refetch()} />
      ) : (
        <DataTable
          data={listQuery.data?.items ?? []}
          columns={columns}
          rowKey={(a) => a.id}
          loading={listQuery.isLoading}
          onRowClick={(a) => {
            setEditingArea(a);
            setFormOpen(true);
          }}
          emptyState={
            <EmptyState
              icon={<MapIcon className="h-5 w-5" />}
              title="No matching bin areas"
              description="Adjust filters or create a new designated bin area."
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

      <AreaFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingArea(null);
        }}
        area={editingArea}
        onSaved={() => {
          void listQuery.refetch();
          void statsQuery.refetch();
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete bin area"
        description={`Deleting ${confirmDelete?.name ?? ''} will unassign ${confirmDelete?.binCount ?? 0} linked bins so they can be reassigned to another zone.`}
        confirmLabel="Delete bin area"
        requireMatchText={confirmDelete?.name}
      />
    </div>
  );
}

export default function AdminAreasPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#7D9188]">Loading bin areas...</div>}>
      <AreasPageInner />
    </Suspense>
  );
}

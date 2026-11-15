'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Download,
  Edit3,
  Eye,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import type { Bin, BinArea, WasteType } from '@/types/admin';
import {
  ALL_WASTE_TYPES,
  DISTRICT_MAP,
  RWANDA_DISTRICTS,
  WASTE_TYPE_CONFIG,
} from '@/lib/constants/admin';
import { formatNumber, formatRelativeTime } from '@/lib/format';
import { downloadCsv } from '@/lib/utils';
import { listAllAreas } from '@/lib/api/areas';
import {
  bulkAssignBinsToArea,
  getBinsSummary,
  listBins,
  updateBin,
} from '@/lib/api/bins';
import { useMockQuery } from '@/providers/QueryProvider';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Badge } from '@/components/ui/Badge';
import { StatusDot } from '@/components/ui/StatusDot';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { Dialog } from '@/components/ui/Dialog';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { RwandaMapPanel } from '@/components/maps/RwandaMapPanel';
import { getStore } from '@/lib/mock/store';
import { BinFormDialog } from '@/features/bins/BinFormDialog';
import { BinDetailsDrawer } from '@/features/bins/BinDetailsDrawer';

function BinsPageInner() {
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const { success, error: toastError } = useToast();

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') ?? '');
  const [areaId, setAreaId] = useState(searchParams.get('areaId') ?? 'all');
  const [districtId, setDistrictId] = useState('all');
  const [orgId, setOrgId] = useState('all');
  const [wasteType, setWasteType] = useState<WasteType | 'all'>('all');
  const [connectivity, setConnectivity] = useState<'all' | 'online' | 'offline'>('all');
  const [fillLevel, setFillLevel] = useState<'all' | '80plus' | '95plus'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBin, setEditingBin] = useState<Bin | null>(null);
  const [drawerBin, setDrawerBin] = useState<Bin | null>(null);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkAreaId, setBulkAreaId] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const areasQuery = useMockQuery(['bins-all-areas'], listAllAreas);
  const statsQuery = useMockQuery(['bins-summary'], getBinsSummary);
  const binsQuery = useMockQuery(
    [
      'bins-list',
      debouncedSearch,
      areaId,
      districtId,
      orgId,
      wasteType,
      connectivity,
      fillLevel,
      page,
      pageSize,
    ],
    () =>
      listBins({
        search: debouncedSearch,
        areaId,
        districtId,
        orgId,
        wasteType,
        connectivity,
        fillLevel,
        page,
        pageSize,
      })
  );

  const orgById = useMemo(() => {
    const map = new Map<string, string>();
    try {
      const orgs = getStore().organizations ?? [];
      for (const o of orgs) {
        map.set(o.id, o.name);
      }
    } catch {}
    return map;
  }, []);

  const areaById = useMemo(() => {
    const map = new Map<string, BinArea>();
    for (const a of areasQuery.data ?? []) {
      map.set(a.id, a);
    }
    return map;
  }, [areasQuery.data]);

  const hasFilters =
    Boolean(searchInput) ||
    areaId !== 'all' ||
    districtId !== 'all' ||
    orgId !== 'all' ||
    wasteType !== 'all' ||
    connectivity !== 'all' ||
    fillLevel !== 'all';

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setAreaId('all');
    setDistrictId('all');
    setOrgId('all');
    setWasteType('all');
    setConnectivity('all');
    setFillLevel('all');
    setPage(1);
  };

  const handleSetMaintenance = async (bin: Bin) => {
    try {
      await updateBin(bin.id, { status: 'maintenance' });
      success('Bin moved to maintenance', bin.code);
      if (drawerBin?.id === bin.id) setDrawerBin(null);
      void binsQuery.refetch();
      void statsQuery.refetch();
    } catch (err) {
      toastError('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleBulkAssign = async () => {
    if (!bulkAreaId || selectedIds.length === 0) return;
    try {
      const updated = await bulkAssignBinsToArea(selectedIds, bulkAreaId);
      success('Bins reassigned', `${updated} bins linked to selected area`);
      setSelectedIds([]);
      setBulkModalOpen(false);
      void binsQuery.refetch();
    } catch (err) {
      toastError('Bulk assign failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleExportCsv = async () => {
    const res = await listBins({
      search: debouncedSearch,
      areaId,
      districtId,
      wasteType,
      connectivity,
      fillLevel,
      page: 1,
      pageSize: 2500,
    });
    downloadCsv(
      'wastrica-bins.csv',
      res.items.map((b) => {
        const area = b.areaId ? areaById.get(b.areaId) : undefined;
        return {
          code: b.code,
          area: area?.name ?? 'Unassigned',
          district: area ? DISTRICT_MAP[area.districtId]?.name ?? '' : '',
          wasteType: WASTE_TYPE_CONFIG[b.wasteType].label,
          capacityL: b.capacityL,
          fillPct: b.fillPct,
          online: b.online ? 'Online' : 'Offline',
          status: b.status,
        };
      }),
      [
        { key: 'code', header: 'Code' },
        { key: 'area', header: 'Bin Area' },
        { key: 'district', header: 'District' },
        { key: 'wasteType', header: 'Waste Type' },
        { key: 'capacityL', header: 'Capacity (L)' },
        { key: 'fillPct', header: 'Fill %' },
        { key: 'online', header: 'Connectivity' },
        { key: 'status', header: 'Status' },
      ]
    );
    success('Exported bins CSV', `${res.items.length} bins`);
  };

  const mapMarkers = useMemo(() => {
    return (binsQuery.data?.items ?? []).map((b) => {
      const area = b.areaId ? areaById.get(b.areaId) : undefined;
      const dist = area ? DISTRICT_MAP[area.districtId] : undefined;
      return {
        id: b.id,
        title: b.code,
        subtitle: area ? `${area.name} (${dist?.name ?? ''})` : 'Unassigned bin',
        lat: area?.lat ?? dist?.lat ?? -1.9441,
        lng: area?.lng ?? dist?.lng ?? 30.0619,
        tone: !b.online ? ('gray' as const) : b.fillPct >= 90 ? ('red' as const) : ('green' as const),
        meta: [
          { label: 'Fill level', value: `${b.fillPct}%` },
          { label: 'Stream', value: WASTE_TYPE_CONFIG[b.wasteType].label },
        ],
        actionLabel: 'Inspect telemetry',
        onAction: () => setDrawerBin(b),
      };
    });
  }, [binsQuery.data?.items, areaById]);

  const stats = statsQuery.data;

  const columns: ColumnDef<Bin>[] = [
    {
      id: 'code',
      header: 'Bin Code',
      render: (b) => (
        <div>
          <p className="font-mono text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {b.code}
          </p>
          <p className="text-[11px] text-[#7D9188]">{b.capacityL} L</p>
        </div>
      ),
    },
    {
      id: 'area',
      header: 'Bin Area',
      render: (b) => {
        const area = b.areaId ? areaById.get(b.areaId) : undefined;
        return area ? (
          <div>
            <p className="font-medium">{area.name}</p>
            <p className="text-[11.5px] text-[#7D9188]">
              {DISTRICT_MAP[area.districtId]?.name} · {area.sector}
            </p>
          </div>
        ) : (
          <Badge tone="amber">Unassigned</Badge>
        );
      },
    },
    {
      id: 'owner',
      header: 'Owner',
      render: (b) => {
        const orgName = b.orgId ? orgById.get(b.orgId) : undefined;
        return orgName ? (
          <Badge tone="green" size="sm">
            {orgName}
          </Badge>
        ) : (
          <span className="text-[12px] text-[#7D9188]">Public fleet</span>
        );
      },
    },
    {
      id: 'waste',
      header: 'Stream',
      render: (b) => (
        <Badge dotColor={WASTE_TYPE_CONFIG[b.wasteType].color}>
          {WASTE_TYPE_CONFIG[b.wasteType].label}
        </Badge>
      ),
    },
    {
      id: 'fill',
      header: 'Fill Level',
      widthClass: 'min-w-[140px]',
      render: (b) => <ProgressBar value={b.fillPct} showLabel />,
    },
    {
      id: 'connectivity',
      header: 'Connectivity',
      render: (b) => (
        <div>
          <StatusDot
            tone={b.online ? 'green' : 'red'}
            label={b.online ? t('common.online') : t('common.offline')}
          />
          <p className="text-[11px] text-[#7D9188]">{formatRelativeTime(b.lastReadingAt)}</p>
        </div>
      ),
    },
    {
      id: 'status',
      header: t('common.status'),
      render: (b) => (
        <Badge
          tone={b.status === 'active' ? 'green' : b.status === 'maintenance' ? 'amber' : 'neutral'}
          className="capitalize"
        >
          {b.status}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: '',
      align: 'right',
      render: (b) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu
            align="right"
            trigger={
              <IconButton label={`Actions for ${b.code}`} size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </IconButton>
            }
            items={[
              {
                id: 'view',
                label: t('common.viewDetails'),
                icon: <Eye className="h-3.5 w-3.5" />,
                onClick: () => setDrawerBin(b),
              },
              {
                id: 'edit',
                label: t('common.edit'),
                icon: <Edit3 className="h-3.5 w-3.5" />,
                onClick: () => {
                  setEditingBin(b);
                  setFormOpen(true);
                },
              },
              ...(b.status === 'active'
                ? [
                    {
                      id: 'maintenance',
                      label: 'Set maintenance',
                      icon: <Wrench className="h-3.5 w-3.5" />,
                      onClick: () => void handleSetMaintenance(b),
                    },
                  ]
                : []),
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={t('bins.title')}
        subtitle={`${t('bins.subtitle')} · ${formatNumber(stats?.total ?? 1962)}`}
        actions={
          <>
            <SegmentedControl<'list' | 'map'>
              ariaLabel="Switch bin view"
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
                setEditingBin(null);
                setFormOpen(true);
              }}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              {t('bins.addBin')}
            </Button>
          </>
        }
      />

      {/* 4 Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStatCard
          label="Total Bins"
          value={formatNumber(stats?.total ?? 1962)}
          icon={Trash2}
          sublabel="Deployed fleet units"
          active={connectivity === 'all' && fillLevel === 'all'}
          onClick={() => clearFilters()}
        />
        <AdminStatCard
          label="Online Telemetry"
          value={formatNumber(stats?.online ?? 1874)}
          icon={Wifi}
          sublabel="Reporting live signal"
          active={connectivity === 'online'}
          onClick={() => {
            setConnectivity('online');
            setPage(1);
          }}
        />
        <AdminStatCard
          label="Offline Sensors"
          value={formatNumber(stats?.offline ?? 88)}
          icon={WifiOff}
          sublabel="Requires inspection"
          active={connectivity === 'offline'}
          onClick={() => {
            setConnectivity('offline');
            setPage(1);
          }}
        />
        <AdminStatCard
          label="Fill ≥ 90%"
          value={formatNumber(stats?.nearlyFull ?? 41)}
          icon={AlertTriangle}
          sublabel="Priority pickup queue"
          active={fillLevel === '80plus'}
          onClick={() => {
            setFillLevel('80plus');
            setPage(1);
          }}
        />
      </div>

      {/* Filters bar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] sm:grid-cols-2 lg:grid-cols-12 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="relative lg:col-span-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D9188]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('bins.searchPlaceholder')}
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
          className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] lg:col-span-2 dark:border-[#1E3A2F] dark:bg-[#081510]"
        >
          <option value="all">{t('users.allDistricts')}</option>
          {RWANDA_DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={wasteType}
          onChange={(e) => {
            setWasteType(e.target.value as WasteType | 'all');
            setPage(1);
          }}
          aria-label="Filter by waste stream"
          className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] lg:col-span-2 dark:border-[#1E3A2F] dark:bg-[#081510]"
        >
          <option value="all">All waste types</option>
          {ALL_WASTE_TYPES.map((w) => (
            <option key={w} value={w}>
              {WASTE_TYPE_CONFIG[w].label}
            </option>
          ))}
        </select>

        <select
          value={orgId}
          onChange={(e) => {
            setOrgId(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by owner"
          className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] lg:col-span-2 dark:border-[#1E3A2F] dark:bg-[#081510]"
        >
          <option value="all">All owners</option>
          <option value="none">Public fleet</option>
          {Array.from(orgById.entries()).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>

        <select
          value={connectivity}
          onChange={(e) => {
            setConnectivity(e.target.value as typeof connectivity);
            setPage(1);
          }}
          aria-label="Filter by connectivity"
          className="h-9 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] lg:col-span-2 dark:border-[#1E3A2F] dark:bg-[#081510]"
        >
          <option value="all">All connectivity</option>
          <option value="online">{t('common.online')}</option>
          <option value="offline">{t('common.offline')}</option>
        </select>

        <div className="flex items-center gap-2 lg:col-span-3">
          <select
            value={fillLevel}
            onChange={(e) => {
              setFillLevel(e.target.value as typeof fillLevel);
              setPage(1);
            }}
            aria-label="Filter by fill threshold"
            className="h-9 flex-1 rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] dark:border-[#1E3A2F] dark:bg-[#081510]"
          >
            <option value="all">All fill levels</option>
            <option value="80plus">80% and above</option>
            <option value="95plus">95% and above (Urgent)</option>
          </select>
          {hasFilters && (
            <IconButton label={t('common.clearFilters')} onClick={clearFilters} variant="outline">
              <X className="h-4 w-4" />
            </IconButton>
          )}
        </div>
      </div>

      {/* Bulk assign bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#01402E]/30 bg-[#E6F0EC] px-4 py-2.5 text-[13px] dark:border-[#10B981]/30 dark:bg-[#10B981]/15">
          <span className="font-semibold text-[#01402E] dark:text-[#6EE7B7]">
            {t('common.selectedCount', { count: selectedIds.length })}
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setBulkAreaId((areasQuery.data ?? [])[0]?.id ?? '');
                setBulkModalOpen(true);
              }}
            >
              Assign to Bin Area
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      )}

      {viewMode === 'map' ? (
        <RwandaMapPanel markers={mapMarkers} height={460} />
      ) : binsQuery.error ? (
        <ErrorState onRetry={() => void binsQuery.refetch()} />
      ) : (
        <DataTable
          data={binsQuery.data?.items ?? []}
          columns={columns}
          rowKey={(b) => b.id}
          loading={binsQuery.isLoading}
          selectable
          selectedIds={selectedIds}
          onToggleSelect={(id) =>
            setSelectedIds((prev) =>
              prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
            )
          }
          onToggleSelectAll={(checked) => {
            const ids = (binsQuery.data?.items ?? []).map((b) => b.id);
            setSelectedIds(checked ? ids : []);
          }}
          onRowClick={(b) => setDrawerBin(b)}
          emptyState={
            <EmptyState
              icon={<Trash2 className="h-5 w-5" />}
              title="No matching bins"
              description="Adjust filters or register a new smart bin."
              actionLabel={hasFilters ? t('common.clearFilters') : undefined}
              onAction={hasFilters ? clearFilters : undefined}
            />
          }
          footer={
            binsQuery.data && binsQuery.data.total > 0 ? (
              <Pagination
                page={page}
                pageSize={pageSize}
                total={binsQuery.data.total}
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

      <BinFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingBin(null);
        }}
        bin={editingBin}
        areas={areasQuery.data ?? []}
        onSaved={() => {
          void binsQuery.refetch();
          void statsQuery.refetch();
        }}
      />

      <BinDetailsDrawer
        bin={drawerBin}
        area={drawerBin?.areaId ? areaById.get(drawerBin.areaId) : undefined}
        onClose={() => setDrawerBin(null)}
        onEdit={(b) => {
          setDrawerBin(null);
          setEditingBin(b);
          setFormOpen(true);
        }}
        onSetMaintenance={(b) => void handleSetMaintenance(b)}
      />

      <Dialog
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        title="Assign Selected Bins to Area"
        subtitle={`Reassign ${selectedIds.length} selected bins to a collection zone.`}
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setBulkModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void handleBulkAssign()}>Assign bins</Button>
          </>
        }
      >
        <Select
          label="Destination Bin Area"
          value={bulkAreaId}
          onChange={(e) => setBulkAreaId(e.target.value)}
          options={(areasQuery.data ?? []).map((a) => ({
            value: a.id,
            label: `${a.name} (${DISTRICT_MAP[a.districtId]?.name ?? a.districtId})`,
          }))}
        />
      </Dialog>
    </div>
  );
}

export default function AdminBinsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#7D9188]">Loading bins...</div>}>
      <BinsPageInner />
    </Suspense>
  );
}

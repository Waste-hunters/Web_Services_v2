'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Tabs } from '@/components/ui/Tabs';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { MultiSelectChips } from '@/components/ui/MultiSelectChips';
import { EmptyState } from '@/components/ui/EmptyState';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DriverSelect } from '@/components/ui/DriverSelect';
import { KanbanBoard } from '@/components/ui/KanbanBoard';
import { WeekCalendar } from '@/components/ui/WeekCalendar';
import { CollectionDrawer } from '@/features/company/CollectionDrawer';
import { ScheduleCollectionDialog } from '@/features/company/ScheduleCollectionDialog';
import { useCompanyPortal } from '../layout';
import { useMockQuery } from '@/providers/QueryProvider';
import { useToast } from '@/providers/ToastProvider';
import { ALL_WASTE_TYPES, DISTRICT_MAP, WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import { COLLECTION_STATUS_CONFIG, COMPANY_SERVICE_DISTRICT_IDS } from '@/lib/constants/company';
import {
  assignDriverToCollection,
  bulkCollectionAction,
  duplicateCollection,
  listCompanyCollections,
  updateCollectionStatus,
  type CollectionsTab,
} from '@/lib/api/company/collections';
import { getStore } from '@/lib/mock/store';
import { downloadCsv } from '@/lib/utils';
import type { WasteType } from '@/types/admin';
import type { CompanyCollection, CompanyCollectionStatus } from '@/types/company';

function CollectionsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast, success, error } = useToast();
  const { refreshTick, portalStatus, triggerRefresh } = useCompanyPortal();

  const initialTab = (searchParams.get('tab') as CollectionsTab) || 'today';
  const initialStatus =
    (searchParams.get('status') as CompanyCollectionStatus | 'all') || 'all';
  const initialDriver = searchParams.get('driverId') || 'all';
  const initialDistrict = searchParams.get('districtId') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [tab, setTab] = useState<CollectionsTab>(initialTab);
  const [view, setView] = useState<'list' | 'board' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState<CompanyCollectionStatus | 'all'>(initialStatus);
  const [districtFilter, setDistrictFilter] = useState<string>(initialDistrict);
  const [driverFilter, setDriverFilter] = useState<string>(initialDriver);
  const [wasteTypes, setWasteTypes] = useState<WasteType[]>([]);
  const [search, setSearch] = useState<string>(initialSearch);
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<'scheduledDate' | 'areaName' | 'estimatedKg' | 'status'>(
    'scheduledDate'
  );
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drawerCollectionId, setDrawerCollectionId] = useState<string | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [slotPrefill, setSlotPrefill] = useState<{ date?: string; time?: string }>({});
  const [bulkDriverModal, setBulkDriverModal] = useState(false);
  const [bulkDriverId, setBulkDriverId] = useState('');
  const [bulkCancelOpen, setBulkCancelOpen] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);

  const pageSize = 12;

  const { data, isLoading, refetch } = useMockQuery(
    [
      'company-cols',
      tab,
      statusFilter,
      districtFilter,
      driverFilter,
      wasteTypes.join(','),
      search,
      dateFrom,
      dateTo,
      page,
      sortBy,
      sortDir,
      refreshTick,
    ],
    () =>
      listCompanyCollections({
        tab,
        status: statusFilter,
        districtId: districtFilter,
        driverId: driverFilter,
        wasteTypes,
        search,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        page,
        pageSize,
        sortKey: sortBy,
        sortDir,
      })
  );

  const db = getStore();
  const drivers = db.companyDrivers;
  const driverMap = useMemo(() => new Map(drivers.map((d) => [d.id, d])), [drivers]);

  const activeDrawerCollection = useMemo(
    () =>
      drawerCollectionId
        ? db.companyCollections.find((c) => c.id === drawerCollectionId) ?? null
        : null,
    [db.companyCollections, drawerCollectionId]
  );

  const handleTabChange = (nextTab: CollectionsTab) => {
    setTab(nextTab);
    setPage(1);
    setSelectedIds([]);
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set('tab', nextTab);
    router.replace(`/company/collections?${nextParams.toString()}`, { scroll: false });
  };

  const handleAssignInline = async (collection: CompanyCollection, driverId: string) => {
    try {
      const res = await assignDriverToCollection(collection.id, driverId);
      const drv = driverMap.get(driverId);
      triggerRefresh();
      refetch();
      toast({
        variant: 'success',
        title: `Assigned ${drv?.name ?? 'driver'}`,
        description: `${collection.code} · ${collection.areaName}`,
        actionLabel: 'Undo',
        onAction: () => {
          void assignDriverToCollection(collection.id, res.previousDriverId).then(() => {
            triggerRefresh();
            refetch();
          });
        },
      });
    } catch (err) {
      error('Assignment failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleStatusChange = async (
    collection: CompanyCollection,
    nextStatus: CompanyCollectionStatus
  ) => {
    try {
      await updateCollectionStatus(collection.id, nextStatus);
      success(
        `${collection.code} updated`,
        `Status changed to ${COLLECTION_STATUS_CONFIG[nextStatus].label}`
      );
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Could not update status', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDuplicate = async (collection: CompanyCollection) => {
    try {
      const copy = await duplicateCollection(collection.id);
      success('Collection duplicated', `Created ${copy.code} for tomorrow.`);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Duplicate failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleBulkAssign = async () => {
    if (!bulkDriverId || selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      await bulkCollectionAction(selectedIds, 'assign_driver', { driverId: bulkDriverId });
      success('Bulk assigned', `${selectedIds.length} collections updated.`);
      setSelectedIds([]);
      setBulkDriverModal(false);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Bulk action failed', err instanceof Error ? err.message : undefined);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkReschedule = async () => {
    setBulkBusy(true);
    try {
      await bulkCollectionAction(selectedIds, 'reschedule_tomorrow');
      success('Rescheduled to tomorrow', `${selectedIds.length} collections moved.`);
      setSelectedIds([]);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Reschedule failed', err instanceof Error ? err.message : undefined);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkCancel = async () => {
    setBulkBusy(true);
    try {
      await bulkCollectionAction(selectedIds, 'cancel', { reason: 'Bulk cancelled by operations' });
      success('Collections cancelled', `${selectedIds.length} pickups cancelled.`);
      setSelectedIds([]);
      setBulkCancelOpen(false);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Cancel failed', err instanceof Error ? err.message : undefined);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleExportCsv = () => {
    const rows = data?.allFiltered ?? [];
    downloadCsv(
      `wastrica-collections-${tab}.csv`,
      rows.map((c) => ({
        Code: c.code,
        Date: c.scheduledDate,
        Window: `${c.windowStart}-${c.windowEnd}`,
        Area: c.areaName,
        District: DISTRICT_MAP[c.districtId]?.name ?? c.districtId,
        Status: COLLECTION_STATUS_CONFIG[c.status].label,
        Priority: c.priority,
        Driver: c.driverId ? driverMap.get(c.driverId)?.name ?? 'Unassigned' : 'Unassigned',
        EstKg: c.estimatedKg,
        CollectedKg: c.collectedKg,
      })),
      [
        { key: 'Code', header: 'Code' },
        { key: 'Date', header: 'Date' },
        { key: 'Window', header: 'Window' },
        { key: 'Area', header: 'Area' },
        { key: 'District', header: 'District' },
        { key: 'Status', header: 'Status' },
        { key: 'Priority', header: 'Priority' },
        { key: 'Driver', header: 'Driver' },
        { key: 'EstKg', header: 'Estimated Kg' },
        { key: 'CollectedKg', header: 'Collected Kg' },
      ]
    );
    success('CSV exported', `Downloaded ${rows.length} collection rows.`);
  };

  const stats = data?.tabStats;

  const columns: ColumnDef<CompanyCollection>[] = [
    {
      id: 'scheduledDate',
      header: 'Pickup & Window',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {row.code} · {row.areaName}
          </p>
          <p className="text-[11.5px] text-[#7D9188] tabular-nums">
            {row.scheduledDate} · {row.windowStart}–{row.windowEnd}
          </p>
        </div>
      ),
    },
    {
      id: 'areaName',
      header: 'Region & Waste',
      sortable: true,
      render: (row) => (
        <div className="space-y-1">
          <p className="text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
            {DISTRICT_MAP[row.districtId]?.name ?? row.districtId} · {row.sector}
          </p>
          <div className="flex flex-wrap gap-1">
            {row.wasteTypes.slice(0, 2).map((wt) => (
              <Badge key={wt} dotColor={WASTE_TYPE_CONFIG[wt].color}>
                {WASTE_TYPE_CONFIG[wt].label}
              </Badge>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'driver',
      header: 'Driver',
      render: (row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DriverSelect
            drivers={drivers}
            value={row.driverId}
            targetLat={row.lat}
            targetLng={row.lng}
            disabled={portalStatus.readOnly || row.status === 'completed' || row.status === 'cancelled'}
            onSelect={(drvId) => handleAssignInline(row, drvId)}
          />
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Status & Progress',
      sortable: true,
      render: (row) => {
        const cfg = COLLECTION_STATUS_CONFIG[row.status];
        const tone =
          row.status === 'completed'
            ? 'green'
            : row.status === 'in_progress'
              ? 'blue'
              : row.status === 'pending'
                ? 'amber'
                : row.status === 'delayed'
                  ? 'red'
                  : 'neutral';
        return (
          <div className="w-36 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Badge tone={tone} dotColor={cfg.color}>
                {cfg.label}
              </Badge>
              {row.delayedMinutes && row.status !== 'completed' && (
                <span className="text-[11px] font-semibold tabular-nums text-[#DC2626]">
                  +{row.delayedMinutes}m
                </span>
              )}
            </div>
            <ProgressBar value={row.progressPct} />
          </div>
        );
      },
    },
    {
      id: 'estimatedKg',
      header: 'Load',
      sortable: true,
      align: 'right',
      render: (row) => (
        <div className="tabular-nums">
          <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {row.status === 'completed' ? `${row.collectedKg} kg` : `~${row.estimatedKg} kg`}
          </p>
          <p className="text-[11px] text-[#7D9188]">{row.bins.length} bins</p>
        </div>
      ),
    },
    {
      id: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu
            trigger={
              <button
                type="button"
                aria-label={`Actions for ${row.code}`}
                className="rounded-lg p-1.5 text-[#7D9188] hover:bg-[#F0F5F2] hover:text-[#102A22] dark:hover:bg-[#132E24]"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
            items={[
              {
                id: 'inspect',
                label: 'Inspect details',
                onClick: () => setDrawerCollectionId(row.id),
              },
              ...(row.status === 'pending' && !portalStatus.readOnly
                ? [
                    {
                      id: 'start',
                      label: 'Start collection',
                      icon: <Play className="h-3.5 w-3.5" />,
                      onClick: () => void handleStatusChange(row, 'in_progress'),
                    },
                  ]
                : []),
              ...(row.status === 'in_progress' && !portalStatus.readOnly
                ? [
                    {
                      id: 'complete',
                      label: 'Mark completed',
                      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
                      onClick: () => void handleStatusChange(row, 'completed'),
                    },
                  ]
                : []),
              ...(!portalStatus.readOnly && portalStatus.canSchedule
                ? [
                    {
                      id: 'duplicate',
                      label: 'Duplicate for tomorrow',
                      icon: <Copy className="h-3.5 w-3.5" />,
                      onClick: () => void handleDuplicate(row),
                    },
                  ]
                : []),
              ...(row.status !== 'completed' && row.status !== 'cancelled' && !portalStatus.readOnly
                ? [
                    {
                      id: 'cancel',
                      label: 'Cancel collection',
                      icon: <XCircle className="h-3.5 w-3.5" />,
                      danger: true,
                      separatorBefore: true,
                      onClick: () => void handleStatusChange(row, 'cancelled'),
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
        title="Collections Management"
        subtitle="Schedule, dispatch, and track waste collection runs across Kigali & Bugesera."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!portalStatus.canSchedule || portalStatus.readOnly}
              onClick={() => {
                setSlotPrefill({});
                setScheduleOpen(true);
              }}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Schedule collection
            </Button>
          </div>
        }
      />

      {/* 5 Clickable Summary Cards */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <AdminStatCard
          label="Today"
          value={stats?.todayTotal ?? 90}
          sublabel="Scheduled pickups"
          icon={CalendarDays}
          active={tab === 'today' && statusFilter === 'all'}
          onClick={() => {
            setTab('today');
            setStatusFilter('all');
          }}
        />
        <AdminStatCard
          label="Pending"
          value={stats?.pending ?? 37}
          sublabel="Awaiting pickup"
          icon={Clock}
          active={statusFilter === 'pending'}
          onClick={() => {
            setTab('today');
            setStatusFilter('pending');
          }}
        />
        <AdminStatCard
          label="In Progress"
          value={stats?.inProgress ?? 12}
          sublabel="Active on route"
          icon={Truck}
          active={statusFilter === 'in_progress'}
          onClick={() => {
            setTab('today');
            setStatusFilter('in_progress');
          }}
        />
        <AdminStatCard
          label="Completed"
          value={stats?.completed ?? 41}
          sublabel="Finished today"
          icon={CheckCircle2}
          active={statusFilter === 'completed'}
          onClick={() => {
            setTab('today');
            setStatusFilter('completed');
          }}
        />
        <AdminStatCard
          label="Delayed"
          value={stats?.delayed ?? 3}
          sublabel="Requires follow-up"
          icon={AlertTriangle}
          active={statusFilter === 'delayed'}
          onClick={() => {
            setTab('today');
            setStatusFilter('delayed');
          }}
        />
      </section>

      {/* Tabs + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6ECE9] pb-3 dark:border-[#1E3A2F]">
        <Tabs
          activeTab={tab}
          onChange={handleTabChange}
          tabs={[
            { id: 'today', label: 'Today', count: stats?.todayTotal ?? 90 },
            { id: 'upcoming', label: 'Upcoming', count: stats?.upcomingCount ?? 24 },
            { id: 'history', label: 'History', count: stats?.historyCount ?? 80 },
            { id: 'all', label: 'All', count: stats?.allCount ?? 194 },
          ]}
        />

        <SegmentedControl
          ariaLabel="Collections view mode"
          value={view}
          onChange={(v) => setView(v)}
          options={[
            { value: 'list', label: 'List' },
            { value: 'board', label: 'Board' },
            { value: 'calendar', label: 'Calendar' },
          ]}
        />
      </div>

      {/* Filters Toolbar */}
      <div className="space-y-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7D9188]" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search code, bin area, sector, or driver..."
              className="pl-9"
            />
          </div>

          <Select
            aria-label="Filter by region"
            value={districtFilter}
            options={[
              { value: 'all', label: 'All regions' },
              ...COMPANY_SERVICE_DISTRICT_IDS.map((id) => ({
                value: id,
                label: DISTRICT_MAP[id]?.name ?? id,
              })),
            ]}
            onChange={(e) => {
              setDistrictFilter(e.target.value);
              setPage(1);
            }}
          />

          <Select
            aria-label="Filter by status"
            value={statusFilter}
            options={[
              { value: 'all', label: 'All statuses' },
              ...Object.entries(COLLECTION_STATUS_CONFIG).map(([key, cfg]) => ({
                value: key,
                label: cfg.label,
              })),
            ]}
            onChange={(e) => {
              setStatusFilter(e.target.value as CompanyCollectionStatus | 'all');
              setPage(1);
            }}
          />

          <Select
            aria-label="Filter by driver"
            value={driverFilter}
            options={[
              { value: 'all', label: 'All drivers' },
              { value: 'unassigned', label: 'Unassigned only' },
              ...drivers
                .filter((d) => d.active)
                .map((d) => ({ value: d.id, label: d.name })),
            ]}
            onChange={(e) => {
              setDriverFilter(e.target.value);
              setPage(1);
            }}
          />

          <div className="flex items-center gap-1.5">
            <Input
              type="date"
              aria-label="Date from"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <Input
              type="date"
              aria-label="Date to"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>

        <MultiSelectChips
          label="Waste stream filter"
          value={wasteTypes}
          onChange={(next) => {
            setWasteTypes(next);
            setPage(1);
          }}
          options={ALL_WASTE_TYPES.map((type) => ({
            value: type,
            label: WASTE_TYPE_CONFIG[type].label,
            color: WASTE_TYPE_CONFIG[type].color,
          }))}
        />
      </div>

      {/* Bulk action bar */}
      {view === 'list' && selectedIds.length > 0 && !portalStatus.readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#01402E]/30 bg-[#E6F0EC] px-4 py-2.5 dark:border-[#1E3A2F] dark:bg-[#133829]">
          <span className="text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {selectedIds.length} collection(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => setBulkDriverModal(true)}>
              Assign driver
            </Button>
            {portalStatus.canSchedule && (
              <Button
                variant="outline"
                size="sm"
                loading={bulkBusy}
                onClick={handleBulkReschedule}
              >
                Reschedule tomorrow
              </Button>
            )}
            <Button variant="danger" size="sm" onClick={() => setBulkCancelOpen(true)}>
              Cancel selected
            </Button>
          </div>
        </div>
      )}

      {/* Main Content View */}
      {view === 'list' && (
        <DataTable
          data={data?.items ?? []}
          columns={columns}
          rowKey={(row) => row.id}
          loading={isLoading && !data}
          selectable={!portalStatus.readOnly}
          selectedIds={selectedIds}
          onToggleSelect={(id) =>
            setSelectedIds((prev) =>
              prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
            )
          }
          onToggleSelectAll={(checked) =>
            setSelectedIds(checked ? (data?.items ?? []).map((i) => i.id) : [])
          }
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={(colId) => {
            const key = colId as typeof sortBy;
            if (sortBy === key) {
              setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
            } else {
              setSortBy(key);
              setSortDir('asc');
            }
          }}
          onRowClick={(row) => setDrawerCollectionId(row.id)}
          emptyState={
            <EmptyState
              icon={<Truck className="h-5 w-5" />}
              title="No matching collections"
              description="Try clearing search keywords or expanding the selected date window."
            />
          }
          footer={
            (data?.total ?? 0) > 0 && (
              <Pagination
                page={data?.page ?? page}
                pageSize={pageSize}
                total={data?.total ?? 0}
                onPageChange={setPage}
              />
            )
          }
        />
      )}

      {view === 'board' && (
        <KanbanBoard
          items={data?.allFiltered ?? []}
          drivers={drivers}
          readOnly={portalStatus.readOnly}
          onOpenCollection={(col) => setDrawerCollectionId(col.id)}
          onMoveStatus={(col, next) => void handleStatusChange(col, next)}
          onAssignDriver={(col, drvId) => void handleAssignInline(col, drvId)}
        />
      )}

      {view === 'calendar' && (
        <WeekCalendar
          items={data?.allFiltered ?? []}
          readOnly={portalStatus.readOnly}
          canSchedule={portalStatus.canSchedule}
          onSelectCollection={(col) => setDrawerCollectionId(col.id)}
          onCreateSlot={(dateIso, startTime) => {
            setSlotPrefill({ date: dateIso, time: startTime });
            setScheduleOpen(true);
          }}
        />
      )}

      <CollectionDrawer
        collection={activeDrawerCollection}
        drivers={drivers}
        readOnly={portalStatus.readOnly}
        canSchedule={portalStatus.canSchedule}
        onClose={() => setDrawerCollectionId(null)}
        onChanged={() => {
          triggerRefresh();
          refetch();
        }}
      />

      <ScheduleCollectionDialog
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        initialDate={slotPrefill.date}
        initialStartTime={slotPrefill.time}
        canSchedule={portalStatus.canSchedule}
        onCreated={() => {
          triggerRefresh();
          refetch();
        }}
      />

      <Dialog
        open={bulkDriverModal}
        onClose={() => setBulkDriverModal(false)}
        title="Assign Driver to Selected Collections"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <Select
            aria-label="Select active driver"
            value={bulkDriverId}
            options={[
              { value: '', label: 'Select active driver...' },
              ...drivers
                .filter((d) => d.active && (d.status === 'available' || d.status === 'on_route'))
                .map((d) => ({
                  value: d.id,
                  label: `${d.name} (${d.stopsAssignedToday}/8 stops)`,
                })),
            ]}
            onChange={(e) => setBulkDriverId(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBulkDriverModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!bulkDriverId}
              loading={bulkBusy}
              onClick={handleBulkAssign}
            >
              Assign {selectedIds.length} stops
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={bulkCancelOpen}
        onClose={() => setBulkCancelOpen(false)}
        onConfirm={handleBulkCancel}
        title={`Cancel ${selectedIds.length} collections?`}
        description="Selected scheduled pickups will be marked cancelled."
        confirmLabel="Cancel collections"
        tone="danger"
        loading={bulkBusy}
      />
    </div>
  );
}

export default function CompanyCollectionsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#7D9188]">Loading collections...</div>}>
      <CollectionsPageInner />
    </Suspense>
  );
}

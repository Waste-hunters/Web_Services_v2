'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Award,
  Clock,
  Coffee,
  Info,
  MoreHorizontal,
  Plus,
  Search,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Tabs } from '@/components/ui/Tabs';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Tooltip } from '@/components/ui/Tooltip';
import { ShiftGrid } from '@/components/ui/ShiftGrid';
import { BarChart } from '@/components/charts/BarChart';
import { DriverFormDialog } from '@/features/company/DriverFormDialog';
import { useCompanyPortal } from '../layout';
import { useMockQuery } from '@/providers/QueryProvider';
import { useToast } from '@/providers/ToastProvider';
import { DISTRICT_MAP } from '@/lib/constants/admin';
import {
  COMPANY_SERVICE_DISTRICT_IDS,
  DRIVER_STATUS_CONFIG,
  VEHICLE_TYPE_CONFIG,
} from '@/lib/constants/company';
import {
  computeDriverPerformanceScore,
  copyPreviousWeekShifts,
  deactivateCompanyDriver,
  getWeeklyShifts,
  listCompanyDrivers,
  saveWeeklyShifts,
  setCompanyDriverStatus,
} from '@/lib/api/company/drivers';
import type {
  CompanyDriverProfile,
  CompanyDriverStatus,
  DayOfWeek,
  DriverShift,
  ShiftType,
  VehicleType,
} from '@/types/company';

type DriversTab = 'drivers' | 'availability' | 'performance';

function DriversPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success, error } = useToast();
  const { refreshTick, portalStatus, triggerRefresh } = useCompanyPortal();

  const initialTab = (searchParams.get('tab') as DriversTab) || 'drivers';
  const [tab, setTab] = useState<DriversTab>(initialTab);
  const [layoutMode, setLayoutMode] = useState<'table' | 'cards'>('table');
  const [statusFilter, setStatusFilter] = useState<CompanyDriverStatus | 'all'>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [vehicleFilter, setVehicleFilter] = useState<VehicleType | 'all'>('all');
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<CompanyDriverProfile | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<CompanyDriverProfile | null>(null);

  // Off-duty reassign guard modal
  const [reassignDialog, setReassignDialog] = useState<{
    driver: CompanyDriverProfile;
    activeCount: number;
  } | null>(null);
  const [reassignToId, setReassignToId] = useState('');
  const [busy, setBusy] = useState(false);

  // Availability grid local draft state
  const [shifts, setShifts] = useState<DriverShift[]>([]);
  const [shiftsDirty, setShiftsDirty] = useState(false);
  const [savingShifts, setSavingShifts] = useState(false);

  const { data, isLoading, refetch } = useMockQuery(
    ['company-drivers', statusFilter, regionFilter, vehicleFilter, search, refreshTick],
    () =>
      listCompanyDrivers({
        status: statusFilter,
        districtId: regionFilter,
        vehicleType: vehicleFilter,
        search,
      })
  );

  useEffect(() => {
    let cancelled = false;
    void getWeeklyShifts().then((res) => {
      if (!cancelled) {
        setShifts(res);
        setShiftsDirty(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [refreshTick]);

  const handleTabChange = (nextTab: DriversTab) => {
    setTab(nextTab);
    const next = new URLSearchParams(searchParams.toString());
    next.set('tab', nextTab);
    router.replace(`/company/drivers?${next.toString()}`, { scroll: false });
  };

  const handleStatusChange = async (
    driver: CompanyDriverProfile,
    nextStatus: CompanyDriverStatus
  ) => {
    try {
      await setCompanyDriverStatus(driver.id, nextStatus);
      success(
        `${driver.name} updated`,
        `Status set to ${DRIVER_STATUS_CONFIG[nextStatus].label}`
      );
      triggerRefresh();
      refetch();
    } catch (err) {
      const e = err as Error & { activeCount?: number };
      if (e.activeCount && e.activeCount > 0) {
        setReassignToId('');
        setReassignDialog({ driver, activeCount: e.activeCount });
      } else {
        error('Could not update status', e.message);
      }
    }
  };

  const handleConfirmReassignOffDuty = async () => {
    if (!reassignDialog || !reassignToId) return;
    setBusy(true);
    try {
      await setCompanyDriverStatus(reassignDialog.driver.id, 'off_duty', reassignToId);
      success(
        'Reassigned & marked Off Duty',
        `${reassignDialog.activeCount} collection(s) transferred.`
      );
      setReassignDialog(null);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Reassign failed', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    setBusy(true);
    try {
      await deactivateCompanyDriver(deactivateTarget.id);
      success('Driver deactivated', `${deactivateTarget.name} removed from active dispatch.`);
      setDeactivateTarget(null);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Deactivation failed', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleShiftCellChange = (driverId: string, day: DayOfWeek, next: ShiftType) => {
    setShifts((prev) =>
      prev.map((row) =>
        row.driverId === driverId
          ? { ...row, shifts: { ...row.shifts, [day]: next } }
          : row
      )
    );
    setShiftsDirty(true);
  };

  const handleSaveShifts = async () => {
    setSavingShifts(true);
    try {
      await saveWeeklyShifts(shifts);
      setShiftsDirty(false);
      success('Weekly shift grid saved', 'Availability schedule synced for all active drivers.');
      triggerRefresh();
    } catch (err) {
      error('Could not save shifts', err instanceof Error ? err.message : undefined);
    } finally {
      setSavingShifts(false);
    }
  };

  const handleCopyLastWeek = async () => {
    try {
      const next = await copyPreviousWeekShifts();
      setShifts(next);
      setShiftsDirty(false);
      success('Copied previous week schedule', 'Shift assignments rotated and applied.');
    } catch (err) {
      error('Copy failed', err instanceof Error ? err.message : undefined);
    }
  };

  const rankedDrivers = useMemo(() => {
    return [...(data?.allDrivers ?? [])]
      .map((d) => ({
        driver: d,
        score: computeDriverPerformanceScore(d),
      }))
      .sort((a, b) => b.score - a.score);
  }, [data?.allDrivers]);

  const topPerformer = rankedDrivers[0];

  const columns: ColumnDef<CompanyDriverProfile>[] = [
    {
      id: 'name',
      header: 'Driver',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.name} size="sm" />
          <div>
            <Link
              href={`/company/drivers/${row.id}`}
              className="font-semibold text-[#102A22] hover:text-[#01402E] hover:underline dark:text-[#E8F1ED] dark:hover:text-[#6EE7B7]"
            >
              {row.name}
            </Link>
            <p className="text-[11.5px] text-[#7D9188]">{row.phone}</p>
          </div>
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      render: (row) => {
        const cfg = DRIVER_STATUS_CONFIG[row.status];
        const tone =
          row.status === 'available'
            ? 'green'
            : row.status === 'on_route'
              ? 'blue'
              : row.status === 'on_break'
                ? 'amber'
                : 'neutral';
        return (
          <Badge tone={tone} dotColor={cfg.color}>
            {cfg.label}
          </Badge>
        );
      },
    },
    {
      id: 'vehicle',
      header: 'Vehicle',
      render: (row) => (
        <div>
          <p className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{row.vehicle.plate}</p>
          <p className="text-[11.5px] text-[#7D9188]">
            {VEHICLE_TYPE_CONFIG[row.vehicle.type].label} · {row.vehicle.capacityKg} kg
          </p>
        </div>
      ),
    },
    {
      id: 'regions',
      header: 'Regions',
      render: (row) => (
        <span className="text-[12px] text-[#475E54] dark:text-[#A4B8AF]">
          {row.assignedRegions.map((id) => DISTRICT_MAP[id]?.name ?? id).join(', ')}
        </span>
      ),
    },
    {
      id: 'stops',
      header: 'Today Stops',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#102A22] tabular-nums dark:text-[#E8F1ED]">
          {row.stopsCompletedToday} / {row.stopsAssignedToday}
        </span>
      ),
    },
    {
      id: 'onTime',
      header: 'On-Time',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#01402E] tabular-nums dark:text-[#6EE7B7]">
          {row.onTimeRate}%
        </span>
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
                aria-label={`Actions for ${row.name}`}
                className="rounded-lg p-1.5 text-[#7D9188] hover:bg-[#F0F5F2] hover:text-[#102A22] dark:hover:bg-[#132E24]"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
            items={[
              {
                id: 'detail',
                label: 'View driver profile',
                onClick: () => router.push(`/company/drivers/${row.id}`),
              },
              ...(!portalStatus.readOnly
                ? [
                    {
                      id: 'edit',
                      label: 'Edit driver',
                      onClick: () => {
                        setEditingDriver(row);
                        setFormOpen(true);
                      },
                    },
                    {
                      id: 'available',
                      label: 'Set Available',
                      onClick: () => void handleStatusChange(row, 'available'),
                    },
                    {
                      id: 'break',
                      label: 'Set On Break',
                      onClick: () => void handleStatusChange(row, 'on_break'),
                    },
                    {
                      id: 'off',
                      label: 'Set Off Duty',
                      onClick: () => void handleStatusChange(row, 'off_duty'),
                    },
                    {
                      id: 'deactivate',
                      label: 'Deactivate driver',
                      danger: true,
                      separatorBefore: true,
                      onClick: () => setDeactivateTarget(row),
                    },
                  ]
                : []),
            ]}
          />
        </div>
      ),
    },
  ];

  const stats = data?.stats;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Driver Management"
        subtitle="Manage your 24 waste collection operators, vehicles, weekly shifts, and KPIs."
        actions={
          <Button
            variant="primary"
            size="sm"
            disabled={portalStatus.readOnly}
            onClick={() => {
              setEditingDriver(null);
              setFormOpen(true);
            }}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add driver
          </Button>
        }
      />

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStatCard
          label="Total Drivers"
          value={stats?.total ?? 24}
          sublabel="Registered operators"
          icon={Users}
          active={statusFilter === 'all'}
          onClick={() => setStatusFilter('all')}
        />
        <AdminStatCard
          label="Available"
          value={stats?.available ?? 6}
          sublabel="Ready for dispatch"
          icon={UserCheck}
          active={statusFilter === 'available'}
          onClick={() => setStatusFilter('available')}
        />
        <AdminStatCard
          label="On Route"
          value={stats?.onRoute ?? 12}
          sublabel="Executing pickups"
          icon={Truck}
          active={statusFilter === 'on_route'}
          onClick={() => setStatusFilter('on_route')}
        />
        <AdminStatCard
          label="On Break"
          value={stats?.onBreak ?? 3}
          sublabel="Scheduled rest"
          icon={Coffee}
          active={statusFilter === 'on_break'}
          onClick={() => setStatusFilter('on_break')}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6ECE9] pb-3 dark:border-[#1E3A2F]">
        <Tabs
          activeTab={tab}
          onChange={handleTabChange}
          tabs={[
            { id: 'drivers', label: 'Drivers', count: stats?.total ?? 24 },
            { id: 'availability', label: 'Availability Schedule' },
            { id: 'performance', label: 'Performance' },
          ]}
        />

        {tab === 'drivers' && (
          <SegmentedControl
            ariaLabel="Driver list layout"
            value={layoutMode}
            onChange={(v) => setLayoutMode(v)}
            options={[
              { value: 'table', label: 'Table' },
              { value: 'cards', label: 'Cards' },
            ]}
          />
        )}
      </div>

      {/* Tab 1: Drivers Directory */}
      {tab === 'drivers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] sm:grid-cols-2 lg:grid-cols-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7D9188]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, plate..."
                className="pl-9"
              />
            </div>

            <Select
              aria-label="Filter drivers by status"
              value={statusFilter}
              options={[
                { value: 'all', label: 'All statuses' },
                ...Object.entries(DRIVER_STATUS_CONFIG).map(([key, cfg]) => ({
                  value: key,
                  label: cfg.label,
                })),
              ]}
              onChange={(e) => setStatusFilter(e.target.value as CompanyDriverStatus | 'all')}
            />

            <Select
              aria-label="Filter drivers by region"
              value={regionFilter}
              options={[
                { value: 'all', label: 'All service regions' },
                ...COMPANY_SERVICE_DISTRICT_IDS.map((id) => ({
                  value: id,
                  label: DISTRICT_MAP[id]?.name ?? id,
                })),
              ]}
              onChange={(e) => setRegionFilter(e.target.value)}
            />

            <Select
              aria-label="Filter drivers by vehicle type"
              value={vehicleFilter}
              options={[
                { value: 'all', label: 'All vehicle types' },
                ...Object.entries(VEHICLE_TYPE_CONFIG).map(([key, cfg]) => ({
                  value: key,
                  label: cfg.label,
                })),
              ]}
              onChange={(e) => setVehicleFilter(e.target.value as VehicleType | 'all')}
            />
          </div>

          {layoutMode === 'table' ? (
            <DataTable
              data={data?.items ?? []}
              columns={columns}
              rowKey={(row) => row.id}
              loading={isLoading && !data}
              onRowClick={(row) => router.push(`/company/drivers/${row.id}`)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(data?.items ?? []).map((drv) => {
                const cfg = DRIVER_STATUS_CONFIG[drv.status];
                const tone =
                  drv.status === 'available'
                    ? 'green'
                    : drv.status === 'on_route'
                      ? 'blue'
                      : drv.status === 'on_break'
                        ? 'amber'
                        : 'neutral';
                return (
                  <div
                    key={drv.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/company/drivers/${drv.id}`} className="flex items-center gap-3">
                        <Avatar name={drv.name} size="md" />
                        <div>
                          <p className="text-[14px] font-semibold text-[#102A22] hover:underline dark:text-[#E8F1ED]">
                            {drv.name}
                          </p>
                          <p className="text-[12px] text-[#7D9188]">{drv.phone}</p>
                        </div>
                      </Link>
                      <Badge tone={tone} dotColor={cfg.color}>
                        {cfg.label}
                      </Badge>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-[#EFF4F1] bg-[#FAFBF9] p-2.5 text-center text-[12px] dark:border-[#173127] dark:bg-[#081510]">
                      <div>
                        <p className="text-[#7D9188]">Stops</p>
                        <p className="font-bold tabular-nums">
                          {drv.stopsCompletedToday}/{drv.stopsAssignedToday}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#7D9188]">On-time</p>
                        <p className="font-bold text-[#01402E] tabular-nums dark:text-[#6EE7B7]">
                          {drv.onTimeRate}%
                        </p>
                      </div>
                      <div>
                        <p className="text-[#7D9188]">Vehicle</p>
                        <p className="truncate font-semibold">{drv.vehicle.plate}</p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between pt-2">
                      <span className="text-[11.5px] text-[#7D9188]">
                        {drv.assignedRegions.map((id) => DISTRICT_MAP[id]?.name ?? id).join(', ')}
                      </span>
                      <Link
                        href={`/company/drivers/${drv.id}`}
                        className="text-[12px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Weekly Shift Availability Grid */}
      {tab === 'availability' && (
        <ShiftGrid
          drivers={data?.allDrivers ?? []}
          shifts={shifts}
          readOnly={portalStatus.readOnly}
          dirty={shiftsDirty}
          saving={savingShifts}
          onChangeShift={handleShiftCellChange}
          onSave={handleSaveShifts}
          onCopyLastWeek={handleCopyLastWeek}
        />
      )}

      {/* Tab 3: Performance Leaderboard & Charts */}
      {tab === 'performance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {topPerformer && (
              <div className="flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-[#E6F0EC] px-2.5 py-1 text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]">
                    <Award className="h-3.5 w-3.5" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider">
                      Top Performer · This Month
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <Avatar name={topPerformer.driver.name} size="lg" />
                    <div>
                      <Link
                        href={`/company/drivers/${topPerformer.driver.id}`}
                        className="text-[17px] font-bold text-[#102A22] hover:underline dark:text-[#E8F1ED]"
                      >
                        {topPerformer.driver.name}
                      </Link>
                      <p className="text-[12.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                        {topPerformer.driver.vehicle.plate} · {topPerformer.driver.collectionsThisMonth}{' '}
                        pickups
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#EFF4F1] pt-4 text-center dark:border-[#1E3A2F]">
                  <div>
                    <p className="text-[11px] text-[#7D9188]">Composite</p>
                    <p className="tabular-nums text-[18px] font-bold text-[#01402E] dark:text-[#6EE7B7]">
                      {topPerformer.score}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#7D9188]">On-Time</p>
                    <p className="tabular-nums text-[18px] font-bold">{topPerformer.driver.onTimeRate}%</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#7D9188]">Avg Stop</p>
                    <p className="tabular-nums text-[18px] font-bold">{topPerformer.driver.avgStopMinutes}m</p>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] lg:col-span-8 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                Monthly Collections by Top Drivers
              </h3>
              <p className="mb-3 text-[12px] text-[#7D9188]">
                Completed pickups recorded this month across service sectors
              </p>
              <BarChart
                ariaLabel="Top drivers monthly collections"
                unit="pickups"
                data={rankedDrivers.slice(0, 8).map((item) => ({
                  label: item.driver.name.split(' ')[0],
                  value: item.driver.collectionsThisMonth,
                }))}
              />
            </div>
          </div>

          <DataTable
            data={rankedDrivers}
            rowKey={(item) => item.driver.id}
            onRowClick={(item) => router.push(`/company/drivers/${item.driver.id}`)}
            headerBar={
              <div className="flex items-center justify-between border-b border-[#E6ECE9] px-5 py-3.5 dark:border-[#1E3A2F]">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    Fleet Performance Ranking
                  </h3>
                  <Tooltip
                    side="top"
                    content="Score = 50% On-Time + 30% Completion + 20% Stop Speed efficiency"
                  >
                    <button type="button" aria-label="Score formula" className="text-[#7D9188]">
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </Tooltip>
                </div>
                <Badge tone="green">{rankedDrivers.length} active drivers</Badge>
              </div>
            }
            columns={[
              {
                id: 'rank',
                header: 'Rank',
                render: (item) => (
                  <span className="font-bold tabular-nums text-[#7D9188]">
                    #{rankedDrivers.findIndex((r) => r.driver.id === item.driver.id) + 1}
                  </span>
                ),
              },
              {
                id: 'driver',
                header: 'Driver',
                render: (item) => (
                  <Link
                    href={`/company/drivers/${item.driver.id}`}
                    className="font-semibold text-[#102A22] hover:underline dark:text-[#E8F1ED]"
                  >
                    {item.driver.name}
                  </Link>
                ),
              },
              {
                id: 'onTime',
                header: 'On-Time',
                align: 'right',
                render: (item) => <span className="tabular-nums">{item.driver.onTimeRate}%</span>,
              },
              {
                id: 'completion',
                header: 'Completion',
                align: 'right',
                render: (item) => <span className="tabular-nums">{item.driver.completionRate}%</span>,
              },
              {
                id: 'avgStop',
                header: 'Avg Stop Time',
                align: 'right',
                render: (item) => (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3 w-3 text-[#7D9188]" />
                    {item.driver.avgStopMinutes} min
                  </span>
                ),
              },
              {
                id: 'tons',
                header: 'Tons / Mo',
                align: 'right',
                render: (item) => <span className="tabular-nums">{item.driver.tonsThisMonth} t</span>,
              },
              {
                id: 'score',
                header: 'Score',
                align: 'right',
                render: (item) => (
                  <Badge tone={item.score >= 92 ? 'green' : 'neutral'}>{item.score} / 100</Badge>
                ),
              },
            ]}
          />
        </div>
      )}

      <DriverFormDialog
        open={formOpen}
        driver={editingDriver}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          triggerRefresh();
          refetch();
        }}
      />

      {/* Reassign Active Collections Before Off-Duty */}
      <Dialog
        open={Boolean(reassignDialog)}
        onClose={() => setReassignDialog(null)}
        title="Reassign Active Collections"
        subtitle={
          reassignDialog
            ? `${reassignDialog.driver.name} still has ${reassignDialog.activeCount} active collection(s) today. Select a standby driver to hand off stops before going Off Duty.`
            : undefined
        }
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <Select
            aria-label="Choose standby driver"
            value={reassignToId}
            options={[
              { value: '', label: 'Choose standby driver...' },
              ...(data?.allDrivers ?? [])
                .filter(
                  (d) =>
                    d.id !== reassignDialog?.driver.id &&
                    (d.status === 'available' || d.status === 'on_route')
                )
                .map((d) => ({
                  value: d.id,
                  label: `${d.name} (${d.stopsAssignedToday}/8 stops)`,
                })),
            ]}
            onChange={(e) => setReassignToId(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReassignDialog(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!reassignToId}
              loading={busy}
              onClick={handleConfirmReassignOffDuty}
            >
              Transfer &amp; set Off Duty
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleDeactivate}
        title={`Deactivate ${deactivateTarget?.name}?`}
        description="Pending pickups assigned to this driver will become unassigned."
        confirmLabel="Deactivate driver"
        tone="danger"
        loading={busy}
      />
    </div>
  );
}

export default function CompanyDriversPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#7D9188]">Loading drivers...</div>}>
      <DriversPageInner />
    </Suspense>
  );
}

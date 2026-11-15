'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Shield,
  Truck,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Timeline } from '@/components/ui/Timeline';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { BarChart } from '@/components/charts/BarChart';
import { CompanyWasteMap } from '@/components/maps/CompanyWasteMap';
import { DriverFormDialog } from '@/features/company/DriverFormDialog';
import { useCompanyPortal } from '../../layout';
import { useMockQuery } from '@/providers/QueryProvider';
import { DISTRICT_MAP } from '@/lib/constants/admin';
import {
  COLLECTION_STATUS_CONFIG,
  DRIVER_STATUS_CONFIG,
  VEHICLE_TYPE_CONFIG,
} from '@/lib/constants/company';
import { getCompanyDriverById } from '@/lib/api/company/drivers';
import type { CompanyCollection } from '@/types/company';

export default function DriverDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { refreshTick, portalStatus, triggerRefresh } = useCompanyPortal();

  const [tab, setTab] = useState<'today' | 'performance' | 'history' | 'profile'>('today');
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading, refetch } = useMockQuery(
    ['company-driver-detail', id, refreshTick],
    () => getCompanyDriverById(id)
  );

  if (isLoading && !data) {
    return <div className="p-6 text-sm text-[#7D9188]">Loading driver profile...</div>;
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <Link
          href="/company/drivers"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Drivers
        </Link>
        <div className="rounded-xl border border-[#E5ECE8] bg-white p-8 text-center dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          Driver not found.
        </div>
      </div>
    );
  }

  const { driver, performanceScore, todayCollections, historyCollections, assignedRoutes } = data;
  const statusCfg = DRIVER_STATUS_CONFIG[driver.status];

  const todayTimeline = todayCollections.map((c) => ({
    id: c.id,
    label: `${c.code} · ${c.areaName}`,
    timestamp: `${c.windowStart}–${c.windowEnd}`,
    detail: `${c.bins.length} bins · ${
      c.status === 'completed' ? `${c.collectedKg} kg collected` : `~${c.estimatedKg} kg`
    }`,
    status:
      c.status === 'completed'
        ? ('done' as const)
        : c.status === 'in_progress'
          ? ('current' as const)
          : c.status === 'delayed'
            ? ('delayed' as const)
            : ('upcoming' as const),
  }));

  const historyColumns: ColumnDef<CompanyCollection>[] = [
    {
      id: 'date',
      header: 'Date',
      render: (row) => <span className="tabular-nums">{row.scheduledDate}</span>,
    },
    {
      id: 'area',
      header: 'Location',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{row.areaName}</p>
          <p className="text-[11px] text-[#7D9188]">{row.code}</p>
        </div>
      ),
    },
    {
      id: 'weight',
      header: 'Weight',
      align: 'right',
      render: (row) => (
        <span className="font-semibold tabular-nums">
          {row.collectedKg > 0 ? `${row.collectedKg} kg` : '—'}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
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
          <Badge tone={tone} dotColor={cfg.color}>
            {cfg.label}
          </Badge>
        );
      },
    },
  ];

  const driverTone =
    driver.status === 'available'
      ? 'green'
      : driver.status === 'on_route'
        ? 'blue'
        : driver.status === 'on_break'
          ? 'amber'
          : 'neutral';

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={driver.name}
        subtitle={`${VEHICLE_TYPE_CONFIG[driver.vehicle.type].label} · ${driver.vehicle.plate} · License ${driver.licenseNumber}`}
        breadcrumbs={[
          { label: 'Drivers', href: '/company/drivers' },
          { label: driver.name },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            <Badge tone={driverTone} dotColor={statusCfg.color}>
              {statusCfg.label}
            </Badge>
            {!portalStatus.readOnly && (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                Edit driver
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStatCard
          label="Stops Today"
          value={`${driver.stopsCompletedToday}/${driver.stopsAssignedToday}`}
          sublabel="Completed vs assigned"
          icon={Truck}
        />
        <AdminStatCard
          label="Monthly Pickups"
          value={driver.collectionsThisMonth}
          sublabel="Collections completed"
          icon={CheckCircle2}
        />
        <AdminStatCard
          label="Tons Collected"
          value={`${driver.tonsThisMonth} t`}
          sublabel="Total logged weight"
          icon={Calendar}
        />
        <AdminStatCard
          label="On-Time Rate"
          value={`${driver.onTimeRate}%`}
          sublabel={`Avg ${driver.avgStopMinutes}m per stop`}
          icon={Clock}
        />
      </div>

      <div className="border-b border-[#E5ECE8] pb-3 dark:border-[#1E3A2F]">
        <Tabs
          activeTab={tab}
          onChange={(t) => setTab(t)}
          tabs={[
            { id: 'today', label: 'Today Stops', count: todayCollections.length },
            { id: 'performance', label: 'Performance' },
            { id: 'history', label: 'History', count: historyCollections.length },
            { id: 'profile', label: 'Profile & Vehicle' },
          ]}
        />
      </div>

      {tab === 'today' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E5ECE8] bg-white p-5 lg:col-span-5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <h3 className="mb-3 text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Today&apos;s Stop Timeline
            </h3>
            {todayTimeline.length === 0 ? (
              <p className="py-6 text-[13px] text-[#7D9188]">
                No pickups assigned to {driver.name} today.
              </p>
            ) : (
              <Timeline items={todayTimeline} />
            )}
          </div>

          <div className="rounded-xl border border-[#E5ECE8] bg-white p-5 lg:col-span-7 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <h3 className="mb-3 text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Assigned Route Preview
            </h3>
            <CompanyWasteMap
              mode="route"
              height={320}
              selectedRoute={assignedRoutes[0] ?? null}
              drivers={[driver]}
            />
          </div>
        </div>
      )}

      {tab === 'performance' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E5ECE8] bg-white p-5 lg:col-span-4 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Composite Score
            </h3>
            <p className="mt-2 text-[36px] font-bold text-[#01402E] tabular-nums dark:text-[#6EE7B7]">
              {performanceScore}{' '}
              <span className="text-[14px] font-medium text-[#7D9188]">/ 100</span>
            </p>
            <div className="mt-4 space-y-2 border-t border-[#F0F5F2] pt-3 text-[12.5px] dark:border-[#173127]">
              <div className="flex justify-between">
                <span className="text-[#7D9188]">On-time arrival</span>
                <span className="font-semibold">{driver.onTimeRate}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7D9188]">Stop completion</span>
                <span className="font-semibold">{driver.completionRate}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7D9188]">Average stop duration</span>
                <span className="font-semibold">{driver.avgStopMinutes} min</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5ECE8] bg-white p-5 lg:col-span-8 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            <h3 className="mb-3 text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              6-Month Collections Trend
            </h3>
            <BarChart
              ariaLabel="Driver 6 month collections trend"
              unit="pickups"
              data={driver.monthlyPerformance.map((m) => ({
                label: m.month,
                value: m.collections,
              }))}
            />
          </div>
        </div>
      )}

      {tab === 'history' && (
        <DataTable
          data={historyCollections.slice(0, 20)}
          columns={historyColumns}
          rowKey={(row) => row.id}
        />
      )}

      {tab === 'profile' && (
        <div className="rounded-xl border border-[#E5ECE8] bg-white p-6 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="flex items-center gap-4 border-b border-[#F0F5F2] pb-5 dark:border-[#173127]">
            <Avatar name={driver.name} size="lg" />
            <div>
              <h3 className="text-[17px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                {driver.name}
              </h3>
              <p className="text-[12.5px] text-[#7D9188]">Joined {driver.hireDate}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#7D9188]">Phone</p>
              <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-medium">
                <Phone className="h-3.5 w-3.5 text-[#7D9188]" />
                {driver.phone}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#7D9188]">Email</p>
              <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-medium">
                <Mail className="h-3.5 w-3.5 text-[#7D9188]" />
                {driver.email}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#7D9188]">License</p>
              <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-medium">
                <Shield className="h-3.5 w-3.5 text-[#7D9188]" />
                {driver.licenseNumber}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#7D9188]">Vehicle</p>
              <p className="mt-1 text-[13.5px] font-medium">
                {VEHICLE_TYPE_CONFIG[driver.vehicle.type].label} · {driver.vehicle.plate} (
                {driver.vehicle.capacityKg} kg)
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#7D9188]">Assigned Regions</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {driver.assignedRegions.map((regId) => (
                  <Badge key={regId} tone="neutral">
                    <MapPin className="mr-1 h-3 w-3" />
                    {DISTRICT_MAP[regId]?.name ?? regId}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <DriverFormDialog
        open={editOpen}
        driver={driver}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          triggerRefresh();
          refetch();
        }}
      />
    </div>
  );
}

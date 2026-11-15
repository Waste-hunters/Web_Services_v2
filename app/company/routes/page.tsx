'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Gauge,
  MapPin,
  Navigation,
  Plus,
  Route as RouteIcon,
  Truck,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox } from '@/components/ui/Checkbox';
import { Stepper } from '@/components/ui/Stepper';
import { DriverSelect } from '@/components/ui/DriverSelect';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { SortableStopList } from '@/components/ui/SortableStopList';
import { CompanyWasteMap } from '@/components/maps/CompanyWasteMap';
import { useCompanyPortal } from '../layout';
import { useMockQuery } from '@/providers/QueryProvider';
import { useToast } from '@/providers/ToastProvider';
import { DISTRICT_MAP } from '@/lib/constants/admin';
import { COMPANY_SERVICE_DISTRICT_IDS, DAYS_OF_WEEK } from '@/lib/constants/company';
import {
  assignRouteDriver,
  createCompanyRoute,
  listCompanyRoutes,
  optimizeRouteStops,
  reorderRouteStops,
  type RouteOptimizationPreview,
} from '@/lib/api/company/routes';
import { getStore } from '@/lib/mock/store';
import type { CollectionRoute, DayOfWeek } from '@/types/company';

function RoutesPageInner() {
  const searchParams = useSearchParams();
  const { success, error } = useToast();
  const { refreshTick, portalStatus, triggerRefresh } = useCompanyPortal();

  const initialRouteId = searchParams.get('routeId') || '';

  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(initialRouteId);

  // Optimization comparison modal
  const [optPreview, setOptPreview] = useState<RouteOptimizationPreview | null>(null);
  const [optBusy, setOptBusy] = useState(false);

  // New Route Stepper Wizard
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [routeName, setRouteName] = useState('');
  const [wizardDistrict, setWizardDistrict] = useState<string>(COMPANY_SERVICE_DISTRICT_IDS[0]);
  const [wizardAreaIds, setWizardAreaIds] = useState<string[]>([]);
  const [wizardDays, setWizardDays] = useState<DayOfWeek[]>(['Mon', 'Wed', 'Fri']);
  const [wizardStartTime, setWizardStartTime] = useState('07:00');
  const [wizardDriverId, setWizardDriverId] = useState('');
  const [wizardBusy, setWizardBusy] = useState(false);

  const { data, refetch } = useMockQuery(
    ['company-routes', regionFilter, statusFilter, refreshTick],
    () => listCompanyRoutes({ districtId: regionFilter, status: statusFilter })
  );

  const db = getStore();
  const drivers = db.companyDrivers;
  const driverMap = useMemo(() => new Map(drivers.map((d) => [d.id, d])), [drivers]);

  const routes = useMemo(() => data?.items ?? [], [data?.items]);
  const selectedRoute = useMemo(() => {
    if (routes.length === 0) return null;
    return routes.find((r) => r.id === selectedRouteId) ?? routes[0];
  }, [routes, selectedRouteId]);

  const wizardAreas = useMemo(
    () => db.areas.filter((a) => a.districtId === wizardDistrict),
    [db.areas, wizardDistrict]
  );

  const handleAssignRouteDriver = async (routeId: string, driverId: string) => {
    try {
      await assignRouteDriver(routeId, driverId);
      const drv = driverMap.get(driverId);
      success('Route driver updated', `Assigned to ${drv?.name ?? 'driver'}.`);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Could not assign driver', err instanceof Error ? err.message : undefined);
    }
  };

  const handleReorderStops = async (routeId: string, orderedIds: string[]) => {
    try {
      await reorderRouteStops(routeId, orderedIds);
      success('Stops reordered', 'ETAs and route distance updated.');
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Reorder failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handlePreviewOptimize = async () => {
    if (!selectedRoute) return;
    setOptBusy(true);
    try {
      const preview = await optimizeRouteStops(selectedRoute.id, false);
      setOptPreview(preview);
    } catch (err) {
      error('Optimization failed', err instanceof Error ? err.message : undefined);
    } finally {
      setOptBusy(false);
    }
  };

  const handleApplyOptimize = async () => {
    if (!optPreview) return;
    setOptBusy(true);
    try {
      await optimizeRouteStops(optPreview.routeId, true);
      success(
        'Route optimized',
        `Saved ${optPreview.savedKm} km (${optPreview.savedMin} min) via nearest-neighbor sequencing.`
      );
      setOptPreview(null);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Could not apply optimization', err instanceof Error ? err.message : undefined);
    } finally {
      setOptBusy(false);
    }
  };

  const handleCreateRoute = async () => {
    setWizardBusy(true);
    try {
      const created = await createCompanyRoute({
        name: routeName,
        districtId: wizardDistrict,
        areaIds: wizardAreaIds,
        driverId: wizardDriverId || undefined,
        scheduleDays: wizardDays,
        startTime: wizardStartTime,
      });
      success(`Route ${created.code} created`, `${created.stops.length} stops · ${created.distanceKm} km`);
      setSelectedRouteId(created.id);
      setWizardOpen(false);
      triggerRefresh();
      refetch();
    } catch (err) {
      error('Could not create route', err instanceof Error ? err.message : undefined);
    } finally {
      setWizardBusy(false);
    }
  };

  const stats = data?.stats;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Route Management & Optimizer"
        subtitle="Plan multi-stop pickup corridors, reorder stops cleanly, and reduce deadhead mileage."
        actions={
          <Button
            variant="primary"
            size="sm"
            disabled={portalStatus.readOnly}
            onClick={() => {
              setWizardStep(0);
              setRouteName('');
              setWizardDistrict(COMPANY_SERVICE_DISTRICT_IDS[0]);
              setWizardAreaIds([]);
              setWizardDriverId('');
              setWizardOpen(true);
            }}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            New route
          </Button>
        }
      />

      {/* 4 KPI cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStatCard
          label="Total Routes"
          value={stats?.totalRoutes ?? 6}
          sublabel="Configured corridors"
          icon={RouteIcon}
        />
        <AdminStatCard
          label="Active Today"
          value={stats?.activeRoutes ?? 3}
          sublabel="Dispatched on road"
          icon={Truck}
        />
        <AdminStatCard
          label="Corridor Coverage"
          value={`${stats?.totalDistanceKm ?? 112} km`}
          sublabel="Combined loop distance"
          icon={MapPin}
        />
        <AdminStatCard
          label="Avg Efficiency"
          value={`${stats?.avgEfficiency ?? 88}%`}
          sublabel="Stop-sequence score"
          icon={Gauge}
        />
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E6ECE9] bg-white p-3.5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <div className="w-48">
          <Select
            aria-label="Filter routes by region"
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
        </div>
        <div className="w-44">
          <Select
            aria-label="Filter routes by status"
            value={statusFilter}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'active', label: 'Active' },
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'completed', label: 'Completed' },
              { value: 'draft', label: 'Draft' },
            ]}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
        </div>
      </div>

      {/* Main Route Explorer */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Routes Sidebar */}
        <div className="space-y-3 lg:col-span-4">
          {routes.map((route) => {
            const active = selectedRoute?.id === route.id;
            const drv = route.driverId ? driverMap.get(route.driverId) : undefined;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => setSelectedRouteId(route.id)}
                className={`w-full rounded-xl border p-4 text-left shadow-[0_1px_2px_rgba(16,42,34,0.03)] transition-colors ${
                  active
                    ? 'border-[#01402E] bg-[#F7FAF8] ring-1 ring-[#01402E]/15 dark:border-[#6EE7B7] dark:bg-[#133829]'
                    : 'border-[#E6ECE9] bg-white hover:border-[#01402E]/40 dark:border-[#1E3A2F] dark:bg-[#0D211A]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-[#01402E] dark:text-[#6EE7B7]">
                      {route.code} · {DISTRICT_MAP[route.districtId]?.name ?? route.districtId}
                    </span>
                    <h3 className="text-[14px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                      {route.name}
                    </h3>
                  </div>
                  <Badge
                    tone={
                      route.status === 'active'
                        ? 'blue'
                        : route.status === 'completed'
                          ? 'green'
                          : 'neutral'
                    }
                  >
                    {route.status}
                  </Badge>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11.5px] text-[#7D9188]">
                  <span>{route.stops.length} stops</span>
                  <span className="tabular-nums">{route.distanceKm} km</span>
                  <span className="tabular-nums">~{route.estimatedDurationMin} min</span>
                  <span className="font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                    {route.efficiencyScore}% eff
                  </span>
                </div>

                <p className="mt-2 border-t border-[#F0F5F2] pt-2 text-[11.5px] text-[#475E54] dark:border-[#173127] dark:text-[#A4B8AF]">
                  Driver: {drv ? drv.name : 'Unassigned'} · {route.startTime}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Route Map + Stop List */}
        {selectedRoute && (
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    {selectedRoute.code} · {selectedRoute.name}
                  </h2>
                  <p className="text-[12px] text-[#7D9188]">
                    {selectedRoute.stops.length} stops · {selectedRoute.distanceKm} km · Est.{' '}
                    {selectedRoute.estimatedDurationMin} min · Starts {selectedRoute.startTime}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <DriverSelect
                    drivers={drivers}
                    value={selectedRoute.driverId}
                    disabled={portalStatus.readOnly}
                    onSelect={(drvId) => void handleAssignRouteDriver(selectedRoute.id, drvId)}
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={portalStatus.readOnly || selectedRoute.stops.length < 2}
                    loading={optBusy}
                    onClick={handlePreviewOptimize}
                    leftIcon={<Navigation className="h-3.5 w-3.5" />}
                  >
                    Optimize route
                  </Button>
                </div>
              </div>

              <CompanyWasteMap
                mode="route"
                height={300}
                selectedRoute={selectedRoute}
                drivers={drivers}
              />
            </div>

            <div className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    Stop Sequence ({selectedRoute.stops.length})
                  </h3>
                  <p className="text-[12px] text-[#7D9188]">
                    Drag stops or use arrows to reorder pickup sequence and update ETAs
                  </p>
                </div>
              </div>

              <SortableStopList
                stops={selectedRoute.stops}
                readOnly={portalStatus.readOnly}
                onReorder={(orderedIds) => void handleReorderStops(selectedRoute.id, orderedIds)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Weekly Route Matrix */}
      <DataTable<CollectionRoute>
        data={routes}
        rowKey={(route) => route.id}
        onRowClick={(route) => setSelectedRouteId(route.id)}
        headerBar={
          <div className="border-b border-[#E6ECE9] px-5 py-3.5 dark:border-[#1E3A2F]">
            <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Weekly Route Schedule
            </h3>
          </div>
        }
        columns={
          [
            {
              id: 'route',
              header: 'Route',
              render: (route) => (
                <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  {route.code} · {route.name}
                </span>
              ),
            },
            ...DAYS_OF_WEEK.map(
              (d): ColumnDef<CollectionRoute> => ({
                id: d,
                header: d,
                render: (route) => {
                  const runs = route.scheduleDays.includes(d);
                  return runs ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#E6F0EC] px-2 py-0.5 text-[11px] font-semibold text-[#01402E] dark:bg-[#133829] dark:text-[#6EE7B7]">
                      <Clock className="h-3 w-3" />
                      {route.startTime}
                    </span>
                  ) : (
                    <span className="text-[#7D9188]/40">—</span>
                  );
                },
              })
            ),
          ] as ColumnDef<CollectionRoute>[]
        }
      />

      {/* Route Optimization Preview Modal */}
      <Dialog
        open={Boolean(optPreview)}
        onClose={() => setOptPreview(null)}
        title="Route Optimization Preview"
        subtitle="Nearest-neighbor spatial sequencing weighted by bin fill urgency."
        maxWidth="max-w-lg"
      >
        {optPreview && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#E6ECE9] bg-[#F7F9F8] p-4 text-center dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <div>
                <p className="text-[11px] font-medium text-[#7D9188]">Distance</p>
                <p className="mt-0.5 text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  {optPreview.beforeKm} → {optPreview.afterKm} km
                </p>
                <p className="text-[11px] font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                  -{optPreview.savedKm} km saved
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#7D9188]">Est. Time</p>
                <p className="mt-0.5 text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  {optPreview.beforeMin} → {optPreview.afterMin}m
                </p>
                <p className="text-[11px] font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                  -{optPreview.savedMin} min faster
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#7D9188]">Efficiency</p>
                <p className="mt-0.5 text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  {optPreview.efficiencyBefore}% → {optPreview.efficiencyAfter}%
                </p>
                <p className="text-[11px] font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                  Optimized
                </p>
              </div>
            </div>

            <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-[#E5ECE8] p-3 dark:border-[#1E3A2F]">
              {optPreview.optimizedStops.map((s, idx) => (
                <div key={s.id} className="flex items-center justify-between text-[12.5px]">
                  <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                    {idx + 1}. {s.areaName}
                  </span>
                  <span className="text-[11.5px] text-[#7D9188] tabular-nums">
                    ETA {s.eta} · {s.estimatedFillPct}% fill
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOptPreview(null)}>
                Keep current
              </Button>
              <Button variant="primary" loading={optBusy} onClick={handleApplyOptimize}>
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                Apply optimized route
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* New Route Stepper Wizard */}
      <Dialog
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        title="Create Collection Route"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          <Stepper
            currentStep={wizardStep}
            onStepClick={(idx) => setWizardStep(idx)}
            steps={[
              { id: 'stops', label: 'Region & Stops' },
              { id: 'schedule', label: 'Schedule & Driver' },
              { id: 'review', label: 'Review' },
            ]}
          />

          {wizardStep === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold">Route Name</label>
                  <Input
                    value={routeName}
                    onChange={(e) => setRouteName(e.target.value)}
                    placeholder="e.g. Gasabo Express Corridor"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold">Service Region</label>
                  <Select
                    aria-label="Service Region"
                    value={wizardDistrict}
                    options={COMPANY_SERVICE_DISTRICT_IDS.map((id) => ({
                      value: id,
                      label: DISTRICT_MAP[id]?.name ?? id,
                    }))}
                    onChange={(e) => {
                      setWizardDistrict(e.target.value);
                      setWizardAreaIds([]);
                    }}
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-[12px] font-semibold">
                  Select at least 2 Bin Areas ({wizardAreaIds.length} chosen)
                </p>
                <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                  {wizardAreas.map((area) => {
                    const checked = wizardAreaIds.includes(area.id);
                    const areaBins = db.bins.filter((b) => b.areaId === area.id);
                    const fillPct =
                      areaBins.length > 0
                        ? Math.round(areaBins.reduce((s, b) => s + b.fillPct, 0) / areaBins.length)
                        : 72;
                    return (
                      <label
                        key={area.id}
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E5ECE8] px-3 py-2 text-[12px] dark:border-[#1E3A2F]"
                      >
                        <span className="flex items-center gap-2">
                          <Checkbox
                            checked={checked}
                            ariaLabel={`Include ${area.name}`}
                            onCheckedChange={() =>
                              setWizardAreaIds((prev) =>
                                prev.includes(area.id)
                                  ? prev.filter((id) => id !== area.id)
                                  : [...prev, area.id]
                              )
                            }
                          />
                          <span className="font-medium">{area.name}</span>
                        </span>
                        <span className="text-[#7D9188]">{fillPct}%</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {wizardStep === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold">Start Time</label>
                  <Input
                    type="time"
                    value={wizardStartTime}
                    onChange={(e) => setWizardStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold">
                    Assign Driver (Optional)
                  </label>
                  <Select
                    aria-label="Assign Driver"
                    value={wizardDriverId}
                    options={[
                      { value: '', label: 'Leave draft / unassigned' },
                      ...drivers
                        .filter((d) => d.active)
                        .map((d) => ({
                          value: d.id,
                          label: `${d.name} (${d.vehicle.plate})`,
                        })),
                    ]}
                    onChange={(e) => setWizardDriverId(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-[12px] font-semibold">Operating Days</p>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS_OF_WEEK.map((day) => {
                    const active = wizardDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setWizardDays((prev) =>
                            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
                          )
                        }
                        className={
                          active
                            ? 'rounded-md bg-[#01402E] px-3 py-1 text-[12px] font-semibold text-white'
                            : 'rounded-md border border-[#E5ECE8] px-3 py-1 text-[12px] text-[#475E54] dark:border-[#1E3A2F]'
                        }
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {wizardStep === 2 && (
            <div className="space-y-2 rounded-xl border border-[#E5ECE8] bg-[#F7FAF8] p-4 text-[13px] dark:border-[#1E3A2F] dark:bg-[#081510]">
              <p>
                <strong>Name:</strong> {routeName || 'Untitled Route'}
              </p>
              <p>
                <strong>Region:</strong> {DISTRICT_MAP[wizardDistrict]?.name}
              </p>
              <p>
                <strong>Stops:</strong> {wizardAreaIds.length} bin areas
              </p>
              <p>
                <strong>Schedule:</strong> {wizardDays.join(', ')} at {wizardStartTime}
              </p>
              <p>
                <strong>Driver:</strong>{' '}
                {wizardDriverId ? driverMap.get(wizardDriverId)?.name : 'Unassigned'}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#E5ECE8] pt-3 dark:border-[#1E3A2F]">
            <Button
              variant="outline"
              onClick={() => (wizardStep === 0 ? setWizardOpen(false) : setWizardStep((s) => s - 1))}
            >
              {wizardStep === 0 ? 'Cancel' : 'Back'}
            </Button>

            {wizardStep < 2 ? (
              <Button
                variant="primary"
                disabled={wizardStep === 0 && (!routeName.trim() || wizardAreaIds.length < 2)}
                onClick={() => setWizardStep((s) => s + 1)}
              >
                Next step
              </Button>
            ) : (
              <Button
                variant="primary"
                disabled={wizardDays.length === 0}
                loading={wizardBusy}
                onClick={handleCreateRoute}
              >
                Create route
              </Button>
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default function CompanyRoutesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#7D9188]">Loading routes...</div>}>
      <RoutesPageInner />
    </Suspense>
  );
}

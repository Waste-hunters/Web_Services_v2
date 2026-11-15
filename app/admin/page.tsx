'use client';

import React, { useMemo, useState } from 'react';
import { Building2, MapPin, UserPlus } from 'lucide-react';
import { getDashboardSummary } from '@/lib/api/dashboard';
import { listAllAreas } from '@/lib/api/areas';
import { listBins } from '@/lib/api/bins';
import { DISTRICT_MAP } from '@/lib/constants/admin';
import { useMockQuery } from '@/providers/QueryProvider';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { RwandaMapPanel, type MapMarkerItem } from '@/components/maps/RwandaMapPanel';
import { DashboardKpiGrid } from '@/features/dashboard/DashboardKpiGrid';
import { UserGrowthCard } from '@/features/dashboard/UserGrowthCard';
import { UsersByRoleCard } from '@/features/dashboard/UsersByRoleCard';
import { DistrictAreasCard } from '@/features/dashboard/DistrictAreasCard';
import { DashboardAlertsCard } from '@/features/dashboard/DashboardAlertsCard';
import { AddUserDialog } from '@/features/users/AddUserDialog';
import { CompanyFormDialog } from '@/features/companies/CompanyFormDialog';
import { AreaFormDialog } from '@/features/areas/AreaFormDialog';

export default function AdminDashboardPage() {
  const { session } = useAuth();
  const { t } = useI18n();

  const { data: summary, isLoading, error, refetch } = useMockQuery(
    ['admin-dashboard'],
    getDashboardSummary
  );
  const { data: areas = [] } = useMockQuery(['admin-dashboard-areas'], listAllAreas);
  const { data: binsData, refetch: refetchBins } = useMockQuery(
    ['admin-dashboard-bins'],
    () => listBins({ page: 1, pageSize: 120 })
  );

  const [addUserOpen, setAddUserOpen] = useState(false);
  const [addCompanyOpen, setAddCompanyOpen] = useState(false);
  const [addAreaOpen, setAddAreaOpen] = useState(false);

  const handleRefresh = () => {
    void refetch();
    void refetchBins();
  };

  const mapMarkers: MapMarkerItem[] = useMemo(() => {
    const areaById = new Map(areas.map((a) => [a.id, a]));
    const bins = binsData?.items ?? [];

    if (bins.length > 0) {
      return bins.slice(0, 48).flatMap((bin, idx) => {
        const area = bin.areaId ? areaById.get(bin.areaId) : undefined;
        const district = area ? DISTRICT_MAP[area.districtId] : undefined;
        const baseLat = area?.lat ?? district?.lat;
        const baseLng = area?.lng ?? district?.lng;
        if (baseLat === undefined || baseLng === undefined) return [];

        const dLat = ((idx % 5) - 2) * 0.014;
        const dLng = (((idx * 3) % 5) - 2) * 0.016;
        const tone: MapMarkerItem['tone'] = !bin.online
          ? 'gray'
          : bin.fillPct >= 90
            ? 'red'
            : bin.fillPct >= 75
              ? 'amber'
              : 'green';

        return [
          {
            id: bin.id,
            title: `${bin.code} · ${area?.name ?? 'Smart Bin'}`,
            subtitle: district ? `${district.name} District` : area?.sector,
            lat: baseLat + dLat,
            lng: baseLng + dLng,
            tone,
          },
        ];
      });
    }

    return areas.flatMap((area) => {
      const district = DISTRICT_MAP[area.districtId];
      const lat = area.lat ?? district?.lat;
      const lng = area.lng ?? district?.lng;
      if (lat === undefined || lng === undefined) return [];
      return [
        {
          id: area.id,
          title: area.name,
          subtitle: district ? `${district.name} · ${area.sector}` : area.sector,
          lat,
          lng,
          tone: area.status === 'active' ? ('green' as const) : ('gray' as const),
        },
      ];
    });
  }, [areas, binsData]);

  return (
    <div className="space-y-5">
      {/* Compact quick-actions strip (title lives in Topbar) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#64746E] dark:text-[#9CB2A8]">
          {t('dashboard.welcomePrefix')}
          <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
            {session?.name ?? 'Eric Mugisha'}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setAddCompanyOpen(true)}
            leftIcon={<Building2 className="h-3.5 w-3.5" />}
          >
            {t('dashboard.addCompany')}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setAddAreaOpen(true)}
            leftIcon={<MapPin className="h-3.5 w-3.5" />}
          >
            {t('dashboard.addBinArea')}
          </Button>
          <Button
            size="sm"
            onClick={() => setAddUserOpen(true)}
            leftIcon={<UserPlus className="h-3.5 w-3.5" />}
          >
            {t('dashboard.addUser')}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[132px] rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Skeleton className="h-[440px] rounded-xl lg:col-span-8" />
            <Skeleton className="h-[440px] rounded-xl lg:col-span-4" />
          </div>
        </div>
      ) : error || !summary ? (
        <ErrorState onRetry={handleRefresh} />
      ) : (
        <>
          {/* 5 KPI Cards Row */}
          <DashboardKpiGrid summary={summary} />

          {/* Middle Row: National Coverage Map (8 cols) + Notifications (4 cols) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className="flex flex-col rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A] lg:col-span-8">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  National Coverage Map
                </h2>
              </div>
              <div className="flex-1">
                <RwandaMapPanel markers={mapMarkers} height={370} showStatusLegend />
              </div>
            </section>

            <div className="lg:col-span-4">
              <DashboardAlertsCard summary={summary} onMutated={handleRefresh} />
            </div>
          </div>

          {/* Secondary Analytics Row */}
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
            <div className="h-full lg:col-span-7">
              <UserGrowthCard summary={summary} />
            </div>
            <div className="h-full lg:col-span-5">
              <UsersByRoleCard summary={summary} />
            </div>
          </div>

          <DistrictAreasCard summary={summary} />
        </>
      )}

      <AddUserDialog
        open={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onCreated={handleRefresh}
      />
      <CompanyFormDialog
        open={addCompanyOpen}
        onClose={() => setAddCompanyOpen(false)}
        onSaved={handleRefresh}
      />
      <AreaFormDialog
        open={addAreaOpen}
        onClose={() => setAddAreaOpen(false)}
        onSaved={handleRefresh}
      />
    </div>
  );
}

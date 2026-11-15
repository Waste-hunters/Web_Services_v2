'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Edit3,
  Gauge,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Power,
  PowerOff,
  Truck,
  XCircle,
} from 'lucide-react';
import { DISTRICT_MAP, WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import { formatDate, formatNumber, formatRelativeTime } from '@/lib/format';
import {
  getCompanyById,
  setCompanyStatus,
  setCompanyVerification,
} from '@/lib/api/companies';
import { useMockQuery } from '@/providers/QueryProvider';
import { useToast } from '@/providers/ToastProvider';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { BarChart } from '@/components/charts/BarChart';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CompanyFormDialog } from '@/features/companies/CompanyFormDialog';

export default function AdminCompanyDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [tab, setTab] = useState<'overview' | 'drivers' | 'activity'>('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);

  const companyQuery = useMockQuery(['company-detail', params.id], () => getCompanyById(params.id));
  const company = companyQuery.data;

  const handleVerify = async (next: 'verified' | 'rejected') => {
    if (!company) return;
    try {
      await setCompanyVerification(company.id, next);
      success(next === 'verified' ? 'Company verified' : 'Verification rejected', company.name);
      void companyQuery.refetch();
    } catch (err) {
      toastError('Action failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleToggleStatus = async (next: 'active' | 'deactivated') => {
    if (!company) return;
    try {
      await setCompanyStatus(company.id, next);
      success(next === 'active' ? 'Company reactivated' : 'Company deactivated', company.name);
      setConfirmDeactivate(false);
      void companyQuery.refetch();
    } catch (err) {
      toastError('Action failed', err instanceof Error ? err.message : undefined);
    }
  };

  if (companyQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  if (companyQuery.error || !company) {
    return (
      <ErrorState
        title="Company not found"
        description="The requested collection company could not be located."
        onRetry={() => router.push('/admin/companies')}
        retryLabel="Back to companies"
      />
    );
  }

  const districtName = DISTRICT_MAP[company.districtId]?.name ?? company.districtId;
  const deltaCollections = company.collectionsThisMonth - company.collectionsPrevMonth;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={company.name}
        subtitle={`${company.registrationNo} · Operating in ${districtName} (${company.sector})`}
        breadcrumbs={[
          { label: 'Company Management', href: '/admin/companies' },
          { label: company.name },
        ]}
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/admin/companies')}
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            >
              Back
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
              leftIcon={<Edit3 className="h-3.5 w-3.5" />}
            >
              Edit
            </Button>
            {company.verification === 'pending' && (
              <>
                <Button
                  size="sm"
                  onClick={() => void handleVerify('verified')}
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                >
                  Verify
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleVerify('rejected')}
                  leftIcon={<XCircle className="h-3.5 w-3.5" />}
                >
                  Reject
                </Button>
              </>
            )}
            {company.status === 'active' ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmDeactivate(true)}
                leftIcon={<PowerOff className="h-3.5 w-3.5" />}
              >
                Deactivate
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => void handleToggleStatus('active')}
                leftIcon={<Power className="h-3.5 w-3.5" />}
              >
                Reactivate
              </Button>
            )}
          </>
        }
      />

      {/* Status strip */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          tone={
            company.verification === 'verified'
              ? 'green'
              : company.verification === 'pending'
                ? 'amber'
                : 'red'
          }
          className="capitalize"
        >
          Verification: {company.verification}
        </Badge>
        <Badge tone={company.status === 'active' ? 'green' : 'neutral'} className="capitalize">
          Status: {company.status}
        </Badge>
        {company.wasteTypes.map((w) => (
          <Badge key={w} dotColor={WASTE_TYPE_CONFIG[w].color}>
            {WASTE_TYPE_CONFIG[w].label}
          </Badge>
        ))}
      </div>

      {/* 4 KPI stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStatCard
          label="Assigned Drivers"
          value={company.drivers}
          icon={Truck}
          sublabel="Active fleet operators"
        />
        <AdminStatCard
          label="Collections This Month"
          value={formatNumber(company.collectionsThisMonth)}
          icon={CalendarCheck}
          trendValue={deltaCollections >= 0 ? `+${deltaCollections}` : `${deltaCollections}`}
          trendPeriod="vs previous month"
        />
        <AdminStatCard
          label="Total Collections"
          value={formatNumber(company.collectionsTotal)}
          icon={PackageCheck}
          sublabel="Cumulative pickups"
        />
        <AdminStatCard
          label="On-Time SLA Rate"
          value={`${company.onTimeRate}%`}
          icon={Gauge}
          sublabel="Schedule adherence"
        />
      </div>

      {/* Tabs */}
      <div className="rounded-2xl border border-[#E5ECE8] bg-white p-5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <Tabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: 'overview', label: 'Overview & Analytics' },
            { id: 'drivers', label: 'Drivers', count: company.driverList.length },
            { id: 'activity', label: 'Activity Log', count: company.activities.length },
          ]}
        />

        {tab === 'overview' && (
          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <h3 className="text-[14px] font-semibold">Company Profile</h3>
              {company.description && (
                <p className="text-[13px] leading-6 text-[#5A6F66] dark:text-[#9CB2A8]">
                  {company.description}
                </p>
              )}
              <dl className="divide-y divide-[#EFF4F1] rounded-xl border border-[#E5ECE8] text-[13px] dark:divide-[#152D24] dark:border-[#1E3A2F]">
                <div className="flex justify-between gap-2 px-4 py-2.5">
                  <dt className="text-[#5A6F66] dark:text-[#9CB2A8]">Primary Contact</dt>
                  <dd className="font-medium">{company.contactName}</dd>
                </div>
                <div className="flex justify-between gap-2 px-4 py-2.5">
                  <dt className="flex items-center gap-1.5 text-[#5A6F66] dark:text-[#9CB2A8]">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </dt>
                  <dd className="font-medium">{company.contactEmail}</dd>
                </div>
                <div className="flex justify-between gap-2 px-4 py-2.5">
                  <dt className="flex items-center gap-1.5 text-[#5A6F66] dark:text-[#9CB2A8]">
                    <Phone className="h-3.5 w-3.5" /> Phone
                  </dt>
                  <dd className="tabular-nums font-medium">{company.contactPhone}</dd>
                </div>
                <div className="flex justify-between gap-2 px-4 py-2.5">
                  <dt className="flex items-center gap-1.5 text-[#5A6F66] dark:text-[#9CB2A8]">
                    <MapPin className="h-3.5 w-3.5" /> Office Address
                  </dt>
                  <dd className="text-right font-medium">{company.address}</dd>
                </div>
                {company.tin && (
                  <div className="flex justify-between gap-2 px-4 py-2.5">
                    <dt className="text-[#5A6F66] dark:text-[#9CB2A8]">TIN</dt>
                    <dd className="font-mono font-medium">{company.tin}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2 px-4 py-2.5">
                  <dt className="text-[#5A6F66] dark:text-[#9CB2A8]">Onboarded</dt>
                  <dd className="font-medium">{formatDate(company.createdAt)}</dd>
                </div>
              </dl>
            </div>

            <div className="space-y-3 lg:col-span-7">
              <div>
                <h3 className="text-[14px] font-semibold">6-Month Collection Volume</h3>
                <p className="text-[12px] text-[#7D9188]">Completed bin pickups per month</p>
              </div>
              <BarChart
                data={company.monthlyCollections.map((m) => ({ label: m.month, value: m.count }))}
                unit="pickups"
                ariaLabel={`Monthly collections for ${company.name}`}
              />
            </div>
          </div>
        )}

        {tab === 'drivers' && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E5ECE8] text-[11.5px] font-semibold uppercase text-[#5A6F66] dark:border-[#1E3A2F] dark:text-[#9CB2A8]">
                  <th className="px-3 py-2.5">Driver</th>
                  <th className="px-3 py-2.5">Phone</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Total Collections</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF4F1] dark:divide-[#152D24]">
                {company.driverList.map((drv) => (
                  <tr key={drv.id} className="h-12">
                    <td className="px-3 font-medium">{drv.name}</td>
                    <td className="tabular-nums px-3 text-[#5A6F66] dark:text-[#9CB2A8]">{drv.phone}</td>
                    <td className="px-3">
                      <Badge
                        tone={
                          drv.status === 'on_route'
                            ? 'green'
                            : drv.status === 'available'
                              ? 'blue'
                              : 'neutral'
                        }
                      >
                        {drv.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="tabular-nums px-3 text-right font-semibold">
                      {formatNumber(drv.collections)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'activity' && (
          <ol className="mt-5 space-y-4 border-l-2 border-[#E5ECE8] pl-4 dark:border-[#1E3A2F]">
            {company.activities.map((act) => (
              <li key={act.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#01402E] dark:bg-[#10B981]" />
                <p className="text-[13.5px] font-semibold">{act.title}</p>
                <p className="text-[12.5px] text-[#5A6F66] dark:text-[#9CB2A8]">{act.description}</p>
                <p className="mt-0.5 text-[11px] text-[#7D9188]">
                  {formatRelativeTime(act.timestamp)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>

      <CompanyFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        company={company}
        onSaved={() => void companyQuery.refetch()}
      />

      <ConfirmDialog
        open={confirmDeactivate}
        onClose={() => setConfirmDeactivate(false)}
        onConfirm={() => handleToggleStatus('deactivated')}
        title="Deactivate collection company"
        description={`Deactivating ${company.name} will suspend portal access for all ${company.drivers} assigned drivers.`}
        confirmLabel="Deactivate company"
        requireMatchText={company.name}
      />
    </div>
  );
}


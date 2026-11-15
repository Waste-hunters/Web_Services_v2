'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import type { DashboardSummary } from '@/types/admin';
import { DonutChart } from '@/components/charts/DonutChart';
import { formatNumber } from '@/lib/format';
import { useI18n } from '@/providers/I18nProvider';

const ROLE_LABELS: Record<DashboardSummary['usersByRole'][number]['role'], string> = {
  district: 'District',
  company: 'Company',
  organization: 'Organization',
  driver: 'Driver',
  buyer: 'Buyer',
  other: 'Admin & Dev',
};

export function UsersByRoleCard({ summary }: { summary: DashboardSummary }) {
  const router = useRouter();
  const { t } = useI18n();

  const segments = summary.usersByRole.map((item) => ({
    id: item.role,
    label: ROLE_LABELS[item.role],
    value: item.count,
    color: item.color,
    onClick: () => {
      const target = item.role === 'other' ? '/admin/users?role=admin' : `/admin/users?role=${item.role}`;
      router.push(target);
    },
  }));

  return (
    <section className="flex h-full flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="mb-3">
        <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
          {t('dashboard.usersByRoleTitle')}
        </h2>
        <p className="text-[12px] text-[#7D9188]">
          {t('dashboard.usersByRoleSubtitle', { total: formatNumber(summary.totalUsers) })}
        </p>
      </div>

      <div className="my-2 flex justify-center">
        <DonutChart
          segments={segments}
          totalLabel={t('dashboard.usersLabel')}
          ariaLabel="Platform users broken down by role"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {summary.usersByRole.map((item) => (
          <button
            key={item.role}
            type="button"
            onClick={() => {
              const target =
                item.role === 'other' ? '/admin/users?role=admin' : `/admin/users?role=${item.role}`;
              router.push(target);
            }}
            className="flex items-center justify-between rounded-xl border border-[#EFF4F1] bg-[#FAFBF9] px-3 py-2 text-left transition-colors hover:border-[#CCE7DA] hover:bg-[#F0F5F2] dark:border-[#152D24] dark:bg-[#0A1A14] dark:hover:bg-[#122B22]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate text-[12px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                {ROLE_LABELS[item.role]}
              </span>
            </div>
            <span className="tabular-nums text-[12px] font-semibold text-[#5A6F66] dark:text-[#9CB2A8]">
              {formatNumber(item.count)}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

'use client';

import React, { useState } from 'react';
import type { DashboardSummary } from '@/types/admin';
import { AreaChart } from '@/components/charts/AreaChart';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useI18n } from '@/providers/I18nProvider';
import { formatNumber } from '@/lib/format';

type SeriesFilter = keyof DashboardSummary['userGrowthSeries'];

export function UserGrowthCard({ summary }: { summary: DashboardSummary }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState<SeriesFilter>('all');

  const series = summary.userGrowthSeries[filter] ?? summary.userGrowthSeries.all;

  return (
    <section className="flex h-full flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {t('dashboard.userGrowthTitle')}
          </h2>
          <p className="text-[12px] text-[#7D9188]">{t('dashboard.userGrowthSubtitle')}</p>
        </div>

        <SegmentedControl<SeriesFilter>
          ariaLabel="Filter growth chart by role"
          size="xs"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('common.all') },
            { value: 'district', label: 'District' },
            { value: 'company', label: 'Company' },
            { value: 'organization', label: 'Org' },
            { value: 'buyer', label: 'Buyer' },
            { value: 'driver', label: 'Driver' },
          ]}
        />
      </div>

      <AreaChart
        data={series}
        ariaLabel="6-month platform user growth"
        valueSuffix="users"
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5ECE8] pt-3 text-[12px] dark:border-[#1E3A2F]">
        <span className="text-[#5A6F66] dark:text-[#9CB2A8]">
          {t('dashboard.newRegsThisWeek')}:{' '}
          <strong className="tabular-nums text-[#102A22] dark:text-[#E8F1ED]">
            +{formatNumber(summary.newRegistrationsThisWeek)}
          </strong>
        </span>
        <span className="tabular-nums font-semibold text-[#01402E] dark:text-[#6EE7B7]">
          {t('dashboard.weeklyIncrease', { pct: summary.weeklyGrowthPct })}
        </span>
      </div>
    </section>
  );
}

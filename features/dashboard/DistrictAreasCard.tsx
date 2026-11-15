'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { DashboardSummary } from '@/types/admin';
import { BarList } from '@/components/ui/BarList';
import { useI18n } from '@/providers/I18nProvider';
import { formatNumber } from '@/lib/format';

export function DistrictAreasCard({ summary }: { summary: DashboardSummary }) {
  const router = useRouter();
  const { t } = useI18n();

  return (
    <section className="rounded-xl border border-[#E6ECE9] bg-white p-5 shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            {t('dashboard.areasByDistrictTitle')}
          </h2>
          <p className="text-[12px] text-[#7D9188]">
            {t('dashboard.areasByDistrictFootnote', {
              areas: formatNumber(summary.totalBinAreas),
              districts: summary.districtPortalsTotal,
            })}
          </p>
        </div>
        <Link
          href="/admin/areas"
          className="text-[12.5px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
        >
          {t('common.viewAll')}
        </Link>
      </div>

      <BarList
        items={summary.topDistrictsByAreas.map((d) => ({
          id: d.districtId,
          label: d.districtName,
          sublabel: `${formatNumber(d.binCount)} bins`,
          value: d.areaCount,
          onClick: () => router.push(`/admin/areas?districtId=${encodeURIComponent(d.districtId)}`),
        }))}
        formatValue={(v) => `${v} areas`}
      />
    </section>
  );
}

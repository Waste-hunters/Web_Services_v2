'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Building2,
  Download,
  ExternalLink,
  MapPin,
  MoreHorizontal,
  Trash2,
  Users,
} from 'lucide-react';
import type { DashboardSummary } from '@/types/admin';
import { formatNumber } from '@/lib/format';
import { downloadCsv } from '@/lib/utils';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { IconButton } from '@/components/ui/IconButton';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';

function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const start = display;
    const diff = value - start;
    if (diff === 0) return;
    const duration = 380;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span className="tabular-nums">{formatNumber(display)}</span>;
}

export function DashboardKpiGrid({ summary }: { summary: DashboardSummary }) {
  const router = useRouter();
  const { t } = useI18n();
  const { success } = useToast();

  const onlineRatePct =
    summary.totalBins > 0 ? Number(((summary.onlineBins / summary.totalBins) * 100).toFixed(1)) : 0;

  const cards = [
    {
      id: 'bins',
      title: t('dashboard.kpiBins'),
      value: summary.totalBins,
      delta: `${onlineRatePct}%`,
      period: 'Online',
      sparkline: summary.sparklines.bins,
      href: '/admin/bins',
      icon: Trash2,
    },
    {
      id: 'users',
      title: t('dashboard.kpiUsers'),
      value: summary.totalUsers,
      delta: `${summary.userGrowthPct}%`,
      period: 'This month',
      sparkline: summary.sparklines.users,
      href: '/admin/users',
      icon: Users,
    },
    {
      id: 'companies',
      title: t('dashboard.kpiCompanies'),
      value: summary.activeCompanies,
      delta: `+${summary.companiesDelta}`,
      period: 'This month',
      sparkline: summary.sparklines.companies,
      href: '/admin/companies',
      icon: Building2,
    },
    {
      id: 'areas',
      title: t('dashboard.kpiAreas'),
      value: summary.totalBinAreas,
      delta: `+${summary.binAreasDelta}`,
      period: 'This month',
      sparkline: summary.sparklines.areas,
      href: '/admin/areas',
      icon: MapPin,
    },
    {
      id: 'alerts',
      title: t('dashboard.kpiAlerts'),
      value: summary.openAlerts,
      delta: `${summary.criticalAlerts}`,
      period: 'Critical open',
      sparkline: summary.sparklines.alerts,
      href: '/admin/alerts',
      icon: Bell,
    },
  ];

  const handleExportCard = (title: string, value: number, series: number[]) => {
    downloadCsv(
      `wastrica-kpi-${title.toLowerCase().replace(/\s+/g, '-')}.csv`,
      series.map((v, idx) => ({ metric: title, period: `T-${series.length - 1 - idx}`, value: v })),
      [
        { key: 'metric', header: 'Metric' },
        { key: 'period', header: 'Period' },
        { key: 'value', header: 'Value' },
      ]
    );
    success('Exported KPI series CSV', `${title}: ${formatNumber(value)}`);
  };

  return (
    <section aria-label="Platform key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <AdminStatCard
          key={card.id}
          label={card.title}
          value={<AnimatedCounter value={card.value} />}
          icon={card.icon}
          trendValue={card.delta}
          trendPeriod={card.period}
          onClick={() => router.push(card.href)}
          topRight={
            <div
              onClick={(e) => e.stopPropagation()}
              className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
            >
              <DropdownMenu
                align="right"
                trigger={
                  <IconButton label={`Actions for ${card.title}`} size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </IconButton>
                }
                items={[
                  {
                    id: 'view',
                    label: t('common.viewDetails'),
                    icon: <ExternalLink className="h-3.5 w-3.5" />,
                    onClick: () => router.push(card.href),
                  },
                  {
                    id: 'export',
                    label: t('common.exportCsv'),
                    icon: <Download className="h-3.5 w-3.5" />,
                    onClick: () => handleExportCard(card.title, card.value, card.sparkline),
                  },
                ]}
              />
            </div>
          }
        />
      ))}
    </section>
  );
}

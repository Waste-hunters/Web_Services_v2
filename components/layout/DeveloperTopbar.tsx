'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  KeyRound,
  LogOut,
  ScrollText,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { PortalTopbar, type PortalNotificationItem, type PortalSearchGroup } from './PortalTopbar';

export function DeveloperTopbar({
  onOpenMobileMenu,
  sidebarCollapsed = false,
  onToggleSidebar,
}: {
  onOpenMobileMenu: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout } = useAuth();

  const [unreadCount, setUnreadCount] = useState(2);

  const pageTitle = useMemo(() => {
    if (pathname === '/developer') return 'AI Analytics';
    if (pathname.startsWith('/developer/logs')) return 'Model Logs';
    if (pathname.startsWith('/developer/api')) return 'API Status';
    return 'Developer Portal';
  }, [pathname]);

  const notifications: PortalNotificationItem[] = useMemo(
    () => [
      {
        id: 'notif-1',
        title: 'Edge Drift Warning in Nyarugenge',
        subtitle: 'Classification confidence fell below 0.82 SLA on 4 bins.',
        createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        unread: true,
        tone: 'warning',
        href: '/developer?wasteType=plastic',
      },
      {
        id: 'notif-2',
        title: 'Candidate Model v2.4.0-rc1 Evaluation Ready',
        subtitle: 'Validation accuracy 94.6% (+0.5% over production).',
        createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        unread: true,
        tone: 'info',
        href: '/developer/logs?tab=training',
      },
      {
        id: 'notif-3',
        title: 'Twilio SMS Gateway Degraded',
        subtitle: 'SMS gateway experiencing delivery latency ~420ms.',
        createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
        unread: false,
        tone: 'warning',
        href: '/developer/api',
      },
    ],
    []
  );

  const baseGroups: PortalSearchGroup[] = useMemo(
    () => [
      {
        key: 'models',
        label: 'Models & Training',
        icon: BrainCircuit,
        items: [
          {
            id: 'm-2.4.0',
            title: 'v2.4.0 (Production INT8)',
            subtitle: 'Quantized MobileNetV2 · 90.3% Val Accuracy · 214ms',
            href: '/developer/logs?tab=training',
          },
          {
            id: 'm-2.4.0-rc2',
            title: 'v2.4.0-rc2 (Candidate)',
            subtitle: 'MobileNetV2 INT8 · 90.8% Val Accuracy · 208ms',
            href: '/developer/logs?tab=training',
          },
          {
            id: 'm-2.3.1',
            title: 'v2.3.1 (Archived)',
            subtitle: 'Previous stable release · 89.6% Val Accuracy',
            href: '/developer/logs?tab=training',
          },
        ],
      },
      {
        key: 'errors',
        label: 'Error Fingerprints',
        icon: AlertTriangle,
        items: [
          {
            id: 'err-1',
            title: 'smart_bin.camera.low_light_blur',
            subtitle: '1,284 occurrences across 41 smart bins',
            href: '/developer/logs?tab=errors',
          },
          {
            id: 'err-2',
            title: 'smart_bin.inference.budget_exceeded',
            subtitle: '312 occurrences exceeding 500ms SLA',
            href: '/developer/logs?tab=errors',
          },
        ],
      },
      {
        key: 'services',
        label: 'Services & Integrations',
        icon: Activity,
        items: [
          {
            id: 'srv-1',
            title: 'Edge Ingestion & Telemetry Gateway',
            subtitle: 'Operational · 99.98% 90d Uptime · 24ms',
            href: '/developer/api',
          },
          {
            id: 'srv-2',
            title: 'Twilio SMS Gateway',
            subtitle: 'Degraded · Carrier queue elevated (240ms)',
            href: '/developer/api',
          },
          {
            id: 'srv-3',
            title: 'Google Maps Telemetry API',
            subtitle: 'Connected · 84ms ping',
            href: '/developer/api',
          },
        ],
      },
    ],
    []
  );

  const runSearch = useCallback(
    (query: string): PortalSearchGroup[] => {
      const q = query.trim().toLowerCase();
      if (!q) return baseGroups;
      return baseGroups.map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.title.toLowerCase().includes(q) ||
            it.subtitle.toLowerCase().includes(q)
        ),
      }));
    },
    [baseGroups]
  );

  return (
    <PortalTopbar
      pageTitle={pageTitle}
      onOpenMobileMenu={onOpenMobileMenu}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={onToggleSidebar}
      searchPlaceholder="Search models, logs, services..."
      runSearch={runSearch}
      notifications={notifications}
      unreadCount={unreadCount}
      onMarkAllRead={() => setUnreadCount(0)}
      notificationsFooterLabel="View all model & system logs"
      notificationsFooterHref="/developer/logs?tab=errors"
      userName={session?.name ?? 'Didier Habimana'}
      userMenuItems={[
        {
          id: 'change-pw',
          label: 'Change Password',
          icon: <KeyRound className="h-3.5 w-3.5" />,
          onClick: () => router.push('/auth/change-password'),
        },
        {
          id: 'model-logs',
          label: 'Model Logs & Telemetry',
          icon: <ScrollText className="h-3.5 w-3.5" />,
          onClick: () => router.push('/developer/logs'),
        },
        {
          id: 'api-status',
          label: 'API Status & Integrations',
          icon: <Activity className="h-3.5 w-3.5" />,
          onClick: () => router.push('/developer/api'),
        },
        {
          id: 'sign-out',
          label: 'Sign Out',
          icon: <LogOut className="h-3.5 w-3.5" />,
          danger: true,
          separatorBefore: true,
          onClick: () => {
            logout();
            router.push('/auth/login');
          },
        },
      ]}
    />
  );
}


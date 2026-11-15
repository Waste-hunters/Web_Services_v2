'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  KeyRound,
  LogOut,
  MapPin,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import type { Alert } from '@/types/admin';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { computeAlertsSummarySync, markAllAlertsRead } from '@/lib/api/alerts';
import { runGlobalSearchSync } from '@/lib/api/search';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import { PortalTopbar, type PortalNotificationItem, type PortalSearchGroup } from './PortalTopbar';

export function AdminTopbar({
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
  const { t } = useI18n();

  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const syncAlerts = () => {
      const db = getStore();
      setRecentAlerts(db.alerts.slice(0, 6));
      setUnreadCount(computeAlertsSummarySync().unread);
    };
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) syncAlerts();
    });
    const unsub = subscribeStore(syncAlerts);
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  const pageTitle = useMemo(() => {
    if (pathname === '/admin') return t('nav.dashboard');
    if (pathname.startsWith('/admin/users')) return t('nav.users');
    if (pathname.startsWith('/admin/companies/')) return t('nav.companies');
    if (pathname.startsWith('/admin/companies')) return t('nav.companies');
    if (pathname.startsWith('/admin/areas')) return t('nav.areas');
    if (pathname.startsWith('/admin/bins')) return t('nav.bins');
    if (pathname.startsWith('/admin/alerts')) return t('nav.alerts');
    if (pathname.startsWith('/admin/settings')) return t('nav.settings');
    return t('common.adminPortal');
  }, [pathname, t]);

  const runSearch = useCallback(
    (query: string): PortalSearchGroup[] => {
      const groups = runGlobalSearchSync(query);
      return [
        { key: 'users', label: t('topbar.groupUsers'), icon: Users, items: groups.users },
        { key: 'companies', label: t('topbar.groupCompanies'), icon: Building2, items: groups.companies },
        { key: 'areas', label: t('topbar.groupAreas'), icon: MapPin, items: groups.areas },
        { key: 'bins', label: t('topbar.groupBins'), icon: Trash2, items: groups.bins },
      ];
    },
    [t]
  );

  const notifications: PortalNotificationItem[] = useMemo(
    () =>
      recentAlerts.map((a) => ({
        id: a.id,
        title: a.title,
        createdAt: a.createdAt,
        unread: !a.read,
        tone: a.severity,
        href: '/admin/alerts',
      })),
    [recentAlerts]
  );

  return (
    <PortalTopbar
      pageTitle={pageTitle}
      onOpenMobileMenu={onOpenMobileMenu}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={onToggleSidebar}
      searchPlaceholder={t('topbar.searchPlaceholder')}
      runSearch={runSearch}
      notifications={notifications}
      unreadCount={unreadCount}
      onMarkAllRead={() => void markAllAlertsRead()}
      notificationsFooterLabel={t('topbar.viewAllAlerts')}
      notificationsFooterHref="/admin/alerts"
      userName={session?.name ?? 'Eric Mugisha'}
      userMenuItems={[
        {
          id: 'change-pw',
          label: t('topbar.changePassword'),
          icon: <KeyRound className="h-3.5 w-3.5" />,
          onClick: () => router.push('/auth/change-password'),
        },
        {
          id: 'sys-settings',
          label: t('nav.settings'),
          icon: <Settings className="h-3.5 w-3.5" />,
          onClick: () => router.push('/admin/settings'),
        },
        {
          id: 'sign-out',
          label: t('topbar.signOut'),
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

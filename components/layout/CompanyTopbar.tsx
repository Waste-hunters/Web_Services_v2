'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  KeyRound,
  LogOut,
  MapPin,
  Route,
  Truck,
  Users,
} from 'lucide-react';
import { subscribeStore } from '@/lib/mock/store';
import {
  getCompanyNotificationsSync,
  markAllCompanyNotificationsRead,
  runCompanySearchSync,
} from '@/lib/api/company/dashboard';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import type { CompanyNotification } from '@/types/company';
import { PortalTopbar, type PortalNotificationItem, type PortalSearchGroup } from './PortalTopbar';

export function CompanyTopbar({
  onOpenMobileMenu,
  sidebarCollapsed = false,
  onToggleSidebar,
  onOpenProfile,
}: {
  onOpenMobileMenu: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenProfile: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout } = useAuth();
  const { t } = useI18n();

  const [notifs, setNotifs] = useState<CompanyNotification[]>([]);

  useEffect(() => {
    const syncNotifs = () => {
      setNotifs(getCompanyNotificationsSync());
    };
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) syncNotifs();
    });
    const unsub = subscribeStore(syncNotifs);
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  const pageTitle = useMemo(() => {
    if (pathname === '/company') return t('company.navDashboard');
    if (pathname.startsWith('/company/collections')) return t('company.navCollections');
    if (pathname.startsWith('/company/drivers/')) return t('company.navDrivers');
    if (pathname.startsWith('/company/drivers')) return t('company.navDrivers');
    if (pathname.startsWith('/company/routes')) return t('company.navRoutes');
    return t('company.portalLabel');
  }, [pathname, t]);

  const runSearch = useCallback((query: string): PortalSearchGroup[] => {
    const groups = runCompanySearchSync(query);
    return [
      { key: 'collections', label: 'Collections', icon: Truck, items: groups.collections },
      { key: 'drivers', label: 'Drivers', icon: Users, items: groups.drivers },
      { key: 'routes', label: 'Routes', icon: Route, items: groups.routes },
      { key: 'areas', label: 'Bin Areas', icon: MapPin, items: groups.areas },
    ];
  }, []);

  const notifications: PortalNotificationItem[] = useMemo(
    () =>
      notifs.map((n) => ({
        id: n.id,
        title: n.title,
        subtitle: n.description,
        createdAt: n.createdAt,
        unread: !n.read,
        tone: n.type === 'delay' ? 'critical' : n.type === 'hotspot' ? 'warning' : 'info',
        href: n.href,
      })),
    [notifs]
  );

  const unreadCount = useMemo(() => notifs.filter((n) => !n.read).length, [notifs]);

  return (
    <PortalTopbar
      pageTitle={pageTitle}
      onOpenMobileMenu={onOpenMobileMenu}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={onToggleSidebar}
      searchPlaceholder="Search collections, drivers, routes, areas..."
      runSearch={runSearch}
      notifications={notifications}
      unreadCount={unreadCount}
      onMarkAllRead={markAllCompanyNotificationsRead}
      notificationsFooterLabel="View all collections"
      notificationsFooterHref="/company/collections"
      userName={session?.name ?? 'Aline Uwase'}
      userMenuItems={[
        {
          id: 'company-profile',
          label: 'Company profile',
          icon: <Building2 className="h-3.5 w-3.5" />,
          onClick: onOpenProfile,
        },
        {
          id: 'change-pw',
          label: t('topbar.changePassword'),
          icon: <KeyRound className="h-3.5 w-3.5" />,
          onClick: () => router.push('/auth/change-password'),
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


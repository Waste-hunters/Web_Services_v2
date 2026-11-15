'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { KeyRound, LogOut, Receipt, Settings, Truck, Users } from 'lucide-react';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { markAllDistrictNotificationsRead } from '@/lib/api/district/notifications';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import { DEFAULT_OFFICER_NAME, formatRwf } from '@/lib/constants/district';
import type { DistrictNotification } from '@/types/district';
import { PortalTopbar, type PortalNotificationItem, type PortalSearchGroup } from './PortalTopbar';

export function DistrictTopbar({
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

  const [notifs, setNotifs] = useState<DistrictNotification[]>([]);

  useEffect(() => {
    const syncNotifs = () => {
      const db = getStore();
      setNotifs([...db.districtNotifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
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
    if (pathname === '/district') return t('district.navDashboard');
    if (pathname.startsWith('/district/payers')) return t('district.navPayers');
    if (pathname.startsWith('/district/collections')) return t('district.navCollections');
    if (pathname.startsWith('/district/reports')) return t('district.navReports');
    if (pathname.startsWith('/district/notifications')) return t('district.navNotifications');
    if (pathname.startsWith('/district/settings')) return t('district.navSettings');
    return t('district.navDashboard');
  }, [pathname, t]);

  const runSearch = useCallback((query: string): PortalSearchGroup[] => {
    const q = query.trim().toLowerCase();
    const db = getStore();

    const payers = db.districtPayers
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.zone.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((p) => ({
        id: p.id,
        title: p.name,
        subtitle: `${p.zone} · ${formatRwf(p.monthlyFeeRwf)}`,
        href: `/district/payers/${p.id}`,
      }));

    const payments = db.districtPayments
      .filter(
        (pay) =>
          pay.receiptNo.toLowerCase().includes(q) ||
          pay.payerName.toLowerCase().includes(q) ||
          pay.reference.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((pay) => ({
        id: pay.id,
        title: `${pay.receiptNo} — ${pay.payerName}`,
        subtitle: `${formatRwf(pay.amountRwf)} · ${pay.method}`,
        href: `/district/payers/${pay.payerId}`,
      }));

    const collections = db.districtCollections
      .filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          (c.payerName?.toLowerCase().includes(q) ?? false) ||
          c.zone.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        title: `${c.code} · ${c.zone}`,
        subtitle: c.payerName ?? 'Unlinked payer',
        href: '/district/collections',
      }));

    return [
      { key: 'payers', label: 'Payers', icon: Users, items: payers },
      { key: 'payments', label: 'Receipts', icon: Receipt, items: payments },
      { key: 'collections', label: 'Collections', icon: Truck, items: collections },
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
        tone: n.category === 'overdue' ? 'critical' : n.category === 'collection' ? 'warning' : 'info',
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
      searchPlaceholder={t('district.searchPlaceholder')}
      runSearch={runSearch}
      notifications={notifications}
      unreadCount={unreadCount}
      onMarkAllRead={markAllDistrictNotificationsRead}
      notificationsFooterLabel="View all notifications"
      notificationsFooterHref="/district/notifications"
      userName={session?.name ?? DEFAULT_OFFICER_NAME}
      userMenuItems={[
        {
          id: 'sector-settings',
          label: t('district.navSettings'),
          icon: <Settings className="h-3.5 w-3.5" />,
          onClick: () => router.push('/district/settings'),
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


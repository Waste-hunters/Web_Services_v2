'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, KeyRound, LogOut, Package, Settings, ShieldCheck, Tag } from 'lucide-react';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { useAuth } from '@/providers/AuthProvider';
import { PortalTopbar, type PortalNotificationItem, type PortalSearchGroup } from './PortalTopbar';

export function OrganizationTopbar({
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
  const [notifs, setNotifs] = useState<PortalNotificationItem[]>([]);

  useEffect(() => {
    const syncNotifs = () => {
      const db = getStore();
      const orgNotifs = db.orgNotifications ?? [];
      setNotifs(
        orgNotifs.map((n) => ({
          id: n.id,
          title: n.title,
          subtitle: n.body,
          createdAt: n.timestamp,
          unread: !n.read,
          tone: n.category === 'compliance' ? 'critical' : n.category === 'inquiry' ? 'warning' : 'info',
          href: n.actionUrl || '/organization/listings',
        }))
      );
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
    if (pathname === '/organization') return 'Dashboard';
    if (pathname.startsWith('/organization/analytics')) return 'Waste Analytics';
    if (pathname.startsWith('/organization/sell')) return 'Sell Waste';
    if (pathname.startsWith('/organization/listings')) return 'My Listings';
    if (pathname.startsWith('/organization/compliance')) return 'REMA Compliance';
    if (pathname.startsWith('/organization/settings')) return 'Organization Settings';
    return 'Organization Portal';
  }, [pathname]);

  const runSearch = useCallback((query: string): PortalSearchGroup[] => {
    const q = query.trim().toLowerCase();
    const db = getStore();

    const listings = (db.orgListings ?? [])
      .filter((l) => l.title.toLowerCase().includes(q) || l.materialSubtype.toLowerCase().includes(q))
      .slice(0, 4)
      .map((l) => ({
        id: l.id,
        title: l.title,
        subtitle: `${l.availableKg} kg · ${l.pricePerKg} RWF/kg · ${l.status}`,
        href: `/organization/listings?id=${l.id}`,
      }));

    const inquiries = (db.orgInquiries ?? [])
      .filter((i) => i.buyerName.toLowerCase().includes(q) || i.buyerCompany.toLowerCase().includes(q))
      .slice(0, 4)
      .map((i) => ({
        id: i.id,
        title: `${i.buyerCompany} (${i.buyerName})`,
        subtitle: `${i.listingTitle} · ${i.status}`,
        href: `/organization/listings?tab=inquiries&inquiryId=${i.id}`,
      }));

    return [
      { key: 'listings', label: 'Marketplace Listings', icon: Package, items: listings },
      { key: 'inquiries', label: 'Buyer Inquiries', icon: Tag, items: inquiries },
    ];
  }, []);

  const handleMarkAllRead = () => {
    setNotifs((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const unreadCount = useMemo(() => notifs.filter((n) => n.unread).length, [notifs]);

  return (
    <PortalTopbar
      pageTitle={pageTitle}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={onToggleSidebar}
      onOpenMobileMenu={onOpenMobileMenu}
      searchPlaceholder="Search listings, inquiries, waste streams..."
      runSearch={runSearch}
      notifications={notifs}
      unreadCount={unreadCount}
      onMarkAllRead={handleMarkAllRead}
      notificationsFooterLabel="View all listings"
      notificationsFooterHref="/organization/listings"
      userName={session?.name || 'Amina Ingabire'}
      userMenuItems={[
        {
          id: 'org-settings',
          label: 'Settings & Bins',
          icon: <Settings className="h-3.5 w-3.5" />,
          onClick: () => router.push('/organization/settings'),
        },
        {
          id: 'org-change-password',
          label: 'Change Password',
          icon: <KeyRound className="h-3.5 w-3.5" />,
          onClick: () => router.push('/auth/change-password'),
        },
        {
          id: 'org-sign-out',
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


'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, KeyRound, LogOut, Package, ShoppingBag, MessageSquare, BarChart3, Settings } from 'lucide-react';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { useAuth } from '@/providers/AuthProvider';
import { PortalTopbar, type PortalNotificationItem, type PortalSearchGroup } from './PortalTopbar';

export function BuyerTopbar({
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
      const buyerNotifs = (db.buyerNotifications ?? []).filter(
        (n) => n.buyerId === (session?.buyerId ?? 'byr-001')
      );
      setNotifs(
        buyerNotifs.map((n) => ({
          id: n.id,
          title: n.title,
          subtitle: n.description,
          createdAt: n.createdAt,
          unread: !n.read,
          tone: n.category === 'inquiry' ? 'warning' : n.category === 'transaction' ? 'info' : 'neutral',
          href: n.href || '/buyer/inquiries',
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
  }, [session?.buyerId]);

  const pageTitle = useMemo(() => {
    if (pathname === '/buyer') return 'Procurement Dashboard';
    if (pathname.startsWith('/buyer/companies')) return 'Browse Verified Sellers';
    if (pathname.startsWith('/buyer/inquiries')) return 'Inquiries & Orders';
    if (pathname.startsWith('/buyer/analytics')) return 'Procurement Analytics';
    if (pathname.startsWith('/buyer/settings')) return 'Buyer Settings';
    return 'Buyer Portal';
  }, [pathname]);

  const searchGroups: PortalSearchGroup[] = useMemo(() => {
    return [
      {
        title: 'Marketplace Navigation',
        items: [
          {
            id: 'nav-dashboard',
            label: 'Procurement Dashboard',
            subtitle: 'Overview KPIs, monthly volume & top sellers',
            href: '/buyer',
            icon: <Package className="h-4 w-4" />,
          },
          {
            id: 'nav-sellers',
            label: 'Browse Verified Sellers',
            subtitle: 'Search 42 selling organizations & 164 waste streams',
            href: '/buyer/companies',
            icon: <ShoppingBag className="h-4 w-4" />,
          },
          {
            id: 'nav-inquiries',
            label: 'Inquiries & Active Orders',
            subtitle: 'Manage negotiations, counter-offers and collections',
            href: '/buyer/inquiries',
            icon: <MessageSquare className="h-4 w-4" />,
          },
          {
            id: 'nav-analytics',
            label: 'Procurement Analytics',
            subtitle: 'Spend trends, purity ratings, and regional pricing index',
            href: '/buyer/analytics',
            icon: <BarChart3 className="h-4 w-4" />,
          },
          {
            id: 'nav-settings',
            label: 'Buyer Settings',
            subtitle: 'RDB credentials, REMA licenses, and fleet preferences',
            href: '/buyer/settings',
            icon: <Settings className="h-4 w-4" />,
          },
        ],
      },
    ];
  }, []);

  return (
    <PortalTopbar
      pageTitle={pageTitle}
      onOpenMobileMenu={onOpenMobileMenu}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={onToggleSidebar}
      notifications={notifs}
      searchGroups={searchGroups}
      searchPlaceholder="Search materials, sellers, sectors..."
      userName={session?.name || 'Jean Paul Nkurunziza'}
      userSubtitle={session?.buyerCompanyName || 'Isoko Recycling Ltd'}
      userMenuItems={[
        {
          id: 'buyer-password',
          label: 'Change Password',
          icon: <KeyRound className="h-3.5 w-3.5" />,
          onClick: () => router.push('/auth/change-password'),
        },
        {
          id: 'buyer-logout',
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


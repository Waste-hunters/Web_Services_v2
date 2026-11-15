'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Route,
  Truck,
  Users,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { getCompanyTodayIso } from '@/lib/api/company/dashboard';
import { PortalSidebar } from './PortalSidebar';

export function CompanySidebar({
  collapsed = false,
  mobileOpen,
  onCloseMobile,
  onOpenProfile,
}: {
  collapsed?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenProfile: () => void;
}) {
  const router = useRouter();
  const { session, logout } = useAuth();
  const { t } = useI18n();
  const [unassignedBadge, setUnassignedBadge] = useState(0);

  useEffect(() => {
    const refreshBadge = () => {
      const db = getStore();
      const today = getCompanyTodayIso();
      const count = db.companyCollections.filter(
        (c) =>
          c.scheduledDate === today &&
          !c.driverId &&
          c.status !== 'completed' &&
          c.status !== 'cancelled'
      ).length;
      setUnassignedBadge(count);
    };
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) refreshBadge();
    });
    const unsub = subscribeStore(refreshBadge);
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  const navItems = [
    { href: '/company', label: t('company.navDashboard'), icon: LayoutDashboard, exact: true },
    {
      href: '/company/collections',
      label: t('company.navCollections'),
      icon: Truck,
      exact: false,
      badge: unassignedBadge,
    },
    { href: '/company/drivers', label: t('company.navDrivers'), icon: Users, exact: false },
    { href: '/company/routes', label: t('company.navRoutes'), icon: Route, exact: false },
  ];

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <PortalSidebar
      ariaLabel="Company sidebar navigation"
      homeHref="/company"
      rolePill="COMPANY"
      navItems={navItems}
      collapsed={collapsed}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      helpTitle="Dispatch Help"
      helpSubtitle="Kigali Green Collect Operations"
      helpFaqs={[
        {
          question: 'How are waste hotspots detected?',
          answer: (
            <>
              Areas averaging <strong>&gt;= 75% fill</strong> or recording <strong>&gt;= 2 overflows in 7 days</strong> appear on the Dashboard hotspot ranking.
            </>
          ),
        },
        {
          question: 'Why cannot I move an unassigned collection to In progress?',
          answer: (
            <>
              Every active pickup requires an assigned driver and vehicle. Assign one inline or via <strong>Auto-assign all</strong> first.
            </>
          ),
        },
        {
          question: 'How does Route optimization work?',
          answer: (
            <>
              Our nearest-neighbor optimizer sequences high-fill stops and minimizes total road distance across Gasabo, Kicukiro, Nyarugenge, and Bugesera.
            </>
          ),
        },
      ]}
      userName={session?.name ?? 'Aline Uwase'}
      userSubtitle={session?.companyName ?? 'Kigali Green Collect Ltd'}
      userMenuItems={[
        {
          id: 'company-profile',
          label: 'Company profile',
          icon: <Building2 className="h-3.5 w-3.5" />,
          onClick: onOpenProfile,
        },
        {
          id: 'change-password',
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
          onClick: handleLogout,
        },
      ]}
    />
  );
}


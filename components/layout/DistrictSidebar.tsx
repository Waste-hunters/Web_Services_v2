'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  FileBarChart2,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Settings,
  Truck,
  Users,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { DEFAULT_OFFICER_NAME, DEFAULT_SECTOR_NAME } from '@/lib/constants/district';
import { PortalSidebar } from './PortalSidebar';

export function DistrictSidebar({
  collapsed = false,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const router = useRouter();
  const { session, logout } = useAuth();
  const { t } = useI18n();
  const [unreadBadge, setUnreadBadge] = useState(0);

  useEffect(() => {
    const refreshBadge = () => {
      const db = getStore();
      setUnreadBadge(db.districtNotifications.filter((n) => !n.read).length);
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
    { href: '/district', label: t('district.navDashboard'), icon: LayoutDashboard, exact: true },
    { href: '/district/payers', label: t('district.navPayers'), icon: Users, exact: false },
    { href: '/district/collections', label: t('district.navCollections'), icon: Truck, exact: false },
    { href: '/district/reports', label: t('district.navReports'), icon: FileBarChart2, exact: false },
    {
      href: '/district/notifications',
      label: t('district.navNotifications'),
      icon: Bell,
      exact: false,
      badge: unreadBadge,
    },
    { href: '/district/settings', label: t('district.navSettings'), icon: Settings, exact: false },
  ];

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <PortalSidebar
      ariaLabel="District portal sidebar navigation"
      homeHref="/district"
      rolePill="DISTRICT"
      navItems={navItems}
      collapsed={collapsed}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      helpTitle="District Operations Help"
      helpSubtitle={`${session?.district ?? 'Gasabo'} District, Kigali`}
      helpFaqs={[
        {
          question: 'When are automatic collection holds applied?',
          answer: (
            <>
              Accounts overdue past the configured grace period (<strong>15 days</strong> by default) receive an automatic collection hold until payment is recorded.
            </>
          ),
        },
        {
          question: 'How does payment verification sync with Company drivers?',
          answer: (
            <>
              Linking a payer and verifying payment in <strong>Collections</strong> updates the shared store so Company dispatch sees verified or held pickups immediately.
            </>
          ),
        },
        {
          question: 'Can I bulk-import district residents and businesses?',
          answer: (
            <>
              Yes. Use <strong>Register payer</strong> on the Payers screen to add an individual account or paste CSV rows for batch onboarding.
            </>
          ),
        },
      ]}
      userName={session?.name ?? DEFAULT_OFFICER_NAME}
      userSubtitle={`${session?.district ?? 'Gasabo'} District, Kigali`}
      userMenuItems={[
        {
          id: 'district-settings',
          label: t('district.navSettings'),
          icon: <Settings className="h-3.5 w-3.5" />,
          onClick: () => router.push('/district/settings'),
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


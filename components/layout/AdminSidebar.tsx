'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Building2,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useI18n } from '@/providers/I18nProvider';
import { computeAlertsSummarySync } from '@/lib/api/alerts';
import { subscribeStore } from '@/lib/mock/store';
import { PortalSidebar } from './PortalSidebar';

export interface AdminSidebarProps {
  collapsed?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  collapsed = false,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const router = useRouter();
  const { session, logout } = useAuth();
  const { t } = useI18n();
  const [openAlertsCount, setOpenAlertsCount] = useState(0);

  useEffect(() => {
    const refreshCount = () => {
      setOpenAlertsCount(computeAlertsSummarySync().open);
    };
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) refreshCount();
    });
    const unsub = subscribeStore(refreshCount);
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  const navItems = [
    { href: '/admin', label: t('nav.dashboard'), icon: LayoutDashboard, exact: true },
    { href: '/admin/users', label: t('nav.users'), icon: Users, exact: false },
    { href: '/admin/companies', label: t('nav.companies'), icon: Building2, exact: false },
    { href: '/admin/areas', label: t('nav.areas'), icon: MapPin, exact: false },
    { href: '/admin/bins', label: t('nav.bins'), icon: Trash2, exact: false },
    {
      href: '/admin/alerts',
      label: t('nav.alerts'),
      icon: Bell,
      exact: false,
      badge: openAlertsCount,
    },
    { href: '/admin/settings', label: t('nav.settings'), icon: Settings, exact: false },
  ];

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <PortalSidebar
      ariaLabel="Admin sidebar navigation"
      homeHref="/admin"
      navItems={navItems}
      collapsed={collapsed}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      helpTitle={t('nav.helpSupport')}
      helpSubtitle="Wastrica Admin Operations Guide"
      helpFaqs={[
        {
          question: 'How do District Admins get onboarded?',
          answer: (
            <>
              Use <strong>Create District User</strong> on the Dashboard or User Management page. A
              temporary password is generated immediately for first login.
            </>
          ),
        },
        {
          question: 'How are bin codes assigned?',
          answer: (
            <>
              Each new bin receives an automatic <code>WST-{'<DIST>'}-{'<NUM>'}</code> identifier
              based on its assigned bin area.
            </>
          ),
        },
        {
          question: 'Keyboard shortcuts',
          answer: (
            <>
              Press <code>/</code> or <code>Ctrl+K</code> anywhere to jump straight into global
              search.
            </>
          ),
        },
      ]}
      userName={session?.name ?? 'Eric Mugisha'}
      userSubtitle={session?.email ?? 'admin@wastrica.rw'}
      userMenuItems={[
        {
          id: 'change-password',
          label: t('topbar.changePassword'),
          icon: <KeyRound className="h-3.5 w-3.5" />,
          onClick: () => router.push('/auth/change-password'),
        },
        {
          id: 'settings',
          label: t('nav.settings'),
          icon: <Settings className="h-3.5 w-3.5" />,
          onClick: () => router.push('/admin/settings'),
        },
        {
          id: 'logout',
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

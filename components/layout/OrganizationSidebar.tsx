'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  PlusCircle,
  Package,
  ShieldCheck,
  Settings,
  LogOut,
  KeyRound,
  Building2,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { PortalSidebar } from './PortalSidebar';

export function OrganizationSidebar({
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
  const [unreadInquiries, setUnreadInquiries] = useState(0);

  useEffect(() => {
    const refreshBadge = () => {
      const db = getStore();
      const inqs = db.orgInquiries ?? [];
      const pendingCount = inqs.filter((i) => i.status === 'pending').length;
      setUnreadInquiries(pendingCount);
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
    {
      href: '/organization',
      label: 'Dashboard',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: '/organization/analytics',
      label: 'Analytics',
      icon: BarChart3,
      exact: false,
    },
    {
      href: '/organization/sell',
      label: 'Sell Waste',
      icon: PlusCircle,
      exact: false,
    },
    {
      href: '/organization/listings',
      label: 'My Listings',
      icon: Package,
      badge: unreadInquiries > 0 ? unreadInquiries : undefined,
      exact: false,
    },
    {
      href: '/organization/compliance',
      label: 'Compliance',
      icon: ShieldCheck,
      exact: false,
    },
    {
      href: '/organization/settings',
      label: 'Settings',
      icon: Settings,
      exact: false,
    },
  ];

  return (
    <PortalSidebar
      ariaLabel="Organization navigation"
      homeHref="/organization"
      rolePill="ORGANIZATION"
      navItems={navItems}
      collapsed={collapsed}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      helpTitle="Organization Portal FAQs"
      helpSubtitle="Smart bins, marketplace selling & REMA compliance"
      helpFaqs={[
        {
          question: 'How does Wastrica record waste volumes?',
          answer:
            'Optical and ultrasonic sensors embedded in your smart bins automatically identify waste streams and log weights with every disposal.',
        },
        {
          question: 'How do marketplace sales work?',
          answer:
            'You list segregated secondary materials with asking prices. Certified recyclers submit purchase offers that you can accept or counter.',
        },
        {
          question: 'How are REMA compliance audits submitted?',
          answer:
            'Reports are synthesized on the 1st of each month and can be transmitted directly to the REMA regulatory gateway or exported as certified PDFs.',
        },
      ]}
      userName={session?.name || 'Amina Ingabire'}
      userSubtitle={
        session?.organizationName
          ? `${session.organizationName} · Sustainability`
          : 'Umutuzo Grand Hotel · Sustainability'
      }
      userMenuItems={[
        {
          id: 'org-profile',
          label: 'Organization Profile',
          icon: <Building2 className="h-3.5 w-3.5" />,
          onClick: () => router.push('/organization/settings'),
        },
        {
          id: 'org-password',
          label: 'Change Password',
          icon: <KeyRound className="h-3.5 w-3.5" />,
          onClick: () => router.push('/auth/change-password'),
        },
        {
          id: 'org-logout',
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


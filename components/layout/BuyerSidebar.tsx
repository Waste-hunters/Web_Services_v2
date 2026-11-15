'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  MessageSquare,
  BarChart3,
  Settings,
  Building2,
  KeyRound,
  LogOut,
  FileCheck,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { PortalSidebar } from './PortalSidebar';
import type { Buyer } from '@/types/buyer';

export function BuyerSidebar({
  collapsed = false,
  mobileOpen,
  onCloseMobile,
  onOpenCompanyProfile,
}: {
  collapsed?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenCompanyProfile?: () => void;
}) {
  const router = useRouter();
  const { session, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const refreshBadge = () => {
      const db = getStore();
      const inqs = (db.orgInquiries ?? []).filter(
        (i) => i.buyerId === (session?.buyerId ?? 'byr-001')
      );
      const unread = inqs.filter((i) => i.unreadForBuyer || i.status === 'responded').length;
      setUnreadCount(unread);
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
  }, [session?.buyerId]);

  const navItems = [
    {
      href: '/buyer',
      label: 'Dashboard',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: '/buyer/companies',
      label: 'Browse Sellers',
      icon: ShoppingBag,
      exact: false,
    },
    {
      href: '/buyer/inquiries',
      label: 'Inquiries & Orders',
      icon: MessageSquare,
      badge: unreadCount > 0 ? unreadCount : undefined,
      exact: false,
    },
    {
      href: '/buyer/analytics',
      label: 'Analytics',
      icon: BarChart3,
      exact: false,
    },
    {
      href: '/buyer/settings',
      label: 'Settings',
      icon: Settings,
      exact: false,
    },
  ];

  return (
    <PortalSidebar
      ariaLabel="Buyer navigation"
      homeHref="/buyer"
      rolePill="BUYER"
      navItems={navItems}
      collapsed={collapsed}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      helpTitle="Buyer Procurement FAQs"
      helpSubtitle="Secondary materials sourcing & verified trading"
      helpFaqs={[
        {
          question: 'How do I purchase recyclable waste from sellers?',
          answer:
            'Browse verified selling organizations, inspect their pre-sorted streams and asking prices, and submit a purchase inquiry with your desired quantity and price.',
        },
        {
          question: 'What are the rules for electronic waste (e-waste)?',
          answer:
            'E-waste is regulated under REMA environmental directives. Only certified recyclers with a valid REMA hazardous waste permit can purchase e-waste lots.',
        },
        {
          question: 'How is collection and weighing handled?',
          answer:
            'Orders specify buyer or seller transport. Materials are weighed upon arrival using certified commercial scales or on-site weighbridges.',
        },
      ]}
      userName={session?.name || 'Jean Paul Nkurunziza'}
      userSubtitle={
        session?.buyerCompanyName
          ? `${session.buyerCompanyName} · Procurement`
          : 'Isoko Recycling Ltd · Procurement'
      }
      userMenuItems={[
        {
          id: 'buyer-profile',
          label: 'Buyer Profile',
          icon: <Building2 className="h-3.5 w-3.5" />,
          onClick: () => router.push('/buyer/settings'),
        },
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


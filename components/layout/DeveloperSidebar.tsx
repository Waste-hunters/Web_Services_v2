'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { BrainCircuit, ScrollText, Activity, KeyRound, LogOut } from 'lucide-react';
import { PortalSidebar, type PortalNavItem, type PortalHelpFaq } from '@/components/layout/PortalSidebar';
import { useAuth } from '@/providers/AuthProvider';

interface DeveloperSidebarProps {
  collapsed?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function DeveloperSidebar({
  collapsed = false,
  mobileOpen,
  onCloseMobile,
}: DeveloperSidebarProps) {
  const router = useRouter();
  const { session, logout } = useAuth();

  const navItems: PortalNavItem[] = [
    {
      href: '/developer',
      label: 'AI Analytics',
      icon: BrainCircuit,
      exact: true,
    },
    {
      href: '/developer/logs',
      label: 'Model Logs',
      icon: ScrollText,
      badge: 6, // 6 new errors
    },
    {
      href: '/developer/api',
      label: 'API Status',
      icon: Activity,
    },
  ];

  const helpFaqs: PortalHelpFaq[] = [
    {
      question: 'How are edge and cloud accuracies measured?',
      answer: (
        <p>
          Edge models infer locally on bin gateways (Raspberry Pi/Jetson) with lightweight INT8 Quantized MobileNetV3 (latency ~210ms).
          Ambiguous captures with confidence below 0.80 escalate to cloud FP16 ViT models for secondary verification.
        </p>
      ),
    },
    {
      question: 'When does automatic model retraining trigger?',
      answer: (
        <p>
          Retraining triggers weekly on schedule, or automatically when drift alert thresholds fire or open organization feedback reports exceed 20 verified samples.
        </p>
      ),
    },
    {
      question: 'How do I promote a candidate model to production?',
      answer: (
        <p>
          Navigate to <strong>Model Logs &gt; Training</strong>, review validation loss curves and metrics for the candidate, and click <strong>Promote to Production</strong>. A 10% canary traffic rollout will initiate.
        </p>
      ),
    },
  ];

  const userMenuItems = [
    {
      id: 'change-pw',
      label: 'Change Password',
      icon: <KeyRound className="h-3.5 w-3.5" />,
      onClick: () => router.push('/auth/change-password'),
    },
    {
      id: 'api-status',
      label: 'System & API Status',
      icon: <Activity className="h-3.5 w-3.5" />,
      onClick: () => router.push('/developer/api'),
    },
    {
      id: 'logout',
      label: 'Sign Out',
      icon: <LogOut className="h-3.5 w-3.5" />,
      danger: true,
      separatorBefore: true,
      onClick: () => {
        logout();
        router.push('/auth/login');
      },
    },
  ];

  return (
    <PortalSidebar
      ariaLabel="Developer Portal Navigation"
      homeHref="/developer"
      rolePill="DEVELOPER"
      navItems={navItems}
      collapsed={collapsed}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      helpTitle="Developer Guide"
      helpSubtitle="AI pipelines, models & platform telemetry"
      helpFaqs={helpFaqs}
      userName={session?.name || 'Didier Habimana'}
      userSubtitle={session?.email || 'developer@wastrica.rw'}
      userMenuItems={userMenuItems}
    />
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AlertTriangle, Clock, ShieldAlert, X } from 'lucide-react';
import { OrganizationSidebar } from '@/components/layout/OrganizationSidebar';
import { OrganizationTopbar } from '@/components/layout/OrganizationTopbar';
import { PageTransition } from '@/components/layout/PageTransition';
import { SystemStatusBanner } from '@/components/layout/SystemStatusBanner';
import { useAuth } from '@/providers/AuthProvider';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Organization } from '@/types/organization';
import type { DistrictPayer } from '@/types/district';

export default function OrganizationLayout({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [org, setOrg] = useState<Organization | null>(null);
  const [payer, setPayer] = useState<DistrictPayer | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem('wastrica.organization.sidebar.collapsed');
        if (saved === 'true') setCollapsed(true);
      } catch {}
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const syncOrgState = () => {
    const db = getStore();
    const currentOrg =
      db.organizations?.find((o) => o.id === session?.organizationId) ??
      db.organizations?.find((o) => o.contactEmail === session?.email) ??
      db.organizations?.[0] ??
      null;

    setOrg(currentOrg);

    if (currentOrg?.payerId) {
      const linkedPayer = db.districtPayers?.find((p) => p.id === currentOrg.payerId);
      setPayer(linkedPayer ?? null);
    } else {
      setPayer(null);
    }
  };

  useEffect(() => {
    if (!ready) return;
    if (!session || (session.role !== 'organization' && session.role !== 'admin')) {
      router.replace(`/auth/login?next=${encodeURIComponent(pathname || '/organization')}`);
      return;
    }
    if (session.mustChangePassword) {
      router.replace('/auth/change-password?forced=1');
      return;
    }

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) syncOrgState();
    });

    const unsub = subscribeStore(syncOrgState);
    return () => {
      cancelled = true;
      unsub();
    };
  }, [ready, session, router, pathname]);

  const handleToggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('wastrica.organization.sidebar.collapsed', String(next));
      } catch {}
      return next;
    });
  };

  if (!ready || !session || (session.role !== 'organization' && session.role !== 'admin')) {
    return (
      <div className="flex min-h-screen bg-[#F5F7F6] p-6 dark:bg-[#0B1411]">
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  const isPending = org?.verification === 'pending';
  const isRejected = org?.verification === 'rejected';
  const hasPaymentHold = payer?.status === 'overdue' || payer?.holdActive;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F9F8] text-[#102A22] dark:bg-[#081510] dark:text-[#E8F1ED]">
      <OrganizationSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <SystemStatusBanner />
        <OrganizationTopbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          sidebarCollapsed={collapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        {/* Verification Alert Banners */}
        {isPending && (
          <div className="shrink-0 border-b border-[#D97706]/20 bg-[#FDF0E1] px-6 py-3 text-[13px] text-[#B45309] dark:border-[#D97706]/30 dark:bg-[#D97706]/15 dark:text-[#FBBF24]">
            <div className="mx-auto flex max-w-7xl items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                <strong>Account Verification Pending:</strong> Your business registration is under review by Wastrica municipal administration. Marketplace selling and smart bin requests are temporarily locked until verified.
              </span>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="shrink-0 border-b border-[#DC2626]/20 bg-[#FDECEC] px-6 py-3 text-[13px] text-[#DC2626] dark:border-[#DC2626]/30 dark:bg-[#DC2626]/15 dark:text-[#F87171]">
            <div className="mx-auto flex max-w-7xl items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                <strong>Seller Verification Declined:</strong> {org?.rejectionReason || 'Documentation could not be verified'}. Please review your TIN/RDB license in Settings or contact support.
              </span>
            </div>
          </div>
        )}

        {/* Collection-Fee Hold Banner */}
        {hasPaymentHold && (
          <div className="shrink-0 border-b border-[#DC2626]/30 bg-[#FFF8F8] px-6 py-3 text-[13px] text-[#DC2626] dark:border-[#DC2626]/40 dark:bg-[#DC2626]/20 dark:text-[#FCA5A5]">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  <strong>Municipal Waste Collection On Hold:</strong> An overdue balance of{' '}
                  <span className="font-mono font-bold">{payer?.balanceRwf?.toLocaleString() ?? '45,000'} RWF</span> is outstanding on your municipal waste management account. Settle now to restore regular scheduled pickups.
                </span>
              </div>
            </div>
          </div>
        )}

        <main id="org-main-content" className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <PageTransition className="mx-auto w-full max-w-[1440px]">
            {children}
          </PageTransition>
        </main>
      </div>
    </div>
  );
}


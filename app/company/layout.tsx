'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { CompanySidebar } from '@/components/layout/CompanySidebar';
import { CompanyTopbar } from '@/components/layout/CompanyTopbar';
import { PageTransition } from '@/components/layout/PageTransition';
import { SystemStatusBanner } from '@/components/layout/SystemStatusBanner';
import { CompanyProfileDialog } from '@/features/company/ProfileDialog';
import { useAuth } from '@/providers/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import { subscribeStore } from '@/lib/mock/store';
import {
  advanceCompanySimulationTick,
  getCompanyPortalStatusSync,
} from '@/lib/api/company/dashboard';
import { DEFAULT_COMPANY_ID, DEFAULT_COMPANY_NAME } from '@/lib/constants/company';
import type { CompanyPortalStatus } from '@/types/company';

interface CompanyPortalContextValue {
  lastUpdatedAt: number;
  refreshTick: number;
  portalStatus: CompanyPortalStatus;
  triggerRefresh: () => void;
}

const CompanyPortalContext = createContext<CompanyPortalContextValue>({
  lastUpdatedAt: 0,
  refreshTick: 0,
  portalStatus: {
    companyId: DEFAULT_COMPANY_ID,
    companyName: DEFAULT_COMPANY_NAME,
    verification: 'verified',
    status: 'active',
    readOnly: false,
    canSchedule: true,
  },
  triggerRefresh: () => {},
});

export function useCompanyPortal() {
  return useContext(CompanyPortalContext);
}

export default function CompanyLayout({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number>(() => Date.now());
  const [refreshTick, setRefreshTick] = useState(0);
  const [portalStatus, setPortalStatus] = useState<CompanyPortalStatus>(() =>
    getCompanyPortalStatusSync(DEFAULT_COMPANY_ID)
  );

  const triggerRefresh = useCallback(() => {
    setLastUpdatedAt(Date.now());
    setRefreshTick((t) => t + 1);
    setPortalStatus(getCompanyPortalStatusSync(session?.companyId ?? DEFAULT_COMPANY_ID));
  }, [session?.companyId]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem('wastrica.company.sidebar.collapsed');
        if (saved === 'true') setCollapsed(true);
      } catch {
        // Ignore
      }
      setPortalStatus(getCompanyPortalStatusSync(session?.companyId ?? DEFAULT_COMPANY_ID));
    });
    return () => {
      cancelled = true;
    };
  }, [session?.companyId]);

  useEffect(() => {
    if (!ready) return;
    if (!session || session.role !== 'company') {
      router.replace(`/auth/login?next=${encodeURIComponent(pathname || '/company')}`);
      return;
    }
    if (session.mustChangePassword) {
      router.replace('/auth/change-password?forced=1');
    }
  }, [ready, session, router, pathname]);

  // Subscribe to shared Admin <-> Company store updates (e.g. verification or deactivation)
  useEffect(() => {
    const unsub = subscribeStore(() => {
      setPortalStatus(getCompanyPortalStatusSync(session?.companyId ?? DEFAULT_COMPANY_ID));
      setLastUpdatedAt(Date.now());
    });
    return unsub;
  }, [session?.companyId]);

  // Live 5s operational simulation ticker, paused when tab is hidden
  useEffect(() => {
    if (!ready || !session || session.role !== 'company') return;
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      advanceCompanySimulationTick();
      setLastUpdatedAt(Date.now());
      setRefreshTick((t) => t + 1);
    }, 5000);
    return () => clearInterval(id);
  }, [ready, session]);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('wastrica.company.sidebar.collapsed', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  if (!ready || !session || session.role !== 'company' || session.mustChangePassword) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7F6] p-6 dark:bg-[#081510]">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E5ECE8] bg-white p-6 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  return (
    <CompanyPortalContext.Provider
      value={{ lastUpdatedAt, refreshTick, portalStatus, triggerRefresh }}
    >
      <div className="flex h-screen w-full overflow-hidden bg-[#F7F9F8] text-[#102A22] dark:bg-[#081510] dark:text-[#E8F1ED]">
        <a
          href="#company-main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#01402E] focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>

        <CompanySidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          onOpenProfile={() => setProfileOpen(true)}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <SystemStatusBanner />
          <CompanyTopbar
            onOpenMobileMenu={() => setMobileOpen(true)}
            sidebarCollapsed={collapsed}
            onToggleSidebar={handleToggleCollapse}
            onOpenProfile={() => setProfileOpen(true)}
          />

          {portalStatus.bannerMessage && (
            <div
              role="alert"
              className={
                portalStatus.readOnly
                  ? 'flex items-center gap-2.5 border-b border-[#FECACA] bg-[#FEF2F2] px-5 py-2.5 text-[12.5px] font-medium text-[#991B1B] dark:border-[#5C1D23] dark:bg-[#2B0E12] dark:text-[#FCA5A5]'
                  : 'flex items-center gap-2.5 border-b border-[#FDE68A] bg-[#FFFBEB] px-5 py-2.5 text-[12.5px] font-medium text-[#92400E] dark:border-[#5C4410] dark:bg-[#2A1E08] dark:text-[#FCD34D]'
              }
            >
              {portalStatus.readOnly ? (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              <span>{portalStatus.bannerMessage}</span>
            </div>
          )}

          <main
            id="company-main-content"
            className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-7"
          >
            <PageTransition className="mx-auto max-w-[1440px] space-y-5">
              {children}
            </PageTransition>
          </main>
        </div>

        <CompanyProfileDialog
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          userName={session.name}
          userEmail={session.email}
          portalStatus={portalStatus}
        />
      </div>
    </CompanyPortalContext.Provider>
  );
}


'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DistrictSidebar } from '@/components/layout/DistrictSidebar';
import { DistrictTopbar } from '@/components/layout/DistrictTopbar';
import { PageTransition } from '@/components/layout/PageTransition';
import { SystemStatusBanner } from '@/components/layout/SystemStatusBanner';
import { useAuth } from '@/providers/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';

export default function DistrictLayout({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem('wastrica.district.sidebar.collapsed');
        if (saved === 'true') setCollapsed(true);
      } catch {
        // Ignore
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!session || session.role !== 'district') {
      router.replace(`/auth/login?next=${encodeURIComponent(pathname || '/district')}`);
      return;
    }
    if (session.mustChangePassword) {
      router.replace('/auth/change-password?forced=1');
    }
  }, [ready, session, router, pathname]);

  const handleToggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('wastrica.district.sidebar.collapsed', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  if (!ready || !session || session.role !== 'district') {
    return (
      <div className="flex min-h-screen bg-[#F5F7F6] p-6">
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <Skeleton className="h-14 w-full" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F9F8] text-[#102A22] dark:bg-[#081510] dark:text-[#E8F1ED]">
      <a
        href="#district-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#01402E] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <DistrictSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <SystemStatusBanner />
        <DistrictTopbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          sidebarCollapsed={collapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        <main
          id="district-main-content"
          className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-7"
        >
          <PageTransition className="mx-auto w-full max-w-[1440px] space-y-5">
            {children}
          </PageTransition>
        </main>
      </div>
    </div>
  );
}


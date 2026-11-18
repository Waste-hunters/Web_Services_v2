'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminTopbar } from '@/components/layout/AdminTopbar';
import { PageTransition } from '@/components/layout/PageTransition';
import { SystemStatusBanner } from '@/components/layout/SystemStatusBanner';
import { useAuth } from '@/providers/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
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
        const saved = window.localStorage.getItem('wastrica.admin.sidebar.collapsed');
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
    if (!session || session.role !== 'admin') {
      router.replace(`/auth/login?next=${encodeURIComponent(pathname || '/admin')}`);
      return;
    }
    if (session.mustChangePassword) {
      router.replace('/auth/change-password?forced=1');
    }
  }, [ready, session, router, pathname]);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('wastrica.admin.sidebar.collapsed', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  if (!ready || !session || session.role !== 'admin' || session.mustChangePassword) {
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
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F9F8] text-[#102A22] dark:bg-[#081510] dark:text-[#E8F1ED]">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#01402E] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <AdminSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <SystemStatusBanner />
        <AdminTopbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          sidebarCollapsed={collapsed}
          onToggleSidebar={handleToggleCollapse}
        />
        <main
          id="admin-main-content"
          className="flex-1 overflow-y-auto px-4 py-6 sm:px-6"
        >
          <PageTransition className="mx-auto w-full max-w-[1440px]">
            {children}
          </PageTransition>
        </main>
      </div>
    </div>
  );
}


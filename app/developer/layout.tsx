'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DeveloperSidebar } from '@/components/layout/DeveloperSidebar';
import { DeveloperTopbar } from '@/components/layout/DeveloperTopbar';
import { PageTransition } from '@/components/layout/PageTransition';
import { SystemStatusBanner } from '@/components/layout/SystemStatusBanner';
import { useAuth } from '@/providers/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';

export default function DeveloperLayout({ children }: { children: React.ReactNode }) {
  const { session, ready, setSession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem('wastrica.developer.sidebar.collapsed');
        if (saved === 'true') setCollapsed(true);
      } catch {}
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      // In local development / demo mode, auto-hydrate developer session if visiting /developer directly
      if (typeof window !== 'undefined' && !window.localStorage.getItem('wastrica.session')) {
        setSession({
          userId: 'usr-dev-001',
          name: 'Didier Habimana',
          email: 'developer@wastrica.rw',
          role: 'developer',
          mustChangePassword: false,
          rememberMe: true,
          signedInAt: new Date().toISOString(),
        });
        return;
      }
      router.replace(`/auth/login?next=${encodeURIComponent(pathname || '/developer')}`);
      return;
    }
    if (session.role !== 'developer' && session.role !== 'admin') {
      router.replace(`/auth/login?next=${encodeURIComponent(pathname || '/developer')}`);
      return;
    }
    if (session.mustChangePassword) {
      router.replace('/auth/change-password?forced=1');
    }
  }, [ready, session, router, pathname, setSession]);

  const handleToggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('wastrica.developer.sidebar.collapsed', String(next));
      } catch {}
      return next;
    });
  };

  if (!ready || (!session && typeof window !== 'undefined' && window.localStorage.getItem('wastrica.session'))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7F6] p-6 dark:bg-[#081510]">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E5ECE8] bg-white p-6 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-64" />
          <div className="space-y-2 pt-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F9F8] text-[#102A22] dark:bg-[#081510] dark:text-[#E8F1ED]">
      <a
        href="#developer-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#01402E] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      {/* Sidebar */}
      <DeveloperSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <DeveloperTopbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          sidebarCollapsed={collapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        {/* System Status Banner for degraded services/incidents */}
        <SystemStatusBanner />

        {/* Page Content Container */}
        <main
          id="developer-main-content"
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


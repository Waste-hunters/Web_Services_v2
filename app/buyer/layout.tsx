'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Clock, ShieldAlert, Building2, ShieldCheck, Mail, Phone, MapPin, Tag } from 'lucide-react';
import { BuyerSidebar } from '@/components/layout/BuyerSidebar';
import { BuyerTopbar } from '@/components/layout/BuyerTopbar';
import { PageTransition } from '@/components/layout/PageTransition';
import { SystemStatusBanner } from '@/components/layout/SystemStatusBanner';
import { useAuth } from '@/providers/AuthProvider';
import { getStore, subscribeStore } from '@/lib/mock/store';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { Buyer } from '@/types/buyer';

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [buyer, setBuyer] = useState<Buyer | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem('wastrica.buyer.sidebar.collapsed');
        if (saved === 'true') setCollapsed(true);
      } catch {}
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const syncBuyerState = () => {
    const db = getStore();
    const currentBuyer =
      db.buyers?.find((b) => b.id === session?.buyerId) ??
      db.buyers?.find((b) => b.contactEmail === session?.email) ??
      db.buyers?.[0] ??
      null;

    setBuyer(currentBuyer);
  };

  useEffect(() => {
    if (!ready) return;
    if (!session || (session.role !== 'buyer' && session.role !== 'admin')) {
      router.replace(`/auth/login?next=${encodeURIComponent(pathname || '/buyer')}`);
      return;
    }
    if (session.mustChangePassword) {
      router.replace('/auth/change-password?forced=1');
      return;
    }

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) syncBuyerState();
    });

    const unsub = subscribeStore(syncBuyerState);
    return () => {
      cancelled = true;
      unsub();
    };
  }, [ready, session, router, pathname]);

  const handleToggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('wastrica.buyer.sidebar.collapsed', String(next));
      } catch {}
      return next;
    });
  };

  if (!ready || !session || (session.role !== 'buyer' && session.role !== 'admin')) {
    return (
      <div className="flex min-h-screen bg-[#F5F7F6] p-6 dark:bg-[#0B1411]">
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  const isPending = buyer?.verification === 'pending';
  const isRejected = buyer?.verification === 'rejected';

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F9F8] text-[#102A22] dark:bg-[#081510] dark:text-[#E8F1ED]">
      <BuyerSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenCompanyProfile={() => setProfileOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <SystemStatusBanner />
        <BuyerTopbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          sidebarCollapsed={collapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        {/* Verification Alert Banner */}
        {isPending && (
          <div className="shrink-0 border-b border-[#D97706]/20 bg-[#FDF0E1] px-6 py-3 text-[13px] text-[#B45309] dark:border-[#D97706]/30 dark:bg-[#D97706]/15 dark:text-[#FBBF24]">
            <div className="mx-auto flex max-w-7xl items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                <strong>Buyer Account Verification Pending:</strong> Your business registration is under review by Wastrica municipal compliance officers. You can browse sellers and prices, but sending purchase inquiries and counter-offers is locked until approved.
              </span>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="shrink-0 border-b border-[#DC2626]/20 bg-[#FDECEC] px-6 py-3 text-[13px] text-[#DC2626] dark:border-[#DC2626]/30 dark:bg-[#DC2626]/15 dark:text-[#F87171]">
            <div className="mx-auto flex max-w-7xl items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                <strong>Buyer Verification Rejected:</strong> {buyer?.rejectionReason || 'Documentation could not be verified'}. Please review your business registration or contact support.
              </span>
            </div>
          </div>
        )}

        <main id="buyer-main-content" className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 sm:px-6">
          <PageTransition className="mx-auto w-full max-w-[1440px] overflow-x-hidden">
            {children}
          </PageTransition>
        </main>
      </div>

      {/* Buyer Company Profile Modal */}
      {buyer && (
        <Dialog
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          title={buyer.name}
          subtitle={`RDB License: ${buyer.rdbLicenseNo} · TIN: ${buyer.tin}`}
          maxWidth="max-w-lg"
          footer={
            <Button variant="outline" size="sm" onClick={() => setProfileOpen(false)}>
              Close
            </Button>
          }
        >
          <div className="space-y-4 text-[13px]">
            <div className="flex items-center justify-between rounded-xl bg-[#FAFBF9] p-3 border border-[#EFF3F1] dark:border-[#173127] dark:bg-[#0B1411]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0E7A4F] dark:text-[#10B981]" />
                <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">Verification Status</span>
              </div>
              <Badge tone={buyer.verification === 'verified' ? 'green' : 'amber'} className="capitalize">
                {buyer.verification}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#E6ECE9] p-3 dark:border-[#1E3A2F]">
                <p className="text-[11px] text-[#7D9188]">Business Type</p>
                <p className="font-semibold capitalize text-[#102A22] dark:text-[#E8F1ED]">{buyer.type}</p>
              </div>
              <div className="rounded-lg border border-[#E6ECE9] p-3 dark:border-[#1E3A2F]">
                <p className="text-[11px] text-[#7D9188]">Capacity Band</p>
                <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                  {buyer.capacityBand === 'gt100' ? '> 100 Tonnes/mo' : '20 – 100 Tonnes/mo'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E6ECE9] p-3.5 space-y-2 dark:border-[#1E3A2F]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7D9188]">Target Streams Handled</p>
              <div className="flex flex-wrap gap-1.5">
                {buyer.materials.map((m) => (
                  <span
                    key={m}
                    className="rounded bg-[#E6F4EC] px-2 py-0.5 text-[11px] font-medium text-[#0E7A4F] capitalize dark:bg-[#10B981]/20 dark:text-[#6EE7B7]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E6ECE9] p-3.5 space-y-2 text-[12.5px] dark:border-[#1E3A2F]">
              <div className="flex items-center gap-2 text-[#5F6F68] dark:text-[#9CB2A8]">
                <MapPin className="h-4 w-4 text-[#7D9188] shrink-0" />
                <span>{buyer.address}, {buyer.sector}</span>
              </div>
              <div className="flex items-center gap-2 text-[#5F6F68] dark:text-[#9CB2A8]">
                <Mail className="h-4 w-4 text-[#7D9188] shrink-0" />
                <span>{buyer.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2 text-[#5F6F68] dark:text-[#9CB2A8]">
                <Phone className="h-4 w-4 text-[#7D9188] shrink-0" />
                <span>{buyer.contactPhone}</span>
              </div>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}


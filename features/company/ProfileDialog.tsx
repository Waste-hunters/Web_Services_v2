'use client';

import React from 'react';
import { Building2, CheckCircle2, Clock, Mail, MapPin, Phone, ShieldAlert, User } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DISTRICT_MAP } from '@/lib/constants/admin';
import { COMPANY_SERVICE_DISTRICT_IDS } from '@/lib/constants/company';
import type { CompanyPortalStatus } from '@/types/company';

export function CompanyProfileDialog({
  open,
  onClose,
  userName,
  userEmail,
  portalStatus,
}: {
  open: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  portalStatus: CompanyPortalStatus;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Company Profile"
      subtitle="Account details synced with Wastrica Platform Admin."
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 rounded-xl border border-[#E5ECE8] bg-[#F7FAF8] p-4 dark:border-[#1E3A2F] dark:bg-[#081510]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#01402E] text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                {portalStatus.companyName}
              </h3>
              <p className="text-[12.5px] text-[#7D9188]">Waste Collection Operator</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {portalStatus.status === 'deactivated' ? (
              <Badge tone="red">
                <ShieldAlert className="mr-1 h-3 w-3" /> Deactivated
              </Badge>
            ) : portalStatus.verification === 'verified' ? (
              <Badge tone="green">
                <CheckCircle2 className="mr-1 h-3 w-3" /> Verified
              </Badge>
            ) : (
              <Badge tone="amber">
                <Clock className="mr-1 h-3 w-3" /> Pending approval
              </Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5ECE8] p-3 dark:border-[#1E3A2F]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#7D9188]">
              Operations Manager
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              <User className="h-3.5 w-3.5 text-[#7D9188]" />
              {userName}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5ECE8] p-3 dark:border-[#1E3A2F]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#7D9188]">
              Email
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
              <Mail className="h-3.5 w-3.5 text-[#7D9188]" />
              {userEmail}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5ECE8] p-3 dark:border-[#1E3A2F]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#7D9188]">
              Dispatch Hotline
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
              <Phone className="h-3.5 w-3.5 text-[#7D9188]" />
              +250 788 412 900
            </p>
          </div>
          <div className="rounded-lg border border-[#E5ECE8] p-3 dark:border-[#1E3A2F]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#7D9188]">
              Service Regions
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7D9188]" />
              {COMPANY_SERVICE_DISTRICT_IDS.map((id) => DISTRICT_MAP[id]?.name ?? id).join(', ')}
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

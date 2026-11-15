'use client';

import React, { useState } from 'react';
import {
  Ban,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  KeyRound,
  Mail,
  MapPin,
  Package,
  Phone,
  Scale,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import type { User } from '@/types/admin';
import { DISTRICT_MAP, ROLE_BADGE_CLASSES } from '@/lib/constants/admin';
import { formatDate, formatRelativeTime } from '@/lib/format';
import { getMockUserActivities } from '@/lib/api/users';
import { getStore, mutateStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import { Drawer } from '@/components/ui/Drawer';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Switch } from '@/components/ui/Switch';

export function UserDetailsDrawer({
  user,
  onClose,
  onEdit,
  onResetPassword,
  onToggleSuspend,
}: {
  user: User | null;
  onClose: () => void;
  onEdit: (u: User) => void;
  onResetPassword: (u: User) => void;
  onToggleSuspend: (u: User) => void;
}) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  if (!user) return null;

  const district = user.districtId ? DISTRICT_MAP[user.districtId] : undefined;
  const activities = getMockUserActivities(user);

  const statusTone =
    user.status === 'active' ? 'green' : user.status === 'suspended' ? 'red' : 'neutral';

  const db = getStore();
  const org =
    user.role === 'organization'
      ? db.organizations.find((o) => o.id === user.organizationId || o.contactEmail === user.email)
      : null;

  const buyer =
    user.role === 'buyer'
      ? db.buyers.find((b) => b.id === user.buyerId || b.contactEmail === user.email)
      : null;

  const handleVerify = () => {
    if (!org) return;
    emitPortalEvent('org.verified', 'admin', { orgId: org.id });
  };

  const handleReject = () => {
    if (org && rejectReason.trim()) {
      emitPortalEvent('org.rejected', 'admin', { orgId: org.id, reason: rejectReason.trim() });
    } else if (buyer && rejectReason.trim()) {
      emitPortalEvent('buyer.rejected', 'admin', { buyerId: buyer.id, reason: rejectReason.trim() });
    }
    setRejectOpen(false);
    setRejectReason('');
  };

  const handleVerifyBuyer = () => {
    if (!buyer) return;
    emitPortalEvent('buyer.verified', 'admin', { buyerId: buyer.id });
  };

  const handleToggleEwaste = (checked: boolean) => {
    if (!buyer) return;
    mutateStore((store) => {
      const b = store.buyers.find((x) => x.id === buyer.id);
      if (b) {
        b.ewasteLicensed = checked;
        if (checked && !b.ewasteLicenceNo) {
          b.ewasteLicenceNo = 'REMA-EWASTE-2026-VERIFIED';
        }
      }
    });
  };

  return (
    <>
      <Drawer
        open={Boolean(user)}
        onClose={onClose}
        title={user.name}
        subtitle={`${user.role.toUpperCase()} account · Joined ${formatDate(user.createdAt)}`}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => onEdit(user)} leftIcon={<Edit3 className="h-3.5 w-3.5" />}>
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onResetPassword(user)}
              leftIcon={<KeyRound className="h-3.5 w-3.5" />}
            >
              Reset password
            </Button>
            <Button
              variant={user.status === 'suspended' ? 'primary' : 'danger'}
              size="sm"
              onClick={() => onToggleSuspend(user)}
              leftIcon={
                user.status === 'suspended' ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Ban className="h-3.5 w-3.5" />
                )
              }
            >
              {user.status === 'suspended' ? 'Reactivate' : 'Suspend'}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Identity header */}
          <div className="flex items-center gap-3.5 rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-4 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
            <Avatar name={user.name} size="lg" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium capitalize ${
                    ROLE_BADGE_CLASSES[user.role]
                  }`}
                >
                  {user.role}
                </span>
                <Badge tone={statusTone} className="capitalize">
                  {user.status}
                </Badge>
                {user.mustChangePassword && <Badge tone="amber">Pending password change</Badge>}
              </div>
              <p className="text-[12px] text-[#7D9188]">ID: {user.id}</p>
            </div>
          </div>

          {/* Seller Verification Section (Organization Users only) */}
          {org && (
            <div className="space-y-2.5 rounded-xl border border-[#E6ECE9] bg-white p-4.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#0E7A4F] dark:text-[#10B981]" />
                  <h3 className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    Seller Verification
                  </h3>
                </div>
                <Badge
                  tone={
                    org.verification === 'verified'
                      ? 'green'
                      : org.verification === 'pending'
                        ? 'amber'
                        : 'red'
                  }
                  className="capitalize font-semibold"
                >
                  {org.verification}
                </Badge>
              </div>

              {org.rejectionReason && (
                <p className="rounded-lg bg-red-50 p-2.5 text-[12px] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                  Rejection reason: {org.rejectionReason}
                </p>
              )}

              {org.verification !== 'verified' && (
                <div className="flex items-center gap-2 pt-2 border-t border-[#EFF3F1] dark:border-[#152D24]">
                  <Button size="sm" onClick={handleVerify} leftIcon={<Check className="h-3.5 w-3.5" />}>
                    Verify seller
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setRejectOpen(true)}
                    leftIcon={<XCircle className="h-3.5 w-3.5" />}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Buyer Verification Section (Material Buyer Users only) */}
          {buyer && (
            <div className="space-y-3 rounded-xl border border-[#E6ECE9] bg-white p-4.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#0E7A4F] dark:text-[#10B981]" />
                  <h3 className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                    Buyer Verification
                  </h3>
                </div>
                <Badge
                  tone={
                    buyer.verification === 'verified'
                      ? 'green'
                      : buyer.verification === 'pending'
                        ? 'amber'
                        : 'red'
                  }
                  className="capitalize font-semibold"
                >
                  {buyer.verification}
                </Badge>
              </div>

              {buyer.rejectionReason && (
                <p className="rounded-lg bg-red-50 p-2.5 text-[12px] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                  Rejection reason: {buyer.rejectionReason}
                </p>
              )}

              {buyer.verification !== 'verified' && (
                <div className="flex items-center gap-2 pt-2 border-t border-[#EFF3F1] dark:border-[#152D24]">
                  <Button size="sm" onClick={handleVerifyBuyer} leftIcon={<Check className="h-3.5 w-3.5" />}>
                    Verify Buyer
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setRejectOpen(true)}
                    leftIcon={<XCircle className="h-3.5 w-3.5" />}
                  >
                    Reject
                  </Button>
                </div>
              )}

              {/* Licensed E-waste Recycler Switch */}
              <div className="pt-2 border-t border-[#EFF3F1] dark:border-[#152D24]">
                <Switch
                  checked={buyer.ewasteLicensed}
                  onCheckedChange={handleToggleEwaste}
                  label="Licensed E-waste Recycler (REMA)"
                  description="Allows buyer to view and send inquiries on regulated hazardous electronic waste."
                  size="sm"
                />
                {buyer.ewasteLicenceNo && (
                  <p className="mt-1 font-mono text-[11px] text-[#0E7A4F] dark:text-[#6EE7B7]">
                    Permit: {buyer.ewasteLicenceNo}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Buyer Summary (Read-Only Aggregates) */}
          {buyer && (
            <div className="space-y-3 rounded-xl border border-[#E6ECE9] bg-[#FAFBF9] p-4.5 dark:border-[#1E3A2F] dark:bg-[#081510]">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[#0E7A4F] dark:text-[#10B981]" />
                <h3 className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Buyer Business Summary
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[12.5px]">
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Company Name</p>
                  <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED] truncate">{buyer.name}</p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Buyer Type</p>
                  <p className="font-semibold capitalize text-[#102A22] dark:text-[#E8F1ED]">{buyer.type}</p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">RDB Registration</p>
                  <p className="font-mono text-[11.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">{buyer.rdbLicenseNo}</p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Capacity Band</p>
                  <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {buyer.capacityBand === 'gt100' ? '> 100 t/mo' : buyer.capacityBand === '20_100' ? '20 - 100 t/mo' : '< 20 t/mo'}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Active Inquiries</p>
                  <p className="font-semibold tabular-nums text-[#0E7A4F] dark:text-[#10B981]">
                    {db.orgInquiries?.filter((i) => i.buyerId === buyer.id && i.status === 'pending').length ?? 0} Pending
                  </p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Completed Purchases</p>
                  <p className="font-semibold tabular-nums text-[#102A22] dark:text-[#E8F1ED]">
                    {db.orgSales?.filter((s) => s.buyerId === buyer.id && s.status === 'completed').length ?? 0} Orders
                  </p>
                </div>
              </div>
            </div>
          )}
          {org && (
            <div className="space-y-3 rounded-xl border border-[#E6ECE9] bg-[#FAFBF9] p-4.5 dark:border-[#1E3A2F] dark:bg-[#081510]">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#0E7A4F] dark:text-[#10B981]" />
                <h3 className="text-[13px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                  Organization Summary
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[12.5px]">
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Entity Type</p>
                  <p className="font-semibold capitalize text-[#102A22] dark:text-[#E8F1ED]">{org.type}</p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Location</p>
                  <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{org.sector}, Gasabo</p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Waste This Month</p>
                  <p className="font-semibold tabular-nums text-[#102A22] dark:text-[#E8F1ED]">12,480.0 kg</p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Recyclable Share</p>
                  <p className="font-semibold tabular-nums text-[#0E7A4F] dark:text-[#10B981]">54.0%</p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Compliance Score</p>
                  <p className="font-semibold tabular-nums text-[#102A22] dark:text-[#E8F1ED]">87 / 100</p>
                </div>
                <div className="rounded-lg border border-[#E6ECE9] bg-white p-2.5 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
                  <p className="text-[11px] text-[#7D9188]">Marketplace Revenue</p>
                  <p className="font-semibold tabular-nums text-[#102A22] dark:text-[#E8F1ED]">RWF 1,245,000</p>
                </div>
              </div>
            </div>
          )}

          {/* Contact & location */}
          <div className="space-y-2.5">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
              Account Details
            </h3>
            <dl className="divide-y divide-[#EFF4F1] rounded-xl border border-[#E5ECE8] dark:divide-[#152D24] dark:border-[#1E3A2F]">
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
                <dt className="flex items-center gap-2 text-[#5A6F66] dark:text-[#9CB2A8]">
                  <Mail className="h-4 w-4 text-[#7D9188]" /> Email
                </dt>
                <dd className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{user.email}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
                <dt className="flex items-center gap-2 text-[#5A6F66] dark:text-[#9CB2A8]">
                  <Phone className="h-4 w-4 text-[#7D9188]" /> Phone
                </dt>
                <dd className="tabular-nums font-medium text-[#102A22] dark:text-[#E8F1ED]">
                  {user.phone}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
                <dt className="flex items-center gap-2 text-[#5A6F66] dark:text-[#9CB2A8]">
                  <MapPin className="h-4 w-4 text-[#7D9188]" /> Location
                </dt>
                <dd className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                  {district ? `${district.name}${user.sector ? ` · ${user.sector}` : ''}` : 'National / Unassigned'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
                <dt className="flex items-center gap-2 text-[#5A6F66] dark:text-[#9CB2A8]">
                  <Clock className="h-4 w-4 text-[#7D9188]" /> Last active
                </dt>
                <dd className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                  {user.lastLoginAt ? formatRelativeTime(user.lastLoginAt) : 'Never signed in'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Recent activity timeline */}
          <div className="space-y-3">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
              Recent Activity
            </h3>
            <ol className="space-y-3 border-l-2 border-[#E5ECE8] pl-4 dark:border-[#1E3A2F]">
              {activities.map((act) => (
                <li key={act.id} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0E7A4F] dark:border-[#0D211A] dark:bg-[#10B981]" />
                  <p className="text-[13px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                    {act.action}
                  </p>
                  <p className="text-[12px] text-[#5A6F66] dark:text-[#9CB2A8]">{act.detail}</p>
                  <p className="mt-0.5 text-[11px] text-[#7D9188]">
                    {formatRelativeTime(act.timestamp)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Drawer>

      {/* Reject Reason Dialog */}
      <Dialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject Seller Verification"
        subtitle="Provide the reason for rejection to notify the organization manager."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              Rejection Reason *
            </label>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Expired RDB business certificate or invalid TIN documentation."
              className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] p-3 text-sm text-[#102A22] focus:border-[#DC2626] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={!rejectReason.trim()}
              onClick={handleReject}
            >
              Confirm rejection
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
                <Mail className="h-4 w-4 text-[#7D9188]" /> Email
              </dt>
              <dd className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
              <dt className="flex items-center gap-2 text-[#5A6F66] dark:text-[#9CB2A8]">
                <Phone className="h-4 w-4 text-[#7D9188]" /> Phone
              </dt>
              <dd className="tabular-nums font-medium text-[#102A22] dark:text-[#E8F1ED]">
                {user.phone}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
              <dt className="flex items-center gap-2 text-[#5A6F66] dark:text-[#9CB2A8]">
                <MapPin className="h-4 w-4 text-[#7D9188]" /> Location
              </dt>
              <dd className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                {district ? `${district.name}${user.sector ? ` · ${user.sector}` : ''}` : 'National / Unassigned'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
              <dt className="flex items-center gap-2 text-[#5A6F66] dark:text-[#9CB2A8]">
                <Clock className="h-4 w-4 text-[#7D9188]" /> Last active
              </dt>
              <dd className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                {user.lastLoginAt ? formatRelativeTime(user.lastLoginAt) : 'Never signed in'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Recent activity timeline */}
        <div className="space-y-3">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#7D9188]">
            Recent Activity
          </h3>
          <ol className="space-y-3 border-l-2 border-[#E5ECE8] pl-4 dark:border-[#1E3A2F]">
            {activities.map((act) => (
              <li key={act.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0E7A4F] dark:border-[#0D211A] dark:bg-[#10B981]" />
                <p className="text-[13px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                  {act.action}
                </p>
                <p className="text-[12px] text-[#5A6F66] dark:text-[#9CB2A8]">{act.detail}</p>
                <p className="mt-0.5 text-[11px] text-[#7D9188]">
                  {formatRelativeTime(act.timestamp)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Drawer>
  );
}


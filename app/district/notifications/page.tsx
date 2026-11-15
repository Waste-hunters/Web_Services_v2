'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  Clock,
  Filter,
  MailCheck,
  Search,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/layout/AdminPageHeader';
import { AdminStatCard } from '@/components/ui/AdminStatCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMockQuery } from '@/providers/QueryProvider';
import { subscribeStore } from '@/lib/mock/store';
import {
  listDistrictNotifications,
  markAllDistrictNotificationsRead,
  markDistrictNotificationRead,
} from '@/lib/api/district/notifications';
import { NOTIFICATION_CATEGORY_LABELS } from '@/lib/constants/district';
import { formatRelativeTime } from '@/lib/format';
import type { DistrictNotification, DistrictNotificationCategory } from '@/types/district';

export default function DistrictNotificationsPage() {
  const [filter, setFilter] = useState<DistrictNotificationCategory | 'all' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: notifications, isLoading: loading, refetch } = useMockQuery(
    ['district', 'notifications', filter],
    () => listDistrictNotifications(filter)
  );

  const { data: allNotifications, refetch: refetchAll } = useMockQuery(
    ['district', 'notifications-all'],
    () => listDistrictNotifications('all')
  );

  useEffect(() => {
    const unsub = subscribeStore(() => {
      refetch();
      refetchAll();
    });
    return () => unsub();
  }, [refetch, refetchAll]);

  const counts = useMemo(() => {
    const all = allNotifications ?? [];
    return {
      total: all.length,
      unread: all.filter((n) => !n.read).length,
      overdue: all.filter((n) => n.category === 'overdue').length,
      collections: all.filter((n) => n.category === 'collection').length,
      reminders: all.filter((n) => n.category === 'reminder').length,
    };
  }, [allNotifications]);

  const filteredList = useMemo(() => {
    const list = notifications ?? [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (n) => n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q)
    );
  }, [notifications, searchQuery]);

  const handleMarkAll = async () => {
    await markAllDistrictNotificationsRead();
    refetch();
    refetchAll();
  };

  const handleMarkOne = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await markDistrictNotificationRead(id);
    refetch();
    refetchAll();
  };

  const getCategoryIcon = (category: DistrictNotificationCategory) => {
    switch (category) {
      case 'overdue':
        return <AlertTriangle className="h-4 w-4 text-[#DC2626]" />;
      case 'collection':
        return <Truck className="h-4 w-4 text-[#01402E] dark:text-[#6EE7B7]" />;
      case 'reminder':
        return <MailCheck className="h-4 w-4 text-[#D97706]" />;
      default:
        return <Bell className="h-4 w-4 text-[#5F6F68]" />;
    }
  };

  const getCategoryBadgeTone = (category: DistrictNotificationCategory) => {
    switch (category) {
      case 'overdue':
        return 'red';
      case 'collection':
        return 'green';
      case 'reminder':
        return 'amber';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Notifications & Activity"
        description="Audit log of payment enforcement notices, automated SMS reminders, and synced collection updates."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              disabled={counts.unread === 0}
              onClick={handleMarkAll}
              className="gap-1.5"
            >
              <CheckCheck className="h-4 w-4" />
              Mark all as read
            </Button>
          </div>
        }
      />

      {/* Metric Counters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total Notifications"
          value={counts.total}
          icon={Bell}
          sublabel="Logged district activity"
        />
        <AdminStatCard
          label="Unread Alerts"
          value={counts.unread}
          icon={Clock}
          sublabel="Pending officer review"
        />
        <AdminStatCard
          label="Overdue Arrears"
          value={counts.overdue}
          icon={ShieldAlert}
          sublabel="Accounts past grace period"
        />
        <AdminStatCard
          label="SMS Reminders Sent"
          value={counts.reminders}
          icon={MailCheck}
          sublabel="Automated billing alerts"
        />
      </div>

      {/* Tabs & Search Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={filter}
          onChange={(v) => setFilter(v as DistrictNotificationCategory | 'all' | 'unread')}
          items={[
            { value: 'all', label: 'All Notices', count: counts.total },
            { value: 'unread', label: 'Unread', count: counts.unread },
            { value: 'overdue', label: 'Overdue Arrears', count: counts.overdue },
            { value: 'collection', label: 'Collections', count: counts.collections },
            { value: 'reminder', label: 'SMS Reminders', count: counts.reminders },
          ]}
        />

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D9188]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notices..."
            className="h-8.5 w-full rounded-md border border-[#E6ECE9] bg-white pl-8 pr-3 text-[12.5px] text-[#102A22] placeholder:text-[#7D9188] focus:border-[#01402E] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]"
          />
        </div>
      </div>

      {/* Clean Enterprise Activity Feed */}
      {loading ? (
        <div className="rounded-xl border border-[#E6ECE9] bg-white p-4 space-y-3 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex items-start gap-4 py-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-full max-w-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredList.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="No notifications in this view"
          description={
            searchQuery
              ? `No notifications matched "${searchQuery}".`
              : 'Everything is up to date. New sector alerts and updates will appear here.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_2px_rgba(16,42,34,0.03)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
            {filteredList.map((n) => {
              const isUnread = !n.read;
              return (
                <div
                  key={n.id}
                  className={`group relative flex items-start justify-between gap-4 p-4 transition-colors hover:bg-[#F9FCFA] dark:hover:bg-[#122A21] ${
                    isUnread
                      ? 'bg-[#FAFDFB] dark:bg-[#0F241C]'
                      : 'bg-white dark:bg-[#0D211A]'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    {/* Unread indicator dot */}
                    <div className="pt-2 flex shrink-0 items-center justify-center w-2">
                      {isUnread ? (
                        <span
                          className="h-2 w-2 rounded-full bg-[#01402E] ring-4 ring-[#E6F0EC] dark:bg-[#10B981] dark:ring-[#10B981]/20"
                          title="Unread"
                        />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-transparent" />
                      )}
                    </div>

                    {/* Category icon */}
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E6ECE9] bg-[#F7F9F8] dark:border-[#1E3A2F] dark:bg-[#081510]">
                      {getCategoryIcon(n.category)}
                    </div>

                    {/* Text content */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={n.href}
                          className="text-[13.5px] font-semibold text-[#111827] hover:text-[#01402E] dark:text-[#E8F1ED] dark:hover:text-[#6EE7B7]"
                        >
                          {n.title}
                        </Link>
                        <Badge tone={getCategoryBadgeTone(n.category)}>
                          {NOTIFICATION_CATEGORY_LABELS[n.category]}
                        </Badge>
                      </div>

                      <p className="text-[12.5px] leading-relaxed text-[#5F6F68] dark:text-[#9CB2A8]">
                        {n.description}
                      </p>

                      <p className="text-[11px] font-medium text-[#7D9188]">
                        {formatRelativeTime(n.createdAt)} ·{' '}
                        <span className="text-[#9CB2A8]">
                          {new Date(n.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Actions on hover or always visible */}
                  <div className="flex shrink-0 items-center gap-2 pt-1">
                    {isUnread && (
                      <button
                        type="button"
                        onClick={(e) => handleMarkOne(n.id, e)}
                        title="Mark as read"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E6ECE9] bg-white text-[#5F6F68] transition-colors hover:border-[#01402E] hover:text-[#01402E] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#9CB2A8] dark:hover:text-[#6EE7B7]"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <Link
                      href={n.href}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 text-[12px] font-medium text-[#102A22] transition-colors hover:border-[#01402E] hover:bg-white hover:text-[#01402E] dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED] dark:hover:text-[#6EE7B7]"
                    >
                      <span>View</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

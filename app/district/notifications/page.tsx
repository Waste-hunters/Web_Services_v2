'use client';

import { useState, useEffect, type ElementType } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '@/lib/api';
import { Bell, CheckCheck, AlertTriangle, DollarSign, Trash2, FileText } from 'lucide-react';

interface SectorNotification {
  _id: string;
  title: string;
  message: string;
  type: string;
  priority: string;
  isRead: boolean;
  payerId?: string;
  createdAt: string;
}

const TYPE_ICON: Record<string, ElementType> = {
  payment_overdue: AlertTriangle,
  payment_received: DollarSign,
  collection_completed: Trash2,
  payer_registered: Bell,
  report_ready: FileText,
};

const PRIORITY_STYLE: Record<string, string> = {
  high: 'border-l-red-500',
  normal: 'border-l-emerald-500',
  low: 'border-l-gray-300',
};

export default function SectorNotificationsPage() {
  const [notifications, setNotifications] = useState<SectorNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const load = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getNotifications(
        token,
        filter === 'unread' ? { isRead: false } : undefined
      );
      setNotifications(result.notifications as SectorNotification[]);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkRead = async (id: string) => {
    const token = localStorage.getItem('wastrica_token');
    if (!token) return;
    await markNotificationAsRead(token, id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllRead = async () => {
    const token = localStorage.getItem('wastrica_token');
    if (!token) return;
    await markAllNotificationsAsRead(token);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Payment alerts, collection updates, and sector reports
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <CheckCheck className="w-4 h-4" />
                Mark all read
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <StatsCard
              title="Total Alerts"
              value={loading ? '...' : String(notifications.length)}
              change="all types"
              positive
            />
            <StatsCard
              title="Unread"
              value={loading ? '...' : String(unreadCount)}
              change="need review"
              positive={unreadCount === 0}
            />
            <StatsCard
              title="Payment Alerts"
              value={
                loading
                  ? '...'
                  : String(
                      notifications.filter(
                        (n) => n.type.includes('payment')
                      ).length
                    )
              }
              change="received & overdue"
              positive={false}
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5 flex gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                filter === 'all' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                filter === 'unread' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              Unread only
            </button>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="bg-white rounded-xl border p-12 text-center">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No notifications</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => {
                const Icon = TYPE_ICON[notification.type] || Bell;
                return (
                  <div
                    key={notification._id}
                    className={`bg-white rounded-xl border border-gray-100 shadow-sm p-5 border-l-4 ${
                      PRIORITY_STYLE[notification.priority] || 'border-l-gray-300'
                    } ${!notification.isRead ? 'ring-1 ring-emerald-100' : ''}`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          notification.isRead ? 'bg-gray-100' : 'bg-emerald-100'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 ${
                            notification.isRead ? 'text-gray-500' : 'text-emerald-600'
                          }`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                          {!notification.isRead && (
                            <span className="w-2 h-2 bg-emerald-500 rounded-full shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(notification.createdAt).toLocaleString()} ·{' '}
                          <span className="capitalize">{notification.type.replace(/_/g, ' ')}</span>
                        </p>
                      </div>
                      {!notification.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(notification._id)}
                          className="text-xs text-emerald-600 font-semibold hover:underline shrink-0"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

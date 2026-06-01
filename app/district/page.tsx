'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import {
  getSectorOverview,
  getSectorPayers,
  getNotifications,
  type SectorOverview,
  type SectorPayer,
} from '@/lib/api';
import { Bell, Wallet, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

const PAYMENT_STATUS_STYLE: Record<string, string> = {
  paid: 'bg-emerald-50 text-emerald-700',
  partial: 'bg-amber-50 text-amber-700',
  overdue: 'bg-red-50 text-red-700',
  pending: 'bg-gray-100 text-gray-600',
};

export default function SectorDashboard() {
  const [overview, setOverview] = useState<SectorOverview | null>(null);
  const [payers, setPayers] = useState<SectorPayer[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('wastrica_token');
        if (!token) return;

        const [overviewRes, payersRes, notifRes] = await Promise.all([
          getSectorOverview(token),
          getSectorPayers(token),
          getNotifications(token, { isRead: false }),
        ]);

        setOverview(overviewRes);
        setPayers(payersRes.payers);
        setUnreadNotifications(notifRes.unreadCount);
      } catch (error) {
        console.error('Error loading sector dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const summary = overview?.summary;
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const recentPayers = [...payers]
    .sort((a, b) => {
      const dateA = a.lastPaymentDate || '';
      const dateB = b.lastPaymentDate || '';
      return dateB.localeCompare(dateA);
    })
    .slice(0, 6);

  const overduePayers = payers.filter((p) => p.paymentStatus === 'overdue' || p.paymentStatus === 'partial');

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Sector Dashboard</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {overview?.sectorName || 'Kimironko Sector'} — {today}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/district/notifications"
                className="relative px-4 py-2 border border-gray-200 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
              >
                <Bell className="w-4 h-4" />
                Notifications
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
              <Link
                href="/district/reports"
                className="px-4 py-2 bg-[#0d2b1e] text-white rounded-lg text-sm font-medium hover:bg-[#1a3d2b] transition-colors"
              >
                Generate Report
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <StatsCard
              title="Registered Payers"
              value={loading ? '...' : String(summary?.totalPayers ?? 0)}
              change={`${summary?.activePayers ?? 0} active`}
              positive
            />
            <StatsCard
              title="Paid This Month"
              value={loading ? '...' : String(summary?.paidThisMonth ?? 0)}
              change="on time"
              positive
            />
            <StatsCard
              title="Overdue / Partial"
              value={loading ? '...' : String((summary?.overduePayers ?? 0) + (summary?.pendingPayments ?? 0))}
              change="need follow-up"
              positive={false}
            />
            <StatsCard
              title="Collected (RWF)"
              value={loading ? '...' : (summary?.totalCollectedRwf ?? 0).toLocaleString()}
              change={`${(summary?.totalDueRwf ?? 0).toLocaleString()} due`}
              positive
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            <StatsCard
              title="Collections This Month"
              value={loading ? '...' : String(summary?.collectionsThisMonth ?? 0)}
              change={`${summary?.collectionsCompleted ?? 0} completed`}
              positive
            />
            <StatsCard
              title="Outstanding Balance"
              value={loading ? '...' : `RWF ${(summary?.totalDueRwf ?? 0).toLocaleString()}`}
              change="across sector"
              positive={false}
            />
            <StatsCard
              title="Payment Rate"
              value={
                loading || !summary?.totalPayers
                  ? '...'
                  : `${Math.round((summary.paidThisMonth / summary.totalPayers) * 100)}%`
              }
              change="this month"
              positive
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
            <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-emerald-600" />
                  Recent Payers
                </h2>
                <Link
                  href="/district/payers"
                  className="text-sm text-emerald-600 font-semibold hover:underline flex items-center gap-1"
                >
                  Manage all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <p className="text-gray-500 text-sm">Loading...</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 text-left">
                        <th className="pb-3 font-semibold text-gray-600">Name</th>
                        <th className="pb-3 font-semibold text-gray-600">Zone</th>
                        <th className="pb-3 font-semibold text-gray-600">Paid</th>
                        <th className="pb-3 font-semibold text-gray-600">Due</th>
                        <th className="pb-3 font-semibold text-gray-600">Status</th>
                        <th className="pb-3 font-semibold text-gray-600">Last collection</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {recentPayers.map((payer) => (
                        <tr key={payer._id} className="hover:bg-gray-50/80">
                          <td className="py-3 font-medium text-gray-900">{payer.fullName}</td>
                          <td className="py-3 text-gray-600">{payer.zone}</td>
                          <td className="py-3 text-gray-700">
                            {payer.amountPaidRwf.toLocaleString()}
                          </td>
                          <td className="py-3 text-gray-700">
                            {payer.amountDueRwf > 0 ? (
                              <span className="text-red-600 font-medium">
                                {payer.amountDueRwf.toLocaleString()}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${PAYMENT_STATUS_STYLE[payer.paymentStatus]}`}
                            >
                              {payer.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3 text-gray-500 text-xs">
                            {payer.lastCollectionDate || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Needs Attention
              </h2>
              {overduePayers.length === 0 ? (
                <div className="flex items-center gap-2 text-emerald-600 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  All payers up to date
                </div>
              ) : (
                <ul className="space-y-3">
                  {overduePayers.map((payer) => (
                    <li
                      key={payer._id}
                      className="p-3 rounded-lg bg-amber-50 border border-amber-100"
                    >
                      <p className="font-semibold text-gray-900 text-sm">{payer.fullName}</p>
                      <p className="text-xs text-amber-800 mt-0.5">
                        RWF {payer.amountDueRwf.toLocaleString()} due · {payer.zone}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href="/district/payers?filter=overdue"
                className="mt-4 block text-center text-sm text-emerald-600 font-semibold hover:underline"
              >
                View overdue payers
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/district/payers"
              className="p-5 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-emerald-200 transition-colors"
            >
              <Wallet className="w-8 h-8 text-emerald-600 mb-2" />
              <h3 className="font-bold text-gray-900">Manage Payers</h3>
              <p className="text-xs text-gray-500 mt-1">
                Register residents & businesses, record payments, track balances
              </p>
            </Link>
            <Link
              href="/district/collections"
              className="p-5 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-emerald-200 transition-colors"
            >
              <CheckCircle className="w-8 h-8 text-emerald-600 mb-2" />
              <h3 className="font-bold text-gray-900">Waste Collections</h3>
              <p className="text-xs text-gray-500 mt-1">
                Track pickups linked to payers who paid for collection
              </p>
            </Link>
            <Link
              href="/district/reports"
              className="p-5 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-emerald-200 transition-colors"
            >
              <Bell className="w-8 h-8 text-emerald-600 mb-2" />
              <h3 className="font-bold text-gray-900">Reports & Alerts</h3>
              <p className="text-xs text-gray-500 mt-1">
                Export payment summaries and collection logs for your sector
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

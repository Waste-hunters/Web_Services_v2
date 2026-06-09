'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import OrgWasteVisualization, { WasteByTypeChart } from '@/components/OrgWasteVisualization';
import {
  getOrganizationProfile,
  getOrganizationAnalytics,
  getOrganizationListings,
  type Organization,
  type OrgWasteAnalytics,
} from '@/lib/api';
import { Store, BarChart3, FileCheck, ArrowRight, Recycle } from 'lucide-react';

export default function OrganizationDashboard() {
  const router = useRouter();
  const [org, setOrg] = useState<Organization | null>(null);
  const [analytics, setAnalytics] = useState<OrgWasteAnalytics | null>(null);
  const [activeListings, setActiveListings] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('wastrica_token');
    const role = localStorage.getItem('wastrica_role');
    if (!token || role !== 'organization') {
      router.replace('/auth/login');
      return;
    }

    const load = async () => {
      try {
        const [profileRes, analyticsRes, listingsRes] = await Promise.all([
          getOrganizationProfile(token),
          getOrganizationAnalytics(token),
          getOrganizationListings(token),
        ]);
        setOrg(profileRes.organization);
        setAnalytics(analyticsRes.analytics);
        setActiveListings(
          listingsRes.listings.filter((l) => l.status === 'active').length
        );
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [router]);

  const summary = analytics?.summary;
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="organization" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
                {org?.organizationType || 'Organization'}
              </p>
              <h1 className="text-2xl font-bold text-gray-900">
                {loading ? 'Loading...' : org?.organizationName}
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">{today}</p>
            </div>
            <Link
              href="/organization/sell"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#113222] text-white rounded-lg text-sm font-semibold hover:bg-[#0d2b1e]"
            >
              <Store className="w-4 h-4" />
              Sell your waste
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <StatsCard
              title="Waste this month"
              value={loading ? '...' : `${summary?.totalKgThisMonth ?? 0} kg`}
              change={`+${summary?.changePercent ?? 0}%`}
              positive
            />
            <StatsCard
              title="Recyclable share"
              value={loading ? '...' : `${summary?.recyclablePercent ?? 0}%`}
              change="of total volume"
              positive
            />
            <StatsCard
              title="Revenue from sales"
              value={
                loading ? '...' : `RWF ${(summary?.revenueFromSalesRwf ?? 0).toLocaleString()}`
              }
              change={`${activeListings} active listings`}
              positive
            />
            <StatsCard
              title="REMA compliance"
              value={loading ? '...' : `${summary?.complianceScore ?? 0}%`}
              change="score"
              positive={(summary?.complianceScore ?? 0) >= 80}
            />
          </div>

          {analytics && (
            <>
              <OrgWasteVisualization analytics={analytics} />

              <div className="grid lg:grid-cols-3 gap-6 mt-6">
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-gray-900">Recent activity</h2>
                    <Link
                      href="/organization/analytics"
                      className="text-sm text-emerald-600 font-semibold hover:underline flex items-center gap-1"
                    >
                      Full analytics <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <ul className="space-y-3">
                    {analytics.recentActivity.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900">{item.event}</p>
                          <p className="text-xs text-gray-500">{item.date}</p>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">{item.kg} kg</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                  <h2 className="text-base font-bold text-gray-900 mb-1">Composition snapshot</h2>
                  <p className="text-xs text-gray-400 mb-4">Hover to explore each stream</p>
                  <WasteByTypeChart analytics={analytics} />
                </div>
              </div>
            </>
          )}

          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <Link
              href="/organization/analytics"
              className="p-5 bg-white rounded-xl border hover:border-emerald-200 transition-colors"
            >
              <BarChart3 className="w-8 h-8 text-emerald-600 mb-2" />
              <h3 className="font-bold text-gray-900">Waste analytics</h3>
              <p className="text-xs text-gray-500 mt-1">
                Visualize plastic, organic, paper & more by day and month
              </p>
            </Link>
            <Link
              href="/organization/sell"
              className="p-5 bg-white rounded-xl border hover:border-emerald-200 transition-colors"
            >
              <Recycle className="w-8 h-8 text-emerald-600 mb-2" />
              <h3 className="font-bold text-gray-900">Marketplace</h3>
              <p className="text-xs text-gray-500 mt-1">
                List food waste, plastic, paper & sell to verified buyers
              </p>
            </Link>
            <Link
              href="/organization/compliance"
              className="p-5 bg-white rounded-xl border hover:border-emerald-200 transition-colors"
            >
              <FileCheck className="w-8 h-8 text-emerald-600 mb-2" />
              <h3 className="font-bold text-gray-900">Compliance</h3>
              <p className="text-xs text-gray-500 mt-1">
                Automated REMA reports from your waste data
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

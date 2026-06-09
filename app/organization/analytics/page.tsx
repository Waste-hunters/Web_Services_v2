'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import {
  WasteByTypeChart,
  WeeklyTrendChart,
  MonthlyTrendChart,
} from '@/components/OrgWasteVisualization';
import { getOrganizationAnalytics, type OrgWasteAnalytics } from '@/lib/api';

export default function OrganizationAnalyticsPage() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<OrgWasteAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('This Month');

  useEffect(() => {
    const token = localStorage.getItem('wastrica_token');
    if (localStorage.getItem('wastrica_role') !== 'organization') {
      router.replace('/auth/login');
      return;
    }
    getOrganizationAnalytics(token!)
      .then((res) => setAnalytics(res.analytics))
      .finally(() => setLoading(false));
  }, [router]);

  const summary = analytics?.summary;

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="organization" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Waste analytics</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                AI-classified waste streams from your premises
              </p>
            </div>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
            >
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
            <StatsCard
              title="Total generated"
              value={loading ? '...' : `${summary?.totalKgThisMonth} kg`}
              change={`+${summary?.changePercent}%`}
              positive
            />
            <StatsCard
              title="Collections"
              value={loading ? '...' : String(summary?.collectionsThisMonth)}
              change="this month"
              positive
            />
            <StatsCard
              title="Recyclable"
              value={loading ? '...' : `${summary?.recyclablePercent}%`}
              change="of volume"
              positive
            />
            <StatsCard
              title="Waste types"
              value={loading ? '...' : String(analytics?.byType.length ?? 0)}
              change="tracked"
              positive
            />
          </div>

          {analytics && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                <h2 className="text-base font-bold text-gray-900 mb-1">Breakdown by material</h2>
                <p className="text-xs text-gray-400 mb-5">Hover each bar — kg counts animate in</p>
                <WasteByTypeChart analytics={analytics} />
              </div>
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                  <h2 className="text-base font-bold text-gray-900 mb-1">Weekly trend</h2>
                  <p className="text-xs text-gray-400 mb-5">Daily waste generated (kg)</p>
                  <WeeklyTrendChart analytics={analytics} />
                </div>
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                  <h2 className="text-base font-bold text-gray-900 mb-1">Monthly trend</h2>
                  <p className="text-xs text-gray-400 mb-5">Volume over time (kg)</p>
                  <MonthlyTrendChart analytics={analytics} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

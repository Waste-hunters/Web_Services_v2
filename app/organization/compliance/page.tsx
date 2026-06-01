'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { getOrganizationAnalytics } from '@/lib/api';
import { FileCheck, Download } from 'lucide-react';

export default function OrganizationCompliancePage() {
  const router = useRouter();
  const [complianceScore, setComplianceScore] = useState(0);
  const [totalKg, setTotalKg] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('wastrica_token');
    if (localStorage.getItem('wastrica_role') !== 'organization') {
      router.replace('/auth/login');
      return;
    }
    getOrganizationAnalytics(token!)
      .then((res) => {
        setComplianceScore(res.analytics.summary.complianceScore);
        setTotalKg(res.analytics.summary.totalKgThisMonth);
      })
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="organization" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">REMA compliance</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Automated environmental reports from your waste intelligence data
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <StatsCard
              title="Compliance score"
              value={loading ? '...' : `${complianceScore}%`}
              change="REMA ready"
              positive={complianceScore >= 80}
            />
            <StatsCard
              title="Waste documented"
              value={loading ? '...' : `${totalKg} kg`}
              change="this month"
              positive
            />
            <StatsCard title="Reports generated" value="3" change="2026 YTD" positive />
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <FileCheck className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Monthly REMA report</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Generated automatically from AI waste classification at your disposal points.
                  Includes material breakdown, volumes, and disposal routes.
                </p>
              </div>
            </div>
            <ul className="space-y-2 mb-6 text-sm text-gray-700">
              <li>✓ Waste type breakdown (plastic, organic, paper, metal, hazardous)</li>
              <li>✓ Monthly volume totals with device-level detail</li>
              <li>✓ Marketplace sales & recycling diversion rates</li>
              <li>✓ Ready-to-submit PDF for REMA filing</li>
            </ul>
            <button
              type="button"
              onClick={() => alert('REMA report download will connect to the backend API.')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#113222] text-white rounded-lg text-sm font-semibold"
            >
              <Download className="w-4 h-4" />
              Download May 2026 report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

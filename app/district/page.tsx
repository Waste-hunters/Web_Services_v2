'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import RegionalBreakdown from '@/components/RegionalBreakdown';
import WasteTrends from '@/components/WasteTrends';
import CompanyPerformance from '@/components/CompanyPerformance';
import DistrictMap from '@/components/DistrictMap';
import SmartBinOverview from '@/components/SmartBinOverview';
import SectorWasteTable from '@/components/SectorWasteTable';

export default function DistrictDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('This Month');
  const [overview, setOverview] = useState<{
    summary: {
      totalBins: number;
      fullBins: number;
      pendingCollections: number;
      completedToday: number;
      totalWeight: number;
      avgFillLevel: number;
      sectorsNeedingCollection: number;
    };
    sectors: Array<{
      sector: string;
      overallFillLevel: number;
      totalBins: number;
      totalEstimatedWeight: number;
      needsCollection: boolean;
      collectionAssigned: boolean;
    }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const token = localStorage.getItem('wastenet_token');
        if (!token || token.startsWith('demo_')) {
          // Use demo data
          setOverview({
            summary: {
              totalBins: 445,
              fullBins: 38,
              pendingCollections: 7,
              completedToday: 12,
              totalWeight: 156.8,
              avgFillLevel: 62,
              sectorsNeedingCollection: 7
            },
            sectors: [
              { sector: 'Kimironko', overallFillLevel: 85, totalBins: 48, totalEstimatedWeight: 24.5, needsCollection: true, collectionAssigned: false },
              { sector: 'Remera', overallFillLevel: 72, totalBins: 36, totalEstimatedWeight: 18.2, needsCollection: true, collectionAssigned: true },
              { sector: 'Kacyiru', overallFillLevel: 45, totalBins: 28, totalEstimatedWeight: 11.3, needsCollection: false, collectionAssigned: false },
              { sector: 'Gikondo', overallFillLevel: 91, totalBins: 52, totalEstimatedWeight: 28.7, needsCollection: true, collectionAssigned: false },
              { sector: 'Nyabugogo', overallFillLevel: 68, totalBins: 41, totalEstimatedWeight: 19.8, needsCollection: true, collectionAssigned: true },
              { sector: 'Kicukiro', overallFillLevel: 38, totalBins: 33, totalEstimatedWeight: 9.4, needsCollection: false, collectionAssigned: false },
            ]
          });
          return;
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/district/overview?district=Kigali`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setOverview(data);
        }
      } catch {
        // Use demo data on error
        setOverview({
          summary: {
            totalBins: 445,
            fullBins: 38,
            pendingCollections: 7,
            completedToday: 12,
            totalWeight: 156.8,
            avgFillLevel: 62,
            sectorsNeedingCollection: 7
          },
          sectors: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  const summary = overview?.summary;

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">District Overview</h1>
              <p className="text-sm text-gray-500 mt-0.5">Kigali District — Smart Waste Infrastructure</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-white text-gray-900"
              >
                <option>Today</option>
                <option>This Week</option>
                <option>This Month</option>
                <option>This Year</option>
              </select>
              <button className="px-4 py-2 bg-[#0d2b1e] text-white rounded-lg text-sm font-medium hover:bg-[#1a3d2b] transition-colors">
                Export Report
              </button>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <StatsCard
              title="Total Smart Bins"
              value={loading ? '...' : (summary?.totalBins?.toString() || '445')}
              change="+12"
              positive={true}
            />
            <StatsCard
              title="Bins Needing Collection"
              value={loading ? '...' : (summary?.fullBins?.toString() || '38')}
              change={`${summary?.sectorsNeedingCollection || 7} sectors`}
              positive={false}
            />
            <StatsCard
              title="Pending Assignments"
              value={loading ? '...' : (summary?.pendingCollections?.toString() || '7')}
              change="-2"
              positive={true}
            />
            <StatsCard
              title="Completed Today"
              value={loading ? '...' : (summary?.completedToday?.toString() || '12')}
              change="+3"
              positive={true}
            />
          </div>

          {/* Second stats row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            <StatsCard
              title="Total Waste (District)"
              value={loading ? '...' : `${summary?.totalWeight || 156.8} tons`}
              change="+12.5%"
              positive={false}
            />
            <StatsCard
              title="Avg Fill Level"
              value={loading ? '...' : `${summary?.avgFillLevel || 62}%`}
              change="+5%"
              positive={false}
            />
            <StatsCard
              title="Active Companies"
              value="5"
              change="0"
              positive={true}
            />
          </div>

          {/* Smart Bin Overview + Sector Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            <div className="lg:col-span-2">
              <SmartBinOverview sectors={overview?.sectors || []} loading={loading} />
            </div>
            <div>
              <RegionalBreakdown />
            </div>
          </div>

          {/* Sector Waste Table */}
          <div className="mb-5">
            <SectorWasteTable sectors={overview?.sectors || []} loading={loading} />
          </div>

          {/* Map + Regional Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            <div className="lg:col-span-2">
              <DistrictMap />
            </div>
            <div>
              <CompanyPerformance />
            </div>
          </div>

          {/* Trends */}
          <WasteTrends period={selectedPeriod} />

        </div>
      </div>
    </div>
  );
}

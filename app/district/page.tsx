'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import RegionalBreakdown from '@/components/RegionalBreakdown';
import WasteTrends from '@/components/WasteTrends';
import CompanyPerformance from '@/components/CompanyPerformance';
import DistrictMap from '@/components/DistrictMap';

export default function DistrictDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('This Month');

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">District Overview</h1>
              <p className="text-sm text-gray-500 mt-0.5">Kigali District — Friday, April 20th 2026</p>
            </div>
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
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <StatsCard title="Total Waste (District)" value="156.8 tons" change="+12.5%" positive={false} />
            <StatsCard title="Collection Rate" value="94.2%" change="+3.1%" positive={true} />
            <StatsCard title="Problem Areas" value="7" change="-2" positive={true} />
            <StatsCard title="Active Companies" value="5" change="0" positive={true} />
          </div>

          {/* Map + Regional Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            <div className="lg:col-span-2">
              <DistrictMap />
            </div>
            <div>
              <RegionalBreakdown />
            </div>
          </div>

          {/* Trends + Company Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <WasteTrends period={selectedPeriod} />
            <CompanyPerformance />
          </div>

        </div>
      </div>
    </div>
  );
}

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
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="district" />
      
      <div className="flex-1 p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">District Overview</h1>
            <p className="text-gray-600">Kigali District - Friday, April 20th 2026</p>
          </div>
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option>Today</option>
            <option>This Week</option>
            <option>This Month</option>
            <option>This Year</option>
          </select>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Waste (District)"
            value="156.8 tons"
            change="+12.5%"
            positive={true}
            icon="🗑️"
          />
          <StatsCard
            title="Collection Rate"
            value="94.2%"
            change="+3.1%"
            positive={true}
            icon="✅"
          />
          <StatsCard
            title="Problem Areas"
            value="7"
            change="-2"
            positive={true}
            icon="⚠️"
          />
          <StatsCard
            title="Active Companies"
            value="5"
            change="0"
            positive={true}
            icon="🏢"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* District Map */}
          <div className="lg:col-span-2">
            <DistrictMap />
          </div>

          {/* Regional Breakdown */}
          <div>
            <RegionalBreakdown />
          </div>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <WasteTrends period={selectedPeriod} />
          <CompanyPerformance />
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import WasteMap from '@/components/WasteMap';
import DriverAssignment from '@/components/DriverAssignment';
import WasteHotspots from '@/components/WasteHotspots';

export default function CompanyDashboard() {
  const [selectedRegion, setSelectedRegion] = useState('Kigali North');

  return (
    /* Full page: dark green bg so sidebar blends in */
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="company" />

      {/* Right content: fixed-height rounded card, only inner content scrolls */}
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Waste Collection Dashboard</h1>
              <p className="text-sm text-gray-500 mt-0.5">Friday, April 20th 2026</p>
            </div>
            <button className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
              Export Report
            </button>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <StatsCard title="Total Waste Collected" value="12.5 tons" change="+15.2%" positive={true} />
            <StatsCard title="Active Trucks" value="8" change="+2" positive={true} />
            <StatsCard title="Collection Points" value="45" change="-3" positive={false} />
            <StatsCard title="Pending Collections" value="12" change="+25%" positive={false} />
          </div>

          {/* Map + Hotspots */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            <div className="lg:col-span-2">
              <WasteMap selectedRegion={selectedRegion} />
            </div>
            <div>
              <WasteHotspots onRegionSelect={setSelectedRegion} />
            </div>
          </div>

          {/* Driver Assignment */}
          <DriverAssignment />

        </div>
      </div>
    </div>
  );
}

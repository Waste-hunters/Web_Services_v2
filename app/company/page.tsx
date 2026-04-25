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
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="company" />
      
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Waste Collection Dashboard</h1>
          <p className="text-gray-600">Friday, April 20th 2026</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Waste Collected"
            value="12.5 tons"
            change="+15.2%"
            positive={true}
            icon="📦"
          />
          <StatsCard
            title="Active Trucks"
            value="8"
            change="+2"
            positive={true}
            icon="🚛"
          />
          <StatsCard
            title="Collection Points"
            value="45"
            change="-3"
            positive={false}
            icon="📍"
          />
          <StatsCard
            title="Pending Collections"
            value="12"
            change="+25%"
            positive={false}
            icon="⏳"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <WasteMap selectedRegion={selectedRegion} />
          </div>

          {/* Hotspots Section */}
          <div>
            <WasteHotspots onRegionSelect={setSelectedRegion} />
          </div>
        </div>

        {/* Driver Assignment Section */}
        <div className="mt-6">
          <DriverAssignment />
        </div>
      </div>
    </div>
  );
}

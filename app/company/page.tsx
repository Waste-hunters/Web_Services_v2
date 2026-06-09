'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import WasteMap from '@/components/WasteMap';
import DriverAssignment from '@/components/DriverAssignment';
import WasteHotspots from '@/components/WasteHotspots';
import CompanyWasteCharts from '@/components/CompanyWasteCharts';

interface CollectionStats {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  totalWeight: number;
  onTimeRate: number;
}

interface DriverStats {
  total: number;
  available: number;
  onRoute: number;
}

export default function CompanyDashboard() {
  const [selectedRegion, setSelectedRegion] = useState('Kigali North');
  const [collectionStats, setCollectionStats] = useState<CollectionStats | null>(null);
  const [driverStats, setDriverStats] = useState<DriverStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('wastrica_token');
        if (!token || token.startsWith('demo_')) {
          // Demo data
          setCollectionStats({ total: 8, completed: 3, inProgress: 2, pending: 3, totalWeight: 12.5, onTimeRate: 94 });
          setDriverStats({ total: 5, available: 3, onRoute: 1 });
          return;
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/collections/company/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setCollectionStats(data.collectionStats);
          setDriverStats(data.driverStats);
        }
      } catch {
        setCollectionStats({ total: 8, completed: 3, inProgress: 2, pending: 3, totalWeight: 12.5, onTimeRate: 94 });
        setDriverStats({ total: 5, available: 3, onRoute: 1 });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="company" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Waste Collection Dashboard</h1>
              <p className="text-sm text-gray-500 mt-0.5">{today}</p>
            </div>
            <button className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
              Export Report
            </button>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <StatsCard
              title="Total Waste Collected"
              value={loading ? '...' : `${collectionStats?.totalWeight || 12.5} tons`}
              change="+15.2%"
              positive={true}
            />
            <StatsCard
              title="Active Drivers"
              value={loading ? '...' : (driverStats?.onRoute?.toString() || '1')}
              change={`${driverStats?.available || 3} available`}
              positive={true}
            />
            <StatsCard
              title="Pending Collections"
              value={loading ? '...' : (collectionStats?.pending?.toString() || '3')}
              change="+1"
              positive={false}
            />
            <StatsCard
              title="On-Time Rate"
              value={loading ? '...' : `${collectionStats?.onTimeRate || 94}%`}
              change="+2%"
              positive={true}
            />
          </div>

          {/* Second stats row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            <StatsCard
              title="Completed Today"
              value={loading ? '...' : (collectionStats?.completed?.toString() || '3')}
              change="+1"
              positive={true}
            />
            <StatsCard
              title="In Progress"
              value={loading ? '...' : (collectionStats?.inProgress?.toString() || '2')}
              change="0"
              positive={true}
            />
            <StatsCard
              title="Total Drivers"
              value={loading ? '...' : (driverStats?.total?.toString() || '5')}
              change="+1"
              positive={true}
            />
          </div>

          <CompanyWasteCharts />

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

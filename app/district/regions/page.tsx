'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { TrendingUp, TrendingDown, Minus, X } from 'lucide-react';

export default function RegionsPage() {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [detailRegion, setDetailRegion] = useState<any | null>(null);

  const regions = [
    {
      name: 'Kigali North', waste: 45.2, population: 285000, area: '48 km²',
      collectionRate: 96, bins: 124, companies: ['EcoClean Rwanda', 'Green Solutions'],
      status: 'good', trend: 'up', sectors: ['Remera', 'Kimironko', 'Kacyiru', 'Gisozi', 'Kimihurura'],
      lastCollection: '2 hours ago',
    },
    {
      name: 'Kigali South', waste: 38.7, population: 245000, area: '52 km²',
      collectionRate: 94, bins: 98, companies: ['Waste Masters', 'City Clean Co'],
      status: 'good', trend: 'stable', sectors: ['Kicukiro', 'Gikondo', 'Nyanza', 'Kagarama', 'Niboye'],
      lastCollection: '1 hour ago',
    },
    {
      name: 'Kigali East', waste: 52.3, population: 312000, area: '65 km²',
      collectionRate: 89, bins: 156, companies: ['EcoClean Rwanda', 'Rapid Waste'],
      status: 'warning', trend: 'up', sectors: ['Kanombe', 'Gahanga', 'Kabuga', 'Rusororo', 'Masaka', 'Kicukiro'],
      lastCollection: '4 hours ago',
    },
    {
      name: 'Kigali West', waste: 20.6, population: 178000, area: '35 km²',
      collectionRate: 98, bins: 67, companies: ['Green Solutions'],
      status: 'excellent', trend: 'down', sectors: ['Nyagatare', 'Rubavu', 'Karongi'],
      lastCollection: '30 minutes ago',
    },
  ];

  const statusStyle = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-emerald-50 text-emerald-700';
      case 'good': return 'bg-blue-50 text-blue-700';
      case 'warning': return 'bg-yellow-50 text-yellow-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-red-500" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-emerald-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const totalWaste = regions.reduce((sum, r) => sum + r.waste, 0);
  const avgRate = Math.round(regions.reduce((sum, r) => sum + r.collectionRate, 0) / regions.length);
  const totalBins = regions.reduce((sum, r) => sum + r.bins, 0);

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Regional Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Monitor and manage waste across all regions</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <StatsCard title="Total Regions" value={regions.length.toString()} change="0" positive={true} />
          <StatsCard title="Total Waste" value={`${totalWaste.toFixed(1)}t`} change="+8.2%" positive={false} />
          <StatsCard title="Avg Collection Rate" value={`${avgRate}%`} change="+2%" positive={true} />
          <StatsCard title="Total Bins" value={totalBins.toString()} change="+12" positive={true} />
        </div>

        {/* Region cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {regions.map((region) => (
            <div
              key={region.name}
              onClick={() => setSelectedRegion(region.name)}
              className={`bg-white rounded-xl border-2 p-6 cursor-pointer transition-all shadow-sm ${
                selectedRegion === region.name ? 'border-emerald-500' : 'border-gray-100 hover:border-emerald-200'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{region.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Last collection: {region.lastCollection}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(region.status)}`}>
                    {region.status}
                  </span>
                  <TrendIcon trend={region.trend} />
                </div>
              </div>

              {/* Key metrics */}
              <div className="grid grid-cols-3 gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{region.waste}t</p>
                  <p className="text-xs text-gray-500">Waste</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{region.collectionRate}%</p>
                  <p className="text-xs text-gray-500">Collection Rate</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{region.bins}</p>
                  <p className="text-xs text-gray-500">Bins</p>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Population</span>
                  <span className="font-medium text-gray-900">{region.population.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Area</span>
                  <span className="font-medium text-gray-900">{region.area}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Active Companies</span>
                  <span className="font-medium text-gray-900">{region.companies.length}</span>
                </div>
              </div>

              {/* Companies */}
              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Collection Companies</p>
                <div className="flex flex-wrap gap-1.5">
                  {region.companies.map((c, i) => (
                    <span key={i} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md text-xs font-medium">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              {/* Sectors */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Sectors ({region.sectors.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {region.sectors.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Efficiency bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Collection Efficiency</span>
                  <span>{region.collectionRate}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${region.collectionRate >= 95 ? 'bg-emerald-500' : region.collectionRate >= 90 ? 'bg-blue-500' : 'bg-yellow-400'}`}
                    style={{ width: `${region.collectionRate}%` }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => setDetailRegion(region)}
                  className="flex-1 py-2 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-700"
                >
                  View Details
                </button>
                <button className="flex-1 py-2 px-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
                  Generate Report
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Region Detail Modal */}
        {detailRegion && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setDetailRegion(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
              <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-900">{detailRegion.name} — Details</h3>
                <button onClick={() => setDetailRegion(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-gray-900">{detailRegion.waste}t</p>
                    <p className="text-xs text-gray-500">Total Waste</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-gray-900">{detailRegion.collectionRate}%</p>
                    <p className="text-xs text-gray-500">Collection Rate</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xl font-bold text-gray-900">{detailRegion.bins}</p>
                    <p className="text-xs text-gray-500">Bins</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Population</span><span className="font-medium text-gray-900">{detailRegion.population.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Area</span><span className="font-medium text-gray-900">{detailRegion.area}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Last Collection</span><span className="font-medium text-gray-900">{detailRegion.lastCollection}</span></div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Active Companies</p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailRegion.companies.map((c: string, i: number) => (
                      <span key={i} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md text-xs font-medium">{c}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Sectors ({detailRegion.sectors.length})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailRegion.sectors.map((s: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{s}</span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <button onClick={() => setDetailRegion(null)} className="w-full py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Close</button>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

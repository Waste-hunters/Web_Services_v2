'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function RegionsPage() {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const regions = [
    {
      name: 'Kigali North',
      waste: 45.2,
      population: 285000,
      area: '48 km²',
      collectionRate: 96,
      bins: 124,
      companies: ['EcoClean Rwanda', 'Green Solutions'],
      status: 'good',
      trend: 'up',
      sectors: ['Remera', 'Kimironko', 'Kacyiru', 'Gisozi', 'Kimihurura'],
      lastCollection: '2 hours ago'
    },
    {
      name: 'Kigali South',
      waste: 38.7,
      population: 245000,
      area: '52 km²',
      collectionRate: 94,
      bins: 98,
      companies: ['Waste Masters', 'City Clean Co'],
      status: 'good',
      trend: 'stable',
      sectors: ['Kicukiro', 'Gikondo', 'Nyanza', 'Kagarama', 'Niboye'],
      lastCollection: '1 hour ago'
    },
    {
      name: 'Kigali East',
      waste: 52.3,
      population: 312000,
      area: '65 km²',
      collectionRate: 89,
      bins: 156,
      companies: ['EcoClean Rwanda', 'Rapid Waste'],
      status: 'warning',
      trend: 'up',
      sectors: ['Kanombe', 'Gahanga', 'Kabuga', 'Rusororo', 'Masaka', 'Kicukiro'],
      lastCollection: '4 hours ago'
    },
    {
      name: 'Kigali West',
      waste: 20.6,
      population: 178000,
      area: '35 km²',
      collectionRate: 98,
      bins: 67,
      companies: ['Green Solutions'],
      status: 'excellent',
      trend: 'down',
      sectors: ['Nyagatare', 'Rubavu', 'Karongi'],
      lastCollection: '30 minutes ago'
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-100 text-green-700 border-green-300';
      case 'good': return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'warning': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'critical': return 'bg-red-100 text-red-700 border-red-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '📈';
      case 'down': return '📉';
      case 'stable': return '➡️';
      default: return '➡️';
    }
  };

  const totalWaste = regions.reduce((sum, r) => sum + r.waste, 0);
  const avgCollectionRate = Math.round(regions.reduce((sum, r) => sum + r.collectionRate, 0) / regions.length);
  const totalBins = regions.reduce((sum, r) => sum + r.bins, 0);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="district" />
      
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Regional Management</h1>
          <p className="text-gray-600">Monitor and manage waste across all regions</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Regions"
            value={regions.length.toString()}
            change="0"
            positive={true}
            icon="📍"
          />
          <StatsCard
            title="Total Waste"
            value={`${totalWaste.toFixed(1)}t`}
            change="+8.2%"
            positive={false}
            icon="🗑️"
          />
          <StatsCard
            title="Avg Collection Rate"
            value={`${avgCollectionRate}%`}
            change="+2%"
            positive={true}
            icon="✅"
          />
          <StatsCard
            title="Total Bins"
            value={totalBins.toString()}
            change="+12"
            positive={true}
            icon="📦"
          />
        </div>

        {/* Regions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {regions.map((region) => (
            <div
              key={region.name}
              className={`bg-white rounded-xl p-6 shadow-sm border-2 transition-all cursor-pointer ${
                selectedRegion === region.name ? 'border-green-500' : 'border-gray-100 hover:border-green-300'
              }`}
              onClick={() => setSelectedRegion(region.name)}
            >
              {/* Region Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">{region.name}</h3>
                  <p className="text-sm text-gray-600">Last collection: {region.lastCollection}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize border ${getStatusColor(region.status)}`}>
                    {region.status}
                  </span>
                  <span className="text-2xl">{getTrendIcon(region.trend)}</span>
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{region.waste}t</p>
                  <p className="text-xs text-gray-600">Waste</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{region.collectionRate}%</p>
                  <p className="text-xs text-gray-600">Collection Rate</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{region.bins}</p>
                  <p className="text-xs text-gray-600">Bins</p>
                </div>
              </div>

              {/* Region Details */}
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Population</span>
                  <span className="font-semibold text-gray-900">{region.population.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Area</span>
                  <span className="font-semibold text-gray-900">{region.area}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Active Companies</span>
                  <span className="font-semibold text-gray-900">{region.companies.length}</span>
                </div>
              </div>

              {/* Companies */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Collection Companies</p>
                <div className="flex flex-wrap gap-2">
                  {region.companies.map((company, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium"
                    >
                      {company}
                    </span>
                  ))}
                </div>
              </div>

              {/* Sectors */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Sectors ({region.sectors.length})</p>
                <div className="flex flex-wrap gap-2">
                  {region.sectors.map((sector, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                    >
                      {sector}
                    </span>
                  ))}
                </div>
              </div>

              {/* Collection Rate Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Collection Efficiency</span>
                  <span>{region.collectionRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      region.collectionRate >= 95 ? 'bg-green-600' : region.collectionRate >= 90 ? 'bg-blue-600' : 'bg-yellow-600'
                    }`}
                    style={{ width: `${region.collectionRate}%` }}
                  ></div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button className="flex-1 py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                  View Details
                </button>
                <button className="flex-1 py-2 px-4 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors text-sm font-medium">
                  Generate Report
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

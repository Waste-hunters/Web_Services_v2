'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function CompaniesPage() {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const companies = [
    {
      id: 'COMP-001',
      name: 'EcoClean Rwanda',
      logo: '🌿',
      collections: 1247,
      rating: 4.8,
      onTime: 96,
      trucks: 12,
      drivers: 18,
      regions: ['Kigali North', 'Kigali East'],
      status: 'active',
      contact: '+250 788 111 222',
      email: 'info@ecoclean.rw',
      wasteCollected: '45.2t',
      efficiency: 96,
      complaints: 3,
      contractEnd: '2027-12-31'
    },
    {
      id: 'COMP-002',
      name: 'Green Solutions',
      logo: '♻️',
      collections: 1089,
      rating: 4.6,
      onTime: 94,
      trucks: 10,
      drivers: 15,
      regions: ['Kigali North', 'Kigali West'],
      status: 'active',
      contact: '+250 788 222 333',
      email: 'contact@greensolutions.rw',
      wasteCollected: '38.7t',
      efficiency: 94,
      complaints: 5,
      contractEnd: '2026-08-15'
    },
    {
      id: 'COMP-003',
      name: 'Waste Masters',
      logo: '🚛',
      collections: 892,
      rating: 4.4,
      onTime: 89,
      trucks: 8,
      drivers: 12,
      regions: ['Kigali South'],
      status: 'active',
      contact: '+250 788 333 444',
      email: 'hello@wastemasters.rw',
      wasteCollected: '28.3t',
      efficiency: 89,
      complaints: 8,
      contractEnd: '2026-11-20'
    },
    {
      id: 'COMP-004',
      name: 'City Clean Co',
      logo: '🏢',
      collections: 756,
      rating: 4.2,
      onTime: 87,
      trucks: 7,
      drivers: 10,
      regions: ['Kigali South'],
      status: 'active',
      contact: '+250 788 444 555',
      email: 'support@cityclean.rw',
      wasteCollected: '24.1t',
      efficiency: 87,
      complaints: 12,
      contractEnd: '2027-03-10'
    },
    {
      id: 'COMP-005',
      name: 'Rapid Waste',
      logo: '⚡',
      collections: 623,
      rating: 3.9,
      onTime: 82,
      trucks: 6,
      drivers: 9,
      regions: ['Kigali East'],
      status: 'warning',
      contact: '+250 788 555 666',
      email: 'info@rapidwaste.rw',
      wasteCollected: '20.5t',
      efficiency: 82,
      complaints: 18,
      contractEnd: '2026-06-30'
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'warning': return 'bg-yellow-100 text-yellow-700';
      case 'suspended': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const totalCollections = companies.reduce((sum, c) => sum + c.collections, 0);
  const avgRating = (companies.reduce((sum, c) => sum + c.rating, 0) / companies.length).toFixed(1);
  const totalTrucks = companies.reduce((sum, c) => sum + c.trucks, 0);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="district" />
      
      <div className="flex-1 p-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Company Management</h1>
            <p className="text-gray-600">Monitor collection company performance</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-green-700 text-white' : 'bg-white border border-gray-300 text-gray-700'
              }`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-green-700 text-white' : 'bg-white border border-gray-300 text-gray-700'
              }`}
            >
              Table View
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Companies"
            value={companies.length.toString()}
            change="0"
            positive={true}
            icon="🏢"
          />
          <StatsCard
            title="Total Collections"
            value={totalCollections.toString()}
            change="+156"
            positive={true}
            icon="📦"
          />
          <StatsCard
            title="Avg Rating"
            value={avgRating}
            change="+0.1"
            positive={true}
            icon="⭐"
          />
          <StatsCard
            title="Total Fleet"
            value={`${totalTrucks} trucks`}
            change="+2"
            positive={true}
            icon="🚛"
          />
        </div>

        {/* Grid View */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {companies.map((company) => (
              <div
                key={company.id}
                className={`bg-white rounded-xl p-6 shadow-sm border-2 transition-all cursor-pointer ${
                  selectedCompany === company.id ? 'border-green-500' : 'border-gray-100 hover:border-green-300'
                }`}
                onClick={() => setSelectedCompany(company.id)}
              >
                {/* Company Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center text-3xl">
                      {company.logo}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{company.name}</h3>
                      <p className="text-sm text-gray-600">{company.id}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-yellow-500">⭐</span>
                        <span className="text-sm font-semibold text-gray-900">{company.rating}</span>
                        <span className="text-xs text-gray-500">({company.collections} collections)</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(company.status)}`}>
                    {company.status}
                  </span>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-900">{company.wasteCollected}</p>
                    <p className="text-xs text-gray-600">Waste</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-900">{company.efficiency}%</p>
                    <p className="text-xs text-gray-600">Efficiency</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-900">{company.complaints}</p>
                    <p className="text-xs text-gray-600">Complaints</p>
                  </div>
                </div>

                {/* Company Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Fleet Size</span>
                    <span className="font-semibold text-gray-900">{company.trucks} trucks, {company.drivers} drivers</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">On-Time Rate</span>
                    <span className="font-semibold text-gray-900">{company.onTime}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Contract Ends</span>
                    <span className="font-semibold text-gray-900">{company.contractEnd}</span>
                  </div>
                </div>

                {/* Regions */}
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Assigned Regions</p>
                  <div className="flex flex-wrap gap-2">
                    {company.regions.map((region, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium"
                      >
                        {region}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Performance Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Overall Performance</span>
                    <span>{company.efficiency}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        company.efficiency >= 95 ? 'bg-green-600' : company.efficiency >= 85 ? 'bg-blue-600' : 'bg-yellow-600'
                      }`}
                      style={{ width: `${company.efficiency}%` }}
                    ></div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button className="flex-1 py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                    View Details
                  </button>
                  <button className="flex-1 py-2 px-4 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors text-sm font-medium">
                    Contact
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Table View */}
        {viewMode === 'table' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Company</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Rating</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Collections</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">On-Time</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Fleet</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Regions</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {companies.map((company) => (
                    <tr key={company.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{company.logo}</span>
                          <div>
                            <p className="font-semibold text-gray-900">{company.name}</p>
                            <p className="text-xs text-gray-500">{company.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <span className="text-yellow-500">⭐</span>
                          <span className="font-semibold text-gray-900">{company.rating}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{company.collections}</td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{company.onTime}%</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{company.trucks} trucks</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{company.regions.length}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(company.status)}`}>
                          {company.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-green-700 hover:text-green-800 text-sm font-medium">
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

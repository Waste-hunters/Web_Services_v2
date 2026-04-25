'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function RoutesPage() {
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);

  const routes = [
    {
      id: 'RT-001',
      name: 'North Circuit',
      driver: 'Jean Mugabo',
      truck: 'RW-001-A',
      status: 'active',
      stops: 8,
      distance: '24.5 km',
      duration: '3h 15m',
      completed: 5,
      efficiency: 92,
      locations: ['Kimironko Market', 'Remera Sector', 'Kacyiru Office', 'Gisozi', 'Kimihurura', 'Kibagabaga', 'Nyarutarama', 'Kagugu']
    },
    {
      id: 'RT-002',
      name: 'South Industrial',
      driver: 'Patrick Nkusi',
      truck: 'RW-003-C',
      status: 'active',
      stops: 6,
      distance: '18.2 km',
      duration: '2h 45m',
      completed: 6,
      efficiency: 100,
      locations: ['Gikondo Industrial', 'Nyanza', 'Kicukiro Center', 'Sonatube', 'Niboye', 'Kagarama']
    },
    {
      id: 'RT-003',
      name: 'Central Loop',
      driver: 'Marie Uwase',
      truck: 'RW-002-B',
      status: 'active',
      stops: 10,
      distance: '16.8 km',
      duration: '2h 30m',
      completed: 7,
      efficiency: 88,
      locations: ['Nyabugogo Station', 'Muhima', 'Nyarugenge', 'Kiyovu', 'Kimisagara', 'Biryogo', 'Gitega', 'Rwezamenyo', 'Nyamirambo', 'Mageragere']
    },
    {
      id: 'RT-004',
      name: 'East Residential',
      driver: 'Eric Habimana',
      truck: 'RW-005-E',
      status: 'scheduled',
      stops: 7,
      distance: '21.3 km',
      duration: '3h 00m',
      completed: 0,
      efficiency: 0,
      locations: ['Kicukiro', 'Kanombe', 'Gahanga', 'Kabuga', 'Rusororo', 'Masaka', 'Gikondo']
    },
    {
      id: 'RT-005',
      name: 'West Express',
      driver: 'Unassigned',
      truck: 'N/A',
      status: 'pending',
      stops: 5,
      distance: '14.7 km',
      duration: '2h 00m',
      completed: 0,
      efficiency: 0,
      locations: ['Nyagatare', 'Rubavu', 'Karongi', 'Rusizi', 'Nyamasheke']
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-blue-100 text-blue-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'scheduled': return 'bg-purple-100 text-purple-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const activeRoutes = routes.filter(r => r.status === 'active').length;
  const totalStops = routes.reduce((sum, r) => sum + r.stops, 0);
  const avgEfficiency = Math.round(routes.reduce((sum, r) => sum + r.efficiency, 0) / routes.length);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="company" />
      
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Route Management</h1>
          <p className="text-gray-600">Plan and optimize collection routes</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Routes"
            value={routes.length.toString()}
            change="+1"
            positive={true}
            icon="🗺️"
          />
          <StatsCard
            title="Active Routes"
            value={activeRoutes.toString()}
            change="0"
            positive={true}
            icon="🚛"
          />
          <StatsCard
            title="Total Stops"
            value={totalStops.toString()}
            change="+5"
            positive={true}
            icon="📍"
          />
          <StatsCard
            title="Avg Efficiency"
            value={`${avgEfficiency}%`}
            change="+4%"
            positive={true}
            icon="⚡"
          />
        </div>

        {/* Routes List */}
        <div className="space-y-6">
          {routes.map((route) => (
            <div
              key={route.id}
              className={`bg-white rounded-xl p-6 shadow-sm border-2 transition-all cursor-pointer ${
                selectedRoute === route.id ? 'border-green-500' : 'border-gray-100 hover:border-green-300'
              }`}
              onClick={() => setSelectedRoute(route.id)}
            >
              {/* Route Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{route.name}</h3>
                    <span className="text-sm text-gray-500">({route.id})</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(route.status)}`}>
                      {route.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-gray-600">
                    <span>👤 {route.driver}</span>
                    <span>🚛 {route.truck}</span>
                    <span>📍 {route.stops} stops</span>
                    <span>📏 {route.distance}</span>
                    <span>⏱️ {route.duration}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500 mb-1">Efficiency</p>
                  <p className="text-2xl font-bold text-green-700">{route.efficiency}%</p>
                </div>
              </div>

              {/* Progress Bar */}
              {route.status === 'active' && (
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{route.completed} of {route.stops} stops completed</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${(route.completed / route.stops) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Locations */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Route Stops</p>
                <div className="flex flex-wrap gap-2">
                  {route.locations.map((location, index) => (
                    <span
                      key={index}
                      className={`px-3 py-1 rounded-lg text-xs font-medium ${
                        route.status === 'active' && index < route.completed
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {index + 1}. {location}
                      {route.status === 'active' && index < route.completed && ' ✓'}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                  View Map
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                  Edit Route
                </button>
                <button className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors text-sm font-medium">
                  Optimize
                </button>
                {route.status === 'pending' && (
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                    Assign Driver
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Create Route Button */}
        <div className="mt-6">
          <button className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all text-gray-600 hover:text-green-700 font-medium">
            + Create New Route
          </button>
        </div>
      </div>
    </div>
  );
}

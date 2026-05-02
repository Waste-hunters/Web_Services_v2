'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function RoutesPage() {
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRouteName, setNewRouteName] = useState('');

  const [routes, setRoutes] = useState([
    {
      id: 'RT-001', name: 'North Circuit', driver: 'Jean Mugabo', truck: 'RW-001-A',
      status: 'active', stops: 8, distance: '24.5 km', duration: '3h 15m', completed: 5, efficiency: 92,
      locations: ['Kimironko Market', 'Remera Sector', 'Kacyiru Office', 'Gisozi', 'Kimihurura', 'Kibagabaga', 'Nyarutarama', 'Kagugu'],
    },
    {
      id: 'RT-002', name: 'South Industrial', driver: 'Patrick Nkusi', truck: 'RW-003-C',
      status: 'active', stops: 6, distance: '18.2 km', duration: '2h 45m', completed: 6, efficiency: 100,
      locations: ['Gikondo Industrial', 'Nyanza', 'Kicukiro Center', 'Sonatube', 'Niboye', 'Kagarama'],
    },
    {
      id: 'RT-003', name: 'Central Loop', driver: 'Marie Uwase', truck: 'RW-002-B',
      status: 'active', stops: 10, distance: '16.8 km', duration: '2h 30m', completed: 7, efficiency: 88,
      locations: ['Nyabugogo Station', 'Muhima', 'Nyarugenge', 'Kiyovu', 'Kimisagara', 'Biryogo', 'Gitega', 'Rwezamenyo', 'Nyamirambo', 'Mageragere'],
    },
    {
      id: 'RT-004', name: 'East Residential', driver: 'Eric Habimana', truck: 'RW-005-E',
      status: 'scheduled', stops: 7, distance: '21.3 km', duration: '3h 00m', completed: 0, efficiency: 0,
      locations: ['Kicukiro', 'Kanombe', 'Gahanga', 'Kabuga', 'Rusororo', 'Masaka', 'Gikondo'],
    },
    {
      id: 'RT-005', name: 'West Express', driver: 'Unassigned', truck: 'N/A',
      status: 'pending', stops: 5, distance: '14.7 km', duration: '2h 00m', completed: 0, efficiency: 0,
      locations: ['Nyagatare', 'Rubavu', 'Karongi', 'Rusizi', 'Nyamasheke'],
    },
  ]);

  const handleCreateRoute = () => {
     if (!newRouteName) return;
     const newRoute = {
        id: `RT-00${routes.length + 1}`, name: newRouteName, driver: 'Unassigned', truck: 'N/A',
        status: 'pending', stops: 0, distance: '0.0 km', duration: '0h 00m', completed: 0, efficiency: 0,
        locations: []
     };
     setRoutes([newRoute, ...routes]);
     setShowCreateModal(false);
     setNewRouteName('');
  };

  const statusStyle = (status: string) => {
    switch (status) {
      case 'active': return 'bg-blue-50 text-blue-700';
      case 'completed': return 'bg-emerald-50 text-emerald-700';
      case 'scheduled': return 'bg-gray-100 text-gray-600';
      case 'pending': return 'bg-yellow-50 text-yellow-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const activeRoutes = routes.filter((r) => r.status === 'active').length;
  const totalStops = routes.reduce((sum, r) => sum + r.stops, 0);
  const avgEfficiency = Math.round(routes.reduce((sum, r) => sum + r.efficiency, 0) / routes.length);

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="company" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Route Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Plan and optimize collection routes</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <StatsCard title="Total Routes" value={routes.length.toString()} change="+1" positive={true} />
          <StatsCard title="Active Routes" value={activeRoutes.toString()} change="0" positive={true} />
          <StatsCard title="Total Stops" value={totalStops.toString()} change="+5" positive={true} />
          <StatsCard title="Avg Efficiency" value={`${avgEfficiency}%`} change="+4%" positive={true} />
        </div>

        {/* Routes */}
        <div className="space-y-4">
          {routes.map((route) => (
            <div
              key={route.id}
              onClick={() => setSelectedRoute(route.id)}
              className={`bg-white rounded-xl border-2 p-6 cursor-pointer transition-all shadow-sm ${
                selectedRoute === route.id ? 'border-emerald-500' : 'border-gray-100 hover:border-emerald-200'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold text-gray-900">{route.name}</h3>
                    <span className="text-xs text-gray-400">{route.id}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyle(route.status)}`}>
                      {route.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-5 text-xs text-gray-500">
                    <span>{route.driver}</span>
                    <span>{route.truck}</span>
                    <span>{route.stops} stops</span>
                    <span>{route.distance}</span>
                    <span>{route.duration}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 mb-0.5">Efficiency</p>
                  <p className="text-xl font-bold text-emerald-600">{route.efficiency}%</p>
                </div>
              </div>

              {/* Progress */}
              {route.status === 'active' && (
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Progress</span>
                    <span>{route.completed} of {route.stops} stops</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${(route.completed / route.stops) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Stops */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Route Stops</p>
                <div className="flex flex-wrap gap-1.5">
                  {route.locations.map((loc, i) => (
                    <span
                      key={i}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                        route.status === 'active' && i < route.completed
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {i + 1}. {loc}
                      {route.status === 'active' && i < route.completed && ' \u2713'}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-700">
                  View Map
                </button>
                <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-700">
                  Edit Route
                </button>
                <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
                  Optimize
                </button>
                {route.status === 'pending' && (
                  <button className="px-4 py-2 bg-[#0d2b1e] text-white rounded-lg hover:bg-[#1a3d2b] transition-colors text-xs font-medium">
                    Assign Driver
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <button onClick={() => setShowCreateModal(true)} className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-emerald-400 hover:bg-emerald-50 transition-all text-gray-500 hover:text-emerald-700 font-medium text-sm">
            + Create New Route
          </button>
        </div>

        {showCreateModal && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowCreateModal(false)}>
              <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-xl" onClick={e => e.stopPropagation()}>
                 <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-900">Create New Route</h2>
                    <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                 </div>
                 <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Route Name</label>
                      <input type="text" value={newRouteName} onChange={e => setNewRouteName(e.target.value)} placeholder="E.g. Central Business District" className="w-full text-sm border-gray-200 border rounded-lg px-3 py-2 outline-none text-gray-900 bg-white" />
                    </div>
                    <button onClick={handleCreateRoute} className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">Create Route</button>
                 </div>
              </div>
           </div>
        )}

        </div>
      </div>
    </div>
  );
}

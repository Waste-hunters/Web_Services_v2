'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function DriversPage() {
  const [selectedDriver, setSelectedDriver] = useState<number | null>(null);

  const drivers = [
    {
      id: 1, name: 'Jean Mugabo', truck: 'RW-001-A', status: 'available',
      phone: '+250 788 123 456', email: 'jean.mugabo@greeniq.rw',
      totalCollections: 247, rating: 4.8, currentLoad: '0%',
      location: 'Kigali North', experience: '5 years',
    },
    {
      id: 2, name: 'Marie Uwase', truck: 'RW-002-B', status: 'on-route',
      phone: '+250 788 234 567', email: 'marie.uwase@greeniq.rw',
      totalCollections: 198, rating: 4.6, currentLoad: '65%',
      location: 'Nyabugogo Station', experience: '3 years',
    },
    {
      id: 3, name: 'Patrick Nkusi', truck: 'RW-003-C', status: 'available',
      phone: '+250 788 345 678', email: 'patrick.nkusi@greeniq.rw',
      totalCollections: 312, rating: 4.9, currentLoad: '0%',
      location: 'Kigali South', experience: '7 years',
    },
    {
      id: 4, name: 'Grace Mukamana', truck: 'RW-004-D', status: 'maintenance',
      phone: '+250 788 456 789', email: 'grace.mukamana@greeniq.rw',
      totalCollections: 156, rating: 4.5, currentLoad: '0%',
      location: 'Maintenance Bay', experience: '2 years',
    },
    {
      id: 5, name: 'Eric Habimana', truck: 'RW-005-E', status: 'available',
      phone: '+250 788 567 890', email: 'eric.habimana@greeniq.rw',
      totalCollections: 289, rating: 4.7, currentLoad: '0%',
      location: 'Kigali East', experience: '6 years',
    },
  ];

  const statusStyle = (status: string) => {
    if (status === 'available') return 'bg-emerald-50 text-emerald-700';
    if (status === 'on-route') return 'bg-blue-50 text-blue-700';
    return 'bg-gray-100 text-gray-500';
  };

  const availableCount = drivers.filter((d) => d.status === 'available').length;
  const onRouteCount = drivers.filter((d) => d.status === 'on-route').length;

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="company" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Driver Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your fleet drivers and their assignments</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <StatsCard title="Total Drivers" value={drivers.length.toString()} change="+1" positive={true} />
          <StatsCard title="Available" value={availableCount.toString()} change="0" positive={true} />
          <StatsCard title="On Route" value={onRouteCount.toString()} change="+1" positive={true} />
          <StatsCard title="Avg Rating" value="4.7" change="+0.2" positive={true} />
        </div>

        {/* Driver cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {drivers.map((driver) => (
            <div
              key={driver.id}
              onClick={() => setSelectedDriver(driver.id)}
              className={`bg-white rounded-xl border-2 p-6 cursor-pointer transition-all shadow-sm ${
                selectedDriver === driver.id ? 'border-emerald-500' : 'border-gray-100 hover:border-emerald-200'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold text-sm">
                    {driver.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{driver.name}</h3>
                    <p className="text-xs text-gray-500">{driver.truck}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{driver.rating} rating · {driver.totalCollections} collections</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(driver.status)}`}>
                  {driver.status}
                </span>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Phone</p>
                  <p className="font-medium text-gray-800">{driver.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Experience</p>
                  <p className="font-medium text-gray-800">{driver.experience}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Location</p>
                  <p className="font-medium text-gray-800">{driver.location}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Email</p>
                  <p className="font-medium text-gray-800 truncate">{driver.email}</p>
                </div>
              </div>

              {/* Load bar */}
              {driver.status === 'on-route' && (
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Current Load</span>
                    <span>{driver.currentLoad}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: driver.currentLoad }} />
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <button className="flex-1 py-2 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-700">
                  View History
                </button>
                <button className="flex-1 py-2 px-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
                  Assign Task
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add driver */}
        <div className="mt-5">
          <button className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-emerald-400 hover:bg-emerald-50 transition-all text-gray-500 hover:text-emerald-700 font-medium text-sm">
            + Add New Driver
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}

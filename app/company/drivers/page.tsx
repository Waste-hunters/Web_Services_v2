'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function DriversPage() {
  const [selectedDriver, setSelectedDriver] = useState<number | null>(null);

  const drivers = [
    { 
      id: 1, 
      name: 'Jean Mugabo', 
      truck: 'RW-001-A', 
      status: 'available', 
      phone: '+250 788 123 456',
      email: 'jean.mugabo@greeniq.rw',
      totalCollections: 247,
      rating: 4.8,
      currentLoad: '0%',
      location: 'Kigali North',
      experience: '5 years'
    },
    { 
      id: 2, 
      name: 'Marie Uwase', 
      truck: 'RW-002-B', 
      status: 'on-route', 
      phone: '+250 788 234 567',
      email: 'marie.uwase@greeniq.rw',
      totalCollections: 198,
      rating: 4.6,
      currentLoad: '65%',
      location: 'Nyabugogo Station',
      experience: '3 years'
    },
    { 
      id: 3, 
      name: 'Patrick Nkusi', 
      truck: 'RW-003-C', 
      status: 'available', 
      phone: '+250 788 345 678',
      email: 'patrick.nkusi@greeniq.rw',
      totalCollections: 312,
      rating: 4.9,
      currentLoad: '0%',
      location: 'Kigali South',
      experience: '7 years'
    },
    { 
      id: 4, 
      name: 'Grace Mukamana', 
      truck: 'RW-004-D', 
      status: 'maintenance', 
      phone: '+250 788 456 789',
      email: 'grace.mukamana@greeniq.rw',
      totalCollections: 156,
      rating: 4.5,
      currentLoad: '0%',
      location: 'Maintenance Bay',
      experience: '2 years'
    },
    { 
      id: 5, 
      name: 'Eric Habimana', 
      truck: 'RW-005-E', 
      status: 'available', 
      phone: '+250 788 567 890',
      email: 'eric.habimana@greeniq.rw',
      totalCollections: 289,
      rating: 4.7,
      currentLoad: '0%',
      location: 'Kigali East',
      experience: '6 years'
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-700';
      case 'on-route': return 'bg-blue-100 text-blue-700';
      case 'maintenance': return 'bg-gray-100 text-gray-700';
      case 'off-duty': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const availableDrivers = drivers.filter(d => d.status === 'available').length;
  const onRouteDrivers = drivers.filter(d => d.status === 'on-route').length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="company" />
      
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Driver Management</h1>
          <p className="text-gray-600">Manage your fleet drivers and their assignments</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Drivers"
            value={drivers.length.toString()}
            change="+1"
            positive={true}
            icon="👥"
          />
          <StatsCard
            title="Available"
            value={availableDrivers.toString()}
            change="0"
            positive={true}
            icon="✅"
          />
          <StatsCard
            title="On Route"
            value={onRouteDrivers.toString()}
            change="+1"
            positive={true}
            icon="🚛"
          />
          <StatsCard
            title="Avg Rating"
            value="4.7"
            change="+0.2"
            positive={true}
            icon="⭐"
          />
        </div>

        {/* Drivers Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {drivers.map((driver) => (
            <div
              key={driver.id}
              className={`bg-white rounded-xl p-6 shadow-sm border-2 transition-all cursor-pointer ${
                selectedDriver === driver.id ? 'border-green-500' : 'border-gray-100 hover:border-green-300'
              }`}
              onClick={() => setSelectedDriver(driver.id)}
            >
              {/* Driver Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-2xl font-bold text-green-700">
                    {driver.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{driver.name}</h3>
                    <p className="text-sm text-gray-600">Truck: {driver.truck}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-yellow-500">⭐</span>
                      <span className="text-sm font-semibold text-gray-900">{driver.rating}</span>
                      <span className="text-xs text-gray-500">({driver.totalCollections} collections)</span>
                    </div>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(driver.status)}`}>
                  {driver.status}
                </span>
              </div>

              {/* Driver Details */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Phone</p>
                  <p className="text-sm font-medium text-gray-900">{driver.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Experience</p>
                  <p className="text-sm font-medium text-gray-900">{driver.experience}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Current Location</p>
                  <p className="text-sm font-medium text-gray-900">{driver.location}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Email</p>
                  <p className="text-sm font-medium text-gray-900 truncate">{driver.email}</p>
                </div>
              </div>

              {/* Load Progress */}
              {driver.status === 'on-route' && (
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Current Load</span>
                    <span>{driver.currentLoad}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: driver.currentLoad }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button className="flex-1 py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                  View History
                </button>
                <button className="flex-1 py-2 px-4 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors text-sm font-medium">
                  Assign Task
                </button>
                <button className="py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                  📞
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Driver Button */}
        <div className="mt-6">
          <button className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all text-gray-600 hover:text-green-700 font-medium">
            + Add New Driver
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function CollectionsPage() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const collections = [
    { id: 'COL-001', location: 'Kimironko Market', driver: 'Jean Mugabo', truck: 'RW-001-A', status: 'completed', waste: '3.8t', date: '2026-04-20', time: '08:30 AM' },
    { id: 'COL-002', location: 'Nyabugogo Station', driver: 'Marie Uwase', truck: 'RW-002-B', status: 'in-progress', waste: '2.1t', date: '2026-04-20', time: '09:15 AM' },
    { id: 'COL-003', location: 'Gikondo Industrial', driver: 'Patrick Nkusi', truck: 'RW-003-C', status: 'pending', waste: '4.2t', date: '2026-04-20', time: '10:00 AM' },
    { id: 'COL-004', location: 'Remera Sector', driver: 'Eric Habimana', truck: 'RW-005-E', status: 'completed', waste: '1.9t', date: '2026-04-20', time: '07:45 AM' },
    { id: 'COL-005', location: 'Kacyiru Office', driver: 'Jean Mugabo', truck: 'RW-001-A', status: 'completed', waste: '1.2t', date: '2026-04-20', time: '11:30 AM' },
    { id: 'COL-006', location: 'Kimironko Market', driver: 'Patrick Nkusi', truck: 'RW-003-C', status: 'scheduled', waste: '3.5t', date: '2026-04-20', time: '02:00 PM' },
    { id: 'COL-007', location: 'Nyabugogo Station', driver: 'Marie Uwase', truck: 'RW-002-B', status: 'in-progress', waste: '3.1t', date: '2026-04-20', time: '12:45 PM' },
    { id: 'COL-008', location: 'Gikondo Industrial', driver: 'Eric Habimana', truck: 'RW-005-E', status: 'pending', waste: '4.0t', date: '2026-04-20', time: '03:30 PM' },
  ];

  const filteredCollections = collections.filter(col => {
    const matchesStatus = filterStatus === 'all' || col.status === filterStatus;
    const matchesSearch = col.location.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          col.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          col.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'in-progress': return 'bg-blue-100 text-blue-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'scheduled': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="company" />
      
      <div className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Collections Management</h1>
          <p className="text-gray-600">Track and manage all waste collection activities</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Collections"
            value="8"
            change="+2"
            positive={true}
            icon="📦"
          />
          <StatsCard
            title="Completed"
            value="3"
            change="+1"
            positive={true}
            icon="✅"
          />
          <StatsCard
            title="In Progress"
            value="2"
            change="0"
            positive={true}
            icon="🚛"
          />
          <StatsCard
            title="Pending"
            value="3"
            change="+1"
            positive={false}
            icon="⏳"
          />
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by location, driver, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'all' ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('completed')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'completed' ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Completed
              </button>
              <button
                onClick={() => setFilterStatus('in-progress')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'in-progress' ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                In Progress
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'pending' ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Pending
              </button>
            </div>
          </div>
        </div>

        {/* Collections Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">ID</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Location</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Driver</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Truck</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Waste</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Time</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCollections.map((collection) => (
                  <tr key={collection.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{collection.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{collection.location}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{collection.driver}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{collection.truck}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{collection.waste}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{collection.time}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(collection.status)}`}>
                        {collection.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-green-700 hover:text-green-800 text-sm font-medium">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

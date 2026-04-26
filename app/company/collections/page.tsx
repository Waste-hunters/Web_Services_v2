'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search } from 'lucide-react';

export default function CollectionsPage() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const collections = [
    { id: 'COL-001', location: 'Kimironko Market', driver: 'Jean Mugabo', truck: 'RW-001-A', status: 'completed', waste: '3.8t', time: '08:30 AM' },
    { id: 'COL-002', location: 'Nyabugogo Station', driver: 'Marie Uwase', truck: 'RW-002-B', status: 'in-progress', waste: '2.1t', time: '09:15 AM' },
    { id: 'COL-003', location: 'Gikondo Industrial', driver: 'Patrick Nkusi', truck: 'RW-003-C', status: 'pending', waste: '4.2t', time: '10:00 AM' },
    { id: 'COL-004', location: 'Remera Sector', driver: 'Eric Habimana', truck: 'RW-005-E', status: 'completed', waste: '1.9t', time: '07:45 AM' },
    { id: 'COL-005', location: 'Kacyiru Office', driver: 'Jean Mugabo', truck: 'RW-001-A', status: 'completed', waste: '1.2t', time: '11:30 AM' },
    { id: 'COL-006', location: 'Kimironko Market', driver: 'Patrick Nkusi', truck: 'RW-003-C', status: 'scheduled', waste: '3.5t', time: '02:00 PM' },
    { id: 'COL-007', location: 'Nyabugogo Station', driver: 'Marie Uwase', truck: 'RW-002-B', status: 'in-progress', waste: '3.1t', time: '12:45 PM' },
    { id: 'COL-008', location: 'Gikondo Industrial', driver: 'Eric Habimana', truck: 'RW-005-E', status: 'pending', waste: '4.0t', time: '03:30 PM' },
  ];

  const filteredCollections = collections.filter((col) => {
    const matchesStatus = filterStatus === 'all' || col.status === filterStatus;
    const matchesSearch =
      col.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      col.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
      col.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const statusStyle = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-50 text-emerald-700';
      case 'in-progress': return 'bg-blue-50 text-blue-700';
      case 'pending': return 'bg-yellow-50 text-yellow-700';
      case 'scheduled': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const filters = ['all', 'completed', 'in-progress', 'pending', 'scheduled'];

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="company" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Collections Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track and manage all waste collection activities</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <StatsCard title="Total Collections" value="8" change="+2" positive={true} />
          <StatsCard title="Completed" value="3" change="+1" positive={true} />
          <StatsCard title="In Progress" value="2" change="0" positive={true} />
          <StatsCard title="Pending" value="3" change="+1" positive={false} />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by location, driver, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterStatus(f)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                    filterStatus === f
                      ? 'bg-[#0d2b1e] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['ID', 'Location', 'Driver', 'Truck', 'Waste', 'Time', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredCollections.map((col) => (
                  <tr key={col.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium text-gray-900">{col.id}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-700">{col.location}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-700">{col.driver}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{col.truck}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-gray-900">{col.waste}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{col.time}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(col.status)}`}>
                        {col.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
                        View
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
    </div>
  );
}

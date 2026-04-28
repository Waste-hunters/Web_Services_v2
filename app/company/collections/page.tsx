'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search } from 'lucide-react';

interface Collection {
  _id: string;
  sector: string;
  driverId: { fullName: string; truckPlate: string } | null;
  status: string;
  estimatedWeight: number;
  scheduledDate: string;
}

export default function CollectionsPage() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [collections, setCollections] = useState<Collection[]>([]);
  const [stats, setStats] = useState({ pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        const token = localStorage.getItem('greeniq_token');
        if (!token || token.startsWith('demo_')) {
          // Demo data
          setCollections([
            { _id: '1', sector: 'Kimironko', driverId: { fullName: 'Jean Mugabo', truckPlate: 'RW-001-A' }, status: 'completed', estimatedWeight: 3.8, scheduledDate: '2026-04-20T08:30:00Z' },
            { _id: '2', sector: 'Nyabugogo', driverId: { fullName: 'Marie Uwase', truckPlate: 'RW-002-B' }, status: 'in_progress', estimatedWeight: 2.1, scheduledDate: '2026-04-20T09:15:00Z' },
            { _id: '3', sector: 'Gikondo', driverId: null, status: 'assigned_to_company', estimatedWeight: 4.2, scheduledDate: '2026-04-20T10:00:00Z' },
            { _id: '4', sector: 'Remera', driverId: { fullName: 'Eric Habimana', truckPlate: 'RW-005-E' }, status: 'completed', estimatedWeight: 1.9, scheduledDate: '2026-04-20T07:45:00Z' },
            { _id: '5', sector: 'Kacyiru', driverId: { fullName: 'Jean Mugabo', truckPlate: 'RW-001-A' }, status: 'completed', estimatedWeight: 1.2, scheduledDate: '2026-04-20T11:30:00Z' },
          ]);
          setStats({ pending: 1, inProgress: 1, completed: 3 });
          return;
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/collections/company`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setCollections(data.collections);
          setStats(data.stats);
        }
      } catch {
        setCollections([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCollections();
  }, []);

  const statusMap: Record<string, string> = {
    'completed': 'completed',
    'in_progress': 'in-progress',
    'assigned_to_company': 'pending',
    'assigned_to_driver': 'scheduled',
    'cancelled': 'cancelled'
  };

  const displayCollections = collections.map(c => ({
    id: c._id.slice(-6).toUpperCase(),
    location: c.sector,
    driver: c.driverId?.fullName || 'Unassigned',
    truck: c.driverId?.truckPlate || 'N/A',
    status: statusMap[c.status] || c.status,
    waste: `${c.estimatedWeight}t`,
    time: new Date(c.scheduledDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }));

  const filteredCollections = displayCollections.filter((col) => {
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
          <StatsCard title="Total Collections" value={loading ? '...' : collections.length.toString()} change="+2" positive={true} />
          <StatsCard title="Completed" value={loading ? '...' : stats.completed.toString()} change="+1" positive={true} />
          <StatsCard title="In Progress" value={loading ? '...' : stats.inProgress.toString()} change="0" positive={true} />
          <StatsCard title="Pending" value={loading ? '...' : stats.pending.toString()} change="+1" positive={false} />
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
                {loading ? (
                  <tr><td colSpan={8} className="px-5 py-8 text-center text-sm text-gray-400">Loading collections...</td></tr>
                ) : filteredCollections.map((col) => (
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

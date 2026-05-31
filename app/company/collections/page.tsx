'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, X } from 'lucide-react';
import { getCompanyCollections, getCollectionDetails, updateCollectionStatus, cancelCollection, type WasteCollection } from '@/lib/api';

interface Collection {
  _id: string;
  sector: string;
  driverId: { fullName: string; truckPlate: string } | null;
  status: string;
  estimatedWeight: number;
  scheduledDate: string;
  wasteType: string;
  priority: string;
  notes: string;
}

export default function CollectionsPage() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [collections, setCollections] = useState<Collection[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const statusMap: Record<string, string> = {
        'all': '',
        'completed': 'completed',
        'in-progress': 'in_progress',
        'pending': 'assigned_to_company',
        'scheduled': 'assigned_to_driver'
      };

      const result = await getCompanyCollections(token, statusMap[filterStatus], page, 20);
      setCollections(result.collections);
      setStats({
        total: result.total,
        pending: result.stats.pending,
        inProgress: result.stats.inProgress,
        completed: result.stats.completed
      });
    } catch (error) {
      console.error('Error fetching collections:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, [page, filterStatus]);

  const statusMap: Record<string, string> = {
    'completed': 'completed',
    'in_progress': 'in-progress',
    'assigned_to_company': 'pending',
    'assigned_to_driver': 'scheduled',
    'cancelled': 'cancelled'
  };

  const displayCollections = collections.map(c => ({
    id: c._id,
    location: c.sector,
    driver: c.driverId?.fullName || 'Unassigned',
    truck: c.driverId?.truckPlate || 'N/A',
    status: statusMap[c.status] || c.status,
    waste: `${c.estimatedWeight}t`,
    time: new Date(c.scheduledDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    original: c
  }));

  const filteredCollections = displayCollections.filter((col) => {
    const matchesStatus = filterStatus === 'all' || col.status === filterStatus;
    const matchesSearch =
      col.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      col.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
      col.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleViewDetails = (collection: Collection) => {
    setSelectedCollection(collection);
    setShowDetailModal(true);
  };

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
          <StatsCard title="Total Collections" value={loading ? '...' : stats.total.toString()} change="+2" positive={true} />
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
                    <td className="px-5 py-3.5 text-sm font-medium text-gray-900">{col.id.slice(-6).toUpperCase()}</td>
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
                      <button onClick={() => handleViewDetails(col.original)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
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

      {/* Detail Modal */}
      {showDetailModal && selectedCollection && (
        <CollectionDetailModal 
          collection={selectedCollection} 
          onClose={() => setShowDetailModal(false)} 
          onUpdate={fetchCollections}
        />
      )}
    </div>
  );
}

function CollectionDetailModal({ collection, onClose, onUpdate }: { collection: Collection; onClose: () => void; onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await updateCollectionStatus(token, collection._id, newStatus);
      onUpdate();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this collection?')) return;
    
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await cancelCollection(token, collection._id, 'Cancelled by company');
      onUpdate();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to cancel collection');
    } finally {
      setLoading(false);
    }
  };

  const statusStyle = (status: string) => {
    const map: Record<string, string> = {
      'completed': 'bg-emerald-50 text-emerald-700',
      'in_progress': 'bg-blue-50 text-blue-700',
      'assigned_to_company': 'bg-yellow-50 text-yellow-700',
      'assigned_to_driver': 'bg-gray-100 text-gray-600',
      'cancelled': 'bg-rose-50 text-rose-700'
    };
    return map[status] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">Collection Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-6">
          {error && <div className="p-3 bg-red-50 rounded-lg text-xs text-red-600">{error}</div>}

          {/* Header Info */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 mb-1">Collection ID</p>
              <p className="text-lg font-bold text-gray-900">{collection._id.slice(-8).toUpperCase()}</p>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize ${statusStyle(collection.status)}`}>
              {collection.status.replace('_', ' ')}
            </span>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Location</p>
              <p className="font-semibold text-gray-900">{collection.sector}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Scheduled Date</p>
              <p className="font-semibold text-gray-900">{new Date(collection.scheduledDate).toLocaleString()}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Estimated Weight</p>
              <p className="font-semibold text-gray-900">{collection.estimatedWeight}t</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Waste Type</p>
              <p className="font-semibold text-gray-900 capitalize">{collection.wasteType || 'Mixed'}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Driver</p>
              <p className="font-semibold text-gray-900">{collection.driverId?.fullName || 'Not assigned'}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Truck</p>
              <p className="font-semibold text-gray-900">{collection.driverId?.truckPlate || 'N/A'}</p>
            </div>
          </div>

          {/* Notes */}
          {collection.notes && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-2">Notes</p>
              <p className="text-sm text-gray-700">{collection.notes}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            {collection.status === 'assigned_to_company' && (
              <button 
                onClick={() => handleStatusUpdate('in_progress')} 
                disabled={loading}
                className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Start Collection'}
              </button>
            )}
            {collection.status === 'in_progress' && (
              <button 
                onClick={() => handleStatusUpdate('completed')} 
                disabled={loading}
                className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Mark as Completed'}
              </button>
            )}
            {(collection.status === 'assigned_to_company' || collection.status === 'assigned_to_driver') && (
              <button 
                onClick={handleCancel} 
                disabled={loading}
                className="flex-1 py-2.5 border border-rose-200 text-rose-600 rounded-lg text-sm font-medium hover:bg-rose-50 disabled:opacity-50"
              >
                {loading ? 'Cancelling...' : 'Cancel Collection'}
              </button>
            )}
            <button 
              onClick={onClose} 
              className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

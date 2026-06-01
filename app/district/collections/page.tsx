'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, Filter, Eye, Calendar, MapPin, Building2, User, Truck } from 'lucide-react';
import { getDistrictCollections } from '@/lib/api';
import type { WasteCollection } from '@/lib/api';

export default function DistrictCollectionsPage() {
  const [collections, setCollections] = useState<WasteCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedCollection, setSelectedCollection] = useState<WasteCollection | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const status = filterStatus !== 'all' ? filterStatus : undefined;
      const data = await getDistrictCollections(token, 'Kigali', status, page, 20);
      setCollections(data.collections);
      setTotal(data.total);
    } catch (error) {
      console.error('Error fetching collections:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, [page, filterStatus]);

  const filtered = collections.filter(c =>
    c.sector.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.companyId?.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.driverId?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusStyle = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-50 text-yellow-700',
      assigned_to_company: 'bg-blue-50 text-blue-700',
      assigned_to_driver: 'bg-indigo-50 text-indigo-700',
      in_progress: 'bg-purple-50 text-purple-700',
      completed: 'bg-emerald-50 text-emerald-700',
      cancelled: 'bg-rose-50 text-rose-700',
    };
    return styles[status] || 'bg-gray-50 text-gray-700';
  };

  const statusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Pending',
      assigned_to_company: 'Assigned to Company',
      assigned_to_driver: 'Assigned to Driver',
      in_progress: 'In Progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    return labels[status] || status;
  };

  const priorityStyle = (priority: string) => {
    const styles: Record<string, string> = {
      low: 'bg-gray-50 text-gray-600',
      normal: 'bg-blue-50 text-blue-600',
      high: 'bg-orange-50 text-orange-600',
      urgent: 'bg-rose-50 text-rose-600',
    };
    return styles[priority] || 'bg-gray-50 text-gray-600';
  };

  const stats = {
    total: collections.length,
    pending: collections.filter(c => c.status === 'pending').length,
    inProgress: collections.filter(c => c.status === 'in_progress').length,
    completed: collections.filter(c => c.status === 'completed').length,
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Waste Collections</h1>
              <p className="text-sm text-gray-500 mt-0.5">Track pickups for payers who paid for waste collection in your sector</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Collections" value={stats.total.toString()} change={`${total} all-time`} positive={true} />
            <StatsCard title="Pending" value={stats.pending.toString()} change="Needs assignment" positive={false} />
            <StatsCard title="In Progress" value={stats.inProgress.toString()} change="Active now" positive={true} />
            <StatsCard title="Completed" value={stats.completed.toString()} change="This period" positive={true} />
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search by sector, company, or driver..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="assigned_to_company">Assigned to Company</option>
                <option value="assigned_to_driver">Assigned to Driver</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 mt-4">Loading collections...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No collections found</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['Sector', 'Company', 'Driver', 'Weight', 'Priority', 'Status', 'Scheduled', 'Actions'].map(h => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map(collection => (
                      <tr key={collection._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-semibold text-gray-900">{collection.sector}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-700">{collection.companyId?.companyName || 'Unassigned'}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            {collection.driverId ? (
                              <>
                                <User className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-700">{collection.driverId.fullName}</span>
                              </>
                            ) : (
                              <span className="text-sm text-gray-400">Not assigned</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-700">
                          {collection.actualWeight || collection.estimatedWeight} kg
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${priorityStyle(collection.priority)}`}>
                            {collection.priority}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle(collection.status)}`}>
                            {statusLabel(collection.status)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-500">
                          {new Date(collection.scheduledDate).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3.5">
                          <button onClick={() => setSelectedCollection(collection)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination */}
          {total > 20 && (
            <div className="flex justify-center gap-2 mt-6">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                Previous
              </button>
              <span className="px-4 py-2 text-sm text-gray-700">Page {page} of {Math.ceil(total / 20)}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 20)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                Next
              </button>
            </div>
          )}

          {/* Detail Modal */}
          {selectedCollection && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedCollection(null)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white">
                  <h2 className="text-lg font-bold text-gray-900">Collection Details</h2>
                  <button onClick={() => setSelectedCollection(null)} className="text-gray-400 hover:text-gray-600">×</button>
                </div>
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Sector</p>
                      <p className="font-semibold text-gray-900">{selectedCollection.sector}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Status</p>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle(selectedCollection.status)}`}>
                        {statusLabel(selectedCollection.status)}
                      </span>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Company</p>
                      <p className="font-semibold text-gray-900">{selectedCollection.companyId?.companyName || 'Not assigned'}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Driver</p>
                      <p className="font-semibold text-gray-900">{selectedCollection.driverId?.fullName || 'Not assigned'}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Estimated Weight</p>
                      <p className="font-semibold text-gray-900">{selectedCollection.estimatedWeight} kg</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Actual Weight</p>
                      <p className="font-semibold text-gray-900">{selectedCollection.actualWeight || 'N/A'} kg</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Priority</p>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${priorityStyle(selectedCollection.priority)}`}>
                        {selectedCollection.priority}
                          </span>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Bins</p>
                      <p className="font-semibold text-gray-900">{selectedCollection.binIds.length} bins</p>
                    </div>
                  </div>

                  {selectedCollection.notes && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-xs text-blue-600 font-semibold mb-1">Notes</p>
                      <p className="text-sm text-blue-900">{selectedCollection.notes}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 mb-1">Scheduled</p>
                      <p className="font-medium text-gray-900">{new Date(selectedCollection.scheduledDate).toLocaleString()}</p>
                    </div>
                    {selectedCollection.startedAt && (
                      <div>
                        <p className="text-gray-500 mb-1">Started</p>
                        <p className="font-medium text-gray-900">{new Date(selectedCollection.startedAt).toLocaleString()}</p>
                      </div>
                    )}
                    {selectedCollection.completedAt && (
                      <div>
                        <p className="text-gray-500 mb-1">Completed</p>
                        <p className="font-medium text-gray-900">{new Date(selectedCollection.completedAt).toLocaleString()}</p>
                      </div>
                    )}
                  </div>

                  <button onClick={() => setSelectedCollection(null)} className="w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

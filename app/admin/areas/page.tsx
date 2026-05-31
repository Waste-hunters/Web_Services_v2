'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, X, Plus, MapPin, Edit2, Trash2 } from 'lucide-react';
import { getAllBinAreas, createBinArea, updateBinArea, deleteBinArea } from '@/lib/api';
import type { BinArea } from '@/lib/api';

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<BinArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editArea, setEditArea] = useState<BinArea | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchAreas = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastenet_token');
      if (!token) return;

      const params: any = { page, limit: 20 };
      if (filterDistrict !== 'all') params.district = filterDistrict;

      const data = await getAllBinAreas(token, params);
      setAreas(data.binAreas);
      setTotal(data.total);
    } catch (error) {
      console.error('Error fetching areas:', error);
      alert('Failed to load bin areas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, [page, filterDistrict]);

  const filtered = areas.filter(a =>
    a.areaName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.sector.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      const token = localStorage.getItem('wastenet_token');
      if (!token) return;

      await createBinArea(token, {
        areaName: formData.get('areaName') as string,
        district: formData.get('district') as string,
        sector: formData.get('sector') as string,
        description: formData.get('description') as string,
      });

      alert('Bin area created successfully!');
      setShowAddModal(false);
      fetchAreas();
    } catch (error: any) {
      alert('Error: ' + error.message);
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editArea) return;

    const formData = new FormData(e.currentTarget);
    
    try {
      const token = localStorage.getItem('wastenet_token');
      if (!token) return;

      await updateBinArea(token, editArea._id, {
        areaName: formData.get('areaName') as string,
        description: formData.get('description') as string,
        isActive: formData.get('isActive') === 'true',
      });

      alert('Bin area updated successfully!');
      setEditArea(null);
      fetchAreas();
    } catch (error: any) {
      alert('Error: ' + error.message);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const token = localStorage.getItem('wastenet_token');
      if (!token) return;

      await deleteBinArea(token, id);
      alert('Bin area deleted successfully!');
      fetchAreas();
    } catch (error: any) {
      alert('Error: ' + error.message);
    }
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="admin" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Bin Area Management</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage bin collection areas and zones</p>
            </div>
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-[#0d2b1e] text-white rounded-lg text-sm font-medium hover:bg-[#1a3d2b] transition-colors">
              <Plus className="w-4 h-4" /> Add Bin Area
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Areas" value={total.toString()} change="+3" positive={true} />
            <StatsCard title="Active Areas" value={areas.filter(a => a.isActive).length.toString()} change="+2" positive={true} />
            <StatsCard title="Districts" value={[...new Set(areas.map(a => a.district))].length.toString()} change="0" positive={true} />
            <StatsCard title="Sectors" value={[...new Set(areas.map(a => a.sector))].length.toString()} change="+1" positive={true} />
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search by area name or sector..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <select value={filterDistrict} onChange={e => setFilterDistrict(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="all">All Districts</option>
                <option value="Kigali">Kigali</option>
                <option value="Musanze">Musanze</option>
                <option value="Rubavu">Rubavu</option>
              </select>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 mt-4">Loading bin areas...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No bin areas found</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['Area Name', 'District', 'Sector', 'Description', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map(area => (
                      <tr key={area._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
                              <MapPin className="w-4 h-4" />
                            </div>
                            <p className="text-sm font-semibold text-gray-900">{area.areaName}</p>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-700">{area.district}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-700">{area.sector}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-500 max-w-xs truncate">{area.description || 'No description'}</td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${area.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                            {area.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex gap-2">
                            <button onClick={() => setEditArea(area)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center gap-1">
                              <Edit2 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button onClick={() => handleDelete(area._id, area.areaName)} className="text-rose-600 hover:text-rose-700 text-sm font-medium flex items-center gap-1">
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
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
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                Previous
              </button>
              <span className="px-4 py-2 text-sm text-gray-700">Page {page} of {Math.ceil(total / 20)}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 20)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                Next
              </button>
            </div>
          )}

          {/* Add Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-gray-900">Add New Bin Area</h3>
                  <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={handleCreate} className="p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Area Name</label>
                    <input name="areaName" required placeholder="e.g., Kimironko Zone A" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">District</label>
                    <select name="district" required className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                      <option value="">Select District</option>
                      <option value="Kigali">Kigali</option>
                      <option value="Musanze">Musanze</option>
                      <option value="Rubavu">Rubavu</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sector</label>
                    <input name="sector" required placeholder="e.g., Kimironko" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description (Optional)</label>
                    <textarea name="description" rows={3} placeholder="Describe this bin area..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white resize-none"></textarea>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button type="submit" className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Create Area</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Modal */}
          {editArea && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setEditArea(null)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-gray-900">Edit Bin Area</h3>
                  <button onClick={() => setEditArea(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={handleUpdate} className="p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Area Name</label>
                    <input name="areaName" required defaultValue={editArea.areaName} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description</label>
                    <textarea name="description" rows={3} defaultValue={editArea.description} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white resize-none"></textarea>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Status</label>
                    <select name="isActive" defaultValue={editArea.isActive ? 'true' : 'false'} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setEditArea(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button type="submit" className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Update Area</button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, X, Plus, MapPin } from 'lucide-react';
import { getAllSectors, addSector, updateSector, deleteSector, type Sector } from '@/lib/api';

export default function RegionsPage() {
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const fetchSectors = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getAllSectors(token, 'Kigali');
      setSectors(result.sectors);
    } catch (error) {
      console.error('Error fetching sectors:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchSectors();
    });
    return () => {
      active = false;
    };
  }, [fetchSectors]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sector?')) return;

    try {
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await deleteSector(token, id);
      fetchSectors();
    } catch (error) {
      console.error('Error deleting sector:', error);
      alert('Failed to delete sector');
    }
  };

  const filtered = sectors.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCount = sectors.filter(s => s.isActive).length;

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Regions & Sectors</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage district sectors and boundaries</p>
            </div>
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-[#0d2b1e] text-white rounded-lg text-sm font-medium hover:bg-[#1a3d2b]">
              <Plus className="w-4 h-4" /> Add Sector
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <StatsCard title="Total Sectors" value={loading ? '...' : sectors.length.toString()} change="+1" positive={true} />
            <StatsCard title="Active" value={loading ? '...' : activeCount.toString()} change="0" positive={true} />
            <StatsCard title="District" value="Kigali" change="" positive={true} />
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Search sectors..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Sector Name', 'District', 'Description', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-gray-400">Loading sectors...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-gray-400">No sectors found</td></tr>
                  ) : filtered.map(sector => (
                    <tr key={sector._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-emerald-600" />
                          <span className="text-sm font-semibold text-gray-900">{sector.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-700">{sector.district}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-600 max-w-xs truncate">{sector.description || 'N/A'}</td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${sector.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                          {sector.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          <button onClick={() => { setSelectedSector(sector); setShowDetailModal(true); }} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">View</button>
                          <button onClick={() => handleDelete(sector._id)} className="text-rose-600 hover:text-rose-700 text-sm font-medium">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {showAddModal && <AddSectorModal onClose={() => setShowAddModal(false)} onSuccess={fetchSectors} />}
          {showDetailModal && selectedSector && (
            <SectorDetailModal sector={selectedSector} onClose={() => setShowDetailModal(false)} onUpdate={fetchSectors} />
          )}

        </div>
      </div>
    </div>
  );
}

function AddSectorModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    district: 'Kigali',
    description: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await addSector(token, formData);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add sector');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Add New Sector</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 bg-red-50 rounded-lg text-xs text-red-600">{error}</div>}

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sector Name</label>
            <input 
              value={formData.name}
              onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
              placeholder="Kimironko"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">District</label>
            <input 
              value={formData.district}
              onChange={e => setFormData(prev => ({ ...prev, district: e.target.value }))}
              required
              placeholder="Kigali"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description (Optional)</label>
            <textarea 
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              placeholder="Sector description..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50">
              {loading ? 'Adding...' : 'Add Sector'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SectorDetailModal({ sector, onClose, onUpdate }: { sector: Sector; onClose: () => void; onUpdate: () => void }) {
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: sector.name,
    description: sector.description || ''
  });

  const handleUpdate = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await updateSector(token, sector._id, formData);
      onUpdate();
      setEditing(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update sector');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">Sector Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-6">
          {error && <div className="p-3 bg-red-50 rounded-lg text-xs text-red-600">{error}</div>}

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 mb-1">Sector ID</p>
              <p className="text-lg font-bold text-gray-900">{sector._id.slice(-8).toUpperCase()}</p>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${sector.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
              {sector.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sector Name</label>
                <input value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description</label>
                <textarea value={formData.description} onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white resize-none" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Sector Name</p>
                <p className="font-semibold text-gray-900">{sector.name}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">District</p>
                <p className="font-semibold text-gray-900">{sector.district}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 col-span-2">
                <p className="text-xs text-gray-500 mb-1">Description</p>
                <p className="font-semibold text-gray-900">{sector.description || 'No description'}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            {editing ? (
              <>
                <button onClick={() => setEditing(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={handleUpdate} disabled={loading} className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <>
                <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Close</button>
                <button onClick={() => setEditing(true)} className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Edit Sector</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

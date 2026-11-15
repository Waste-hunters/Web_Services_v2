'use client';

import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import { Search, X, Calendar, AlertCircle } from 'lucide-react';
import { getAllSectors, getAvailableCompanies, assignCompanyToSector, type Sector, type Company } from '@/lib/api';

export default function AssignCompanyPage() {
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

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

  const handleSelectSector = async (sector: Sector) => {
    setSelectedSector(sector);
    setShowAssignModal(true);

    try {
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getAvailableCompanies(token);
      setCompanies(result.companies);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const filtered = sectors.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Assign Company to Sector</h1>
            <p className="text-sm text-gray-500 mt-0.5">Schedule waste collection for sectors</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Search sectors..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 mt-4">Loading sectors...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No sectors found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(sector => (
                <div key={sector._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:border-emerald-200 transition-colors">
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-gray-900">{sector.name}</h3>
                    <p className="text-xs text-gray-500 mt-1">{sector.district} District</p>
                  </div>

                  {sector.description && (
                    <p className="text-sm text-gray-600 mb-4">{sector.description}</p>
                  )}

                  <div className="flex items-center gap-2 mb-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${sector.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                      {sector.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <button 
                    onClick={() => handleSelectSector(sector)}
                    className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                  >
                    Assign Company
                  </button>
                </div>
              ))}
            </div>
          )}

          {showAssignModal && selectedSector && (
            <AssignModal 
              sector={selectedSector} 
              companies={companies}
              onClose={() => setShowAssignModal(false)} 
              onSuccess={() => {
                setShowAssignModal(false);
                fetchSectors();
              }}
            />
          )}

        </div>
      </div>
    </div>
  );
}

function AssignModal({ sector, companies, onClose, onSuccess }: { sector: Sector; companies: Company[]; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    companyId: '',
    scheduledDate: '',
    wasteType: 'mixed',
    priority: 'normal',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.companyId || !formData.scheduledDate) {
      setError('Please select a company and scheduled date');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await assignCompanyToSector(token, {
        sector: sector.name,
        companyId: formData.companyId,
        scheduledDate: formData.scheduledDate,
        wasteType: formData.wasteType,
        priority: formData.priority,
        notes: formData.notes
      });

      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to assign company');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Assign Company</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 bg-red-50 rounded-lg text-xs text-red-600">{error}</div>}

          <div className="bg-emerald-50 rounded-lg p-3">
            <p className="text-xs text-emerald-600 mb-1">Selected Sector</p>
            <p className="font-semibold text-emerald-900">{sector.name}</p>
            <p className="text-xs text-emerald-700">{sector.district} District</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Select Company</label>
            <select 
              value={formData.companyId} 
              onChange={e => setFormData(prev => ({ ...prev, companyId: e.target.value }))}
              required
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
            >
              <option value="">Choose a company...</option>
              {companies.map(company => (
                <option key={company._id} value={company._id}>
                  {company.companyName} - {company.wasteTypeHandled.join(', ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Scheduled Date & Time</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="datetime-local"
                value={formData.scheduledDate}
                onChange={e => setFormData(prev => ({ ...prev, scheduledDate: e.target.value }))}
                required
                className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Waste Type</label>
            <select 
              value={formData.wasteType} 
              onChange={e => setFormData(prev => ({ ...prev, wasteType: e.target.value }))}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
            >
              <option value="mixed">Mixed</option>
              <option value="biodegradable">Biodegradable</option>
              <option value="non_biodegradable">Non-Biodegradable</option>
              <option value="recyclable">Recyclable</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Priority</label>
            <select 
              value={formData.priority} 
              onChange={e => setFormData(prev => ({ ...prev, priority: e.target.value }))}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"
            >
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notes (Optional)</label>
            <textarea 
              value={formData.notes}
              onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              placeholder="Add any special instructions..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50">
              {loading ? 'Assigning...' : 'Assign Company'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

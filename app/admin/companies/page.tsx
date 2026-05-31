'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, X, Plus } from 'lucide-react';
import { getAllCompanies, getCompanyById, updateCompany, deactivateCompany, type Company, type CompanyStats } from '@/lib/api';

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('all');
  const [filterWasteType, setFilterWasteType] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedCompany, setSelectedCompany] = useState<{ company: Company; stats: CompanyStats } | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getAllCompanies(token, {
        district: filterDistrict !== 'all' ? filterDistrict : undefined,
        wasteType: filterWasteType !== 'all' ? filterWasteType : undefined,
        page,
        limit: 20
      });

      setCompanies(result.companies);
      setTotal(result.total);
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [page, filterDistrict, filterWasteType]);

  const handleViewDetails = async (companyId: string) => {
    try {
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getCompanyById(token, companyId);
      setSelectedCompany(result);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Error fetching company details:', error);
      alert('Failed to load company details');
    }
  };

  const handleDeactivate = async (companyId: string) => {
    if (!confirm('Are you sure you want to deactivate this company?')) return;

    try {
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await deactivateCompany(token, companyId);
      fetchCompanies();
    } catch (error) {
      console.error('Error deactivating company:', error);
      alert('Failed to deactivate company');
    }
  };

  const filtered = companies.filter(c => {
    const s = searchTerm.toLowerCase();
    return c.companyName.toLowerCase().includes(s) || c.email.toLowerCase().includes(s);
  });

  const activeCount = companies.filter(c => c.isVerified).length;
  const totalWasteTypes = new Set(companies.flatMap(c => c.wasteTypeHandled)).size;

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="admin" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Companies Management</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage waste collection companies</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Companies" value={loading ? '...' : total.toString()} change="+2" positive={true} />
            <StatsCard title="Active" value={loading ? '...' : activeCount.toString()} change="+1" positive={true} />
            <StatsCard title="Waste Types" value={loading ? '...' : totalWasteTypes.toString()} change="0" positive={true} />
            <StatsCard title="Districts" value={loading ? '...' : new Set(companies.map(c => c.companyAddress.district)).size.toString()} change="0" positive={true} />
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search by name or email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <select value={filterDistrict} onChange={e => setFilterDistrict(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="all">All Districts</option>
                <option value="Kigali">Kigali</option>
                <option value="Gasabo">Gasabo</option>
                <option value="Kicukiro">Kicukiro</option>
              </select>
              <select value={filterWasteType} onChange={e => setFilterWasteType(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="all">All Waste Types</option>
                <option value="biodegradable">Biodegradable</option>
                <option value="non_biodegradable">Non-Biodegradable</option>
                <option value="recyclable">Recyclable</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Company', 'Contact', 'Location', 'Waste Types', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-gray-400">Loading companies...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-gray-400">No companies found</td></tr>
                  ) : filtered.map(company => (
                    <tr key={company._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{company.companyName}</p>
                          <p className="text-xs text-gray-400">{company._id.slice(-8).toUpperCase()}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm text-gray-700">{company.email}</p>
                        <p className="text-xs text-gray-500">{company.phoneNumber}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm text-gray-700">{company.companyAddress.district}</p>
                        <p className="text-xs text-gray-500">{company.companyAddress.sector}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {company.wasteTypeHandled.slice(0, 2).map(type => (
                            <span key={type} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-xs">
                              {type}
                            </span>
                          ))}
                          {company.wasteTypeHandled.length > 2 && (
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                              +{company.wasteTypeHandled.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${company.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                          {company.isVerified ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          <button onClick={() => handleViewDetails(company._id)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">View</button>
                          {company.isVerified && (
                            <button onClick={() => handleDeactivate(company._id)} className="text-rose-600 hover:text-rose-700 text-sm font-medium">Deactivate</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {showDetailModal && selectedCompany && (
            <CompanyDetailModal company={selectedCompany} onClose={() => setShowDetailModal(false)} onUpdate={fetchCompanies} />
          )}

        </div>
      </div>
    </div>
  );
}

function CompanyDetailModal({ company, onClose, onUpdate }: { company: { company: Company; stats: CompanyStats }; onClose: () => void; onUpdate: () => void }) {
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    companyName: company.company.companyName,
    email: company.company.email,
    phoneNumber: company.company.phoneNumber
  });

  const handleUpdate = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      await updateCompany(token, company.company._id, formData);
      onUpdate();
      setEditing(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update company');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">Company Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-6">
          {error && <div className="p-3 bg-red-50 rounded-lg text-xs text-red-600">{error}</div>}

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 mb-1">Company ID</p>
              <p className="text-lg font-bold text-gray-900">{company.company._id.slice(-8).toUpperCase()}</p>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${company.company.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
              {company.company.isVerified ? 'Active' : 'Inactive'}
            </span>
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Company Name</label>
                <input value={formData.companyName} onChange={e => setFormData(prev => ({ ...prev, companyName: e.target.value }))} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label>
                <input type="email" value={formData.email} onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Phone Number</label>
                <input value={formData.phoneNumber} onChange={e => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Company Name</p>
                <p className="font-semibold text-gray-900">{company.company.companyName}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Email</p>
                <p className="font-semibold text-gray-900">{company.company.email}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Phone</p>
                <p className="font-semibold text-gray-900">{company.company.phoneNumber}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Location</p>
                <p className="font-semibold text-gray-900">{company.company.companyAddress.district}, {company.company.companyAddress.sector}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 col-span-2">
                <p className="text-xs text-gray-500 mb-2">Waste Types Handled</p>
                <div className="flex flex-wrap gap-2">
                  {company.company.wasteTypeHandled.map(type => (
                    <span key={type} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded text-xs font-medium capitalize">
                      {type.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs font-semibold text-gray-600 mb-3">Performance Stats</p>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-emerald-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-emerald-700">{company.stats.totalCollections}</p>
                <p className="text-xs text-emerald-600 mt-1">Total Collections</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-blue-700">{company.stats.completedCollections}</p>
                <p className="text-xs text-blue-600 mt-1">Completed</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-purple-700">{company.stats.totalDrivers}</p>
                <p className="text-xs text-purple-600 mt-1">Drivers</p>
              </div>
            </div>
          </div>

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
                <button onClick={() => setEditing(true)} className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Edit Company</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, Building2 } from 'lucide-react';
import { getAvailableCompanies, type Company } from '@/lib/api';

export default function DistrictCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterWasteType, setFilterWasteType] = useState('all');

  const fetchCompanies = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getAvailableCompanies(token, filterWasteType !== 'all' ? filterWasteType : undefined);
      setCompanies(result.companies);
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  }, [filterWasteType]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchCompanies();
    });
    return () => {
      active = false;
    };
  }, [fetchCompanies]);

  const filtered = companies.filter(c => {
    const s = searchTerm.toLowerCase();
    return c.companyName.toLowerCase().includes(s) || c.email.toLowerCase().includes(s);
  });

  const activeCount = companies.filter(c => c.isVerified).length;
  const totalWasteTypes = new Set(companies.flatMap(c => c.wasteTypeHandled)).size;

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Assigned Companies</h1>
            <p className="text-sm text-gray-500 mt-0.5">View and manage waste collection companies in your district</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Companies" value={loading ? '...' : companies.length.toString()} change="+2" positive={true} />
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
              <select value={filterWasteType} onChange={e => setFilterWasteType(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="all">All Waste Types</option>
                <option value="biodegradable">Biodegradable</option>
                <option value="non_biodegradable">Non-Biodegradable</option>
                <option value="recyclable">Recyclable</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 mt-4">Loading companies...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No companies found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(company => (
                <div key={company._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:border-emerald-200 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{company.companyName}</h3>
                        <p className="text-xs text-gray-500">{company._id.slice(-8).toUpperCase()}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${company.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                      {company.isVerified ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500 text-xs">Email:</span>
                      <span className="text-gray-700 text-xs truncate">{company.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500 text-xs">Phone:</span>
                      <span className="text-gray-700 text-xs">{company.phoneNumber}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500 text-xs">Location:</span>
                      <span className="text-gray-700 text-xs">{company.companyAddress.district}, {company.companyAddress.sector}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2">Waste Types Handled</p>
                    <div className="flex flex-wrap gap-1">
                      {company.wasteTypeHandled.map(type => (
                        <span key={type} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-xs capitalize">
                          {type.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button className="w-full py-2 border border-gray-200 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors">
                    View Performance
                  </button>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

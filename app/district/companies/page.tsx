'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function CompaniesPage() {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [modalCompany, setModalCompany] = useState<any | null>(null);
  const [contactMode, setContactMode] = useState(false);
  const [contactMsg, setContactMsg] = useState('');

  const companies = [
    {
      id: 'COMP-001', name: 'EcoClean Rwanda', collections: 1247, rating: 4.8, onTime: 96,
      trucks: 12, drivers: 18, regions: ['Kigali North', 'Kigali East'], status: 'active',
      contact: '+250 788 111 222', email: 'info@ecoclean.rw', wasteCollected: '45.2t',
      efficiency: 96, complaints: 3, contractEnd: '2027-12-31',
    },
    {
      id: 'COMP-002', name: 'Green Solutions', collections: 1089, rating: 4.6, onTime: 94,
      trucks: 10, drivers: 15, regions: ['Kigali North', 'Kigali West'], status: 'active',
      contact: '+250 788 222 333', email: 'contact@greensolutions.rw', wasteCollected: '38.7t',
      efficiency: 94, complaints: 5, contractEnd: '2026-08-15',
    },
    {
      id: 'COMP-003', name: 'Waste Masters', collections: 892, rating: 4.4, onTime: 89,
      trucks: 8, drivers: 12, regions: ['Kigali South'], status: 'active',
      contact: '+250 788 333 444', email: 'hello@wastemasters.rw', wasteCollected: '28.3t',
      efficiency: 89, complaints: 8, contractEnd: '2026-11-20',
    },
    {
      id: 'COMP-004', name: 'City Clean Co', collections: 756, rating: 4.2, onTime: 87,
      trucks: 7, drivers: 10, regions: ['Kigali South'], status: 'active',
      contact: '+250 788 444 555', email: 'support@cityclean.rw', wasteCollected: '24.1t',
      efficiency: 87, complaints: 12, contractEnd: '2027-03-10',
    },
    {
      id: 'COMP-005', name: 'Rapid Waste', collections: 623, rating: 3.9, onTime: 82,
      trucks: 6, drivers: 9, regions: ['Kigali East'], status: 'warning',
      contact: '+250 788 555 666', email: 'info@rapidwaste.rw', wasteCollected: '20.5t',
      efficiency: 82, complaints: 18, contractEnd: '2026-06-30',
    },
  ];

  const statusStyle = (status: string) => {
    if (status === 'active') return 'bg-emerald-50 text-emerald-700';
    if (status === 'warning') return 'bg-yellow-50 text-yellow-700';
    return 'bg-red-50 text-red-700';
  };

  const barColor = (eff: number) =>
    eff >= 95 ? 'bg-emerald-500' : eff >= 85 ? 'bg-blue-500' : 'bg-yellow-400';

  const totalCollections = companies.reduce((sum, c) => sum + c.collections, 0);
  const avgRating = (companies.reduce((sum, c) => sum + c.rating, 0) / companies.length).toFixed(1);
  const totalTrucks = companies.reduce((sum, c) => sum + c.trucks, 0);

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Company Management</h1>
            <p className="text-sm text-gray-500 mt-0.5">Monitor collection company performance</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'grid' ? 'bg-[#0d2b1e] text-white' : 'bg-white border border-gray-200 text-gray-600'
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'table' ? 'bg-[#0d2b1e] text-white' : 'bg-white border border-gray-200 text-gray-600'
              }`}
            >
              Table
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <StatsCard title="Total Companies" value={companies.length.toString()} change="0" positive={true} />
          <StatsCard title="Total Collections" value={totalCollections.toString()} change="+156" positive={true} />
          <StatsCard title="Avg Rating" value={avgRating} change="+0.1" positive={true} />
          <StatsCard title="Total Fleet" value={`${totalTrucks} trucks`} change="+2" positive={true} />
        </div>

        {/* Grid view */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {companies.map((company) => (
              <div
                key={company.id}
                onClick={() => setSelectedCompany(company.id)}
                className={`bg-white rounded-xl border-2 p-6 cursor-pointer transition-all shadow-sm ${
                  selectedCompany === company.id ? 'border-emerald-500' : 'border-gray-100 hover:border-emerald-200'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-700 font-bold text-sm">
                      {company.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{company.name}</h3>
                      <p className="text-xs text-gray-500">{company.id}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{company.rating} rating · {company.collections} collections</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(company.status)}`}>
                    {company.status}
                  </span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-base font-bold text-gray-900">{company.wasteCollected}</p>
                    <p className="text-xs text-gray-500">Waste</p>
                  </div>
                  <div className="text-center">
                    <p className="text-base font-bold text-gray-900">{company.efficiency}%</p>
                    <p className="text-xs text-gray-500">Efficiency</p>
                  </div>
                  <div className="text-center">
                    <p className="text-base font-bold text-gray-900">{company.complaints}</p>
                    <p className="text-xs text-gray-500">Complaints</p>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Fleet</span>
                    <span className="font-medium text-gray-900">{company.trucks} trucks, {company.drivers} drivers</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">On-Time Rate</span>
                    <span className="font-medium text-gray-900">{company.onTime}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Contract Ends</span>
                    <span className="font-medium text-gray-900">{company.contractEnd}</span>
                  </div>
                </div>

                {/* Regions */}
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Assigned Regions</p>
                  <div className="flex flex-wrap gap-1.5">
                    {company.regions.map((r, i) => (
                      <span key={i} className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Performance bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Overall Performance</span>
                    <span>{company.efficiency}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${barColor(company.efficiency)}`}
                      style={{ width: `${company.efficiency}%` }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button onClick={(e) => { e.stopPropagation(); setModalCompany(company); setContactMode(false); }} className="flex-1 py-2 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-700">
                    View Details
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setModalCompany(company); setContactMode(true); }} className="flex-1 py-2 px-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
                    Contact
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Table view */}
        {viewMode === 'table' && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Company', 'Rating', 'Collections', 'On-Time', 'Fleet', 'Regions', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {companies.map((company) => (
                    <tr key={company.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-semibold text-sm text-gray-900">{company.name}</p>
                          <p className="text-xs text-gray-400">{company.id}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">{company.rating}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">{company.collections}</td>
                      <td className="px-5 py-4 text-sm text-gray-700">{company.onTime}%</td>
                      <td className="px-5 py-4 text-sm text-gray-700">{company.trucks} trucks</td>
                      <td className="px-5 py-4 text-sm text-gray-700">{company.regions.length}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(company.status)}`}>
                          {company.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button onClick={() => { setModalCompany(company); setContactMode(false); }} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Details/Contact Modal */}
      {modalCompany && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setModalCompany(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
               <h2 className="text-lg font-bold text-gray-900">{contactMode ? `Contact ${modalCompany.name}` : `${modalCompany.name} Details`}</h2>
               <button onClick={() => setModalCompany(null)} className="text-gray-400 hover:text-gray-600">&times;</button>
            </div>
            
            <div className="p-6">
              {contactMode ? (
                <div>
                   <p className="text-sm text-gray-600 mb-4">Send a message to {modalCompany.email}</p>
                   <textarea rows={4} value={contactMsg} onChange={e => setContactMsg(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm mb-4 outline-none focus:border-emerald-500 text-gray-900 bg-white" placeholder="Type your message here..."></textarea>
                   <button onClick={() => { alert('Message sent!'); setModalCompany(null); setContactMsg(''); }} className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">Send Message</button>
                </div>
              ) : (
                <div className="space-y-4 text-sm">
                   <div className="grid grid-cols-2 gap-4">
                      <div><p className="text-gray-500 text-xs">Rating</p><p className="font-semibold text-gray-900">{modalCompany.rating}</p></div>
                      <div><p className="text-gray-500 text-xs">On-Time</p><p className="font-semibold text-gray-900">{modalCompany.onTime}%</p></div>
                      <div><p className="text-gray-500 text-xs">Trucks</p><p className="font-semibold text-gray-900">{modalCompany.trucks}</p></div>
                      <div><p className="text-gray-500 text-xs">Drivers</p><p className="font-semibold text-gray-900">{modalCompany.drivers}</p></div>
                      <div><p className="text-gray-500 text-xs">Total Waste</p><p className="font-semibold text-gray-900">{modalCompany.wasteCollected}</p></div>
                      <div><p className="text-gray-500 text-xs">Contract Until</p><p className="font-semibold text-gray-900">{modalCompany.contractEnd}</p></div>
                   </div>
                   <div className="pt-4 border-t border-gray-100 flex gap-3">
                      <button onClick={() => setContactMode(true)} className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">Message Company</button>
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { MapPin, Plus, X } from 'lucide-react';

interface BinArea {
  id: string;
  name: string;
  location: string;
  totalBins: number;
  assignedCompany: string;
  status: 'active' | 'inactive';
  avgFillLevel: number;
}

const DEMO_AREAS: BinArea[] = [
  { id: 'AREA-001', name: 'Kimironko Market Zone', location: 'Kimironko, Kigali', totalBins: 48, assignedCompany: 'EcoClean Rwanda', status: 'active', avgFillLevel: 85 },
  { id: 'AREA-002', name: 'Gikondo Industrial', location: 'Gikondo, Kigali', totalBins: 52, assignedCompany: 'Waste Masters', status: 'active', avgFillLevel: 91 },
  { id: 'AREA-003', name: 'Remera Commercial', location: 'Remera, Kigali', totalBins: 36, assignedCompany: 'Green Solutions', status: 'active', avgFillLevel: 72 },
  { id: 'AREA-004', name: 'Nyabugogo Transport Hub', location: 'Nyabugogo, Kigali', totalBins: 41, assignedCompany: 'EcoClean Rwanda', status: 'active', avgFillLevel: 68 },
  { id: 'AREA-005', name: 'Kacyiru Government', location: 'Kacyiru, Kigali', totalBins: 28, assignedCompany: 'Green Solutions', status: 'active', avgFillLevel: 45 },
  { id: 'AREA-006', name: 'Kicukiro Residential', location: 'Kicukiro, Kigali', totalBins: 33, assignedCompany: 'City Clean Co', status: 'inactive', avgFillLevel: 38 },
];

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<BinArea[]>(DEMO_AREAS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [detailArea, setDetailArea] = useState<BinArea | null>(null);

  const fillBarColor = (level: number) => {
    if (level >= 80) return 'bg-rose-500';
    if (level >= 60) return 'bg-amber-400';
    return 'bg-emerald-500';
  };

  const fillTextColor = (level: number) => {
    if (level >= 80) return 'text-rose-600';
    if (level >= 60) return 'text-amber-500';
    return 'text-emerald-600';
  };

  const totalBins = areas.reduce((s, a) => s + a.totalBins, 0);
  const activeAreas = areas.filter(a => a.status === 'active').length;

  const addArea = (a: BinArea) => { setAreas(prev => [a, ...prev]); setShowAddModal(false); };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="admin" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Bin Area Management</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage collection zones and bin deployments</p>
            </div>
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-[#0d2b1e] text-white rounded-lg text-sm font-medium hover:bg-[#1a3d2b] transition-colors">
              <Plus className="w-4 h-4" /> Add Area
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Areas" value={areas.length.toString()} change="+3" positive={true} />
            <StatsCard title="Active Areas" value={activeAreas.toString()} change="+2" positive={true} />
            <StatsCard title="Total Bins" value={totalBins.toString()} change="+12" positive={true} />
            <StatsCard title="Avg Fill Level" value={`${Math.round(areas.reduce((s, a) => s + a.avgFillLevel, 0) / areas.length)}%`} change="+5%" positive={false} />
          </div>

          {/* Area Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {areas.map(area => (
              <div key={area.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center"><MapPin className="w-5 h-5 text-emerald-600" /></div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{area.name}</h3>
                      <p className="text-xs text-gray-500">{area.location} · {area.id}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${area.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{area.status}</span>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-center"><p className="text-lg font-bold text-gray-900">{area.totalBins}</p><p className="text-xs text-gray-500">Bins</p></div>
                  <div className="text-center"><p className={`text-lg font-bold ${fillTextColor(area.avgFillLevel)}`}>{area.avgFillLevel}%</p><p className="text-xs text-gray-500">Fill Level</p></div>
                  <div className="text-center"><p className="text-sm font-semibold text-gray-900">{area.assignedCompany}</p><p className="text-xs text-gray-500">Company</p></div>
                </div>

                <div className="mb-4">
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${fillBarColor(area.avgFillLevel)}`} style={{ width: `${area.avgFillLevel}%` }} />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => setDetailArea(area)} className="flex-1 py-2 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-700">View Details</button>
                  <button className="flex-1 py-2 px-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">Edit Area</button>
                </div>
              </div>
            ))}
          </div>

          {/* Detail Modal */}
          {detailArea && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setDetailArea(null)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                  <h2 className="text-lg font-bold text-gray-900">{detailArea.name}</h2>
                  <button onClick={() => setDetailArea(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">Location</p><p className="font-semibold text-gray-900">{detailArea.location}</p></div>
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">Total Bins</p><p className="font-semibold text-gray-900">{detailArea.totalBins}</p></div>
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">Avg Fill Level</p><p className={`font-semibold ${fillTextColor(detailArea.avgFillLevel)}`}>{detailArea.avgFillLevel}%</p></div>
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">Assigned Company</p><p className="font-semibold text-gray-900">{detailArea.assignedCompany}</p></div>
                  </div>
                  <div className="pt-2 border-t border-gray-100"><button onClick={() => setDetailArea(null)} className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors">Close</button></div>
                </div>
              </div>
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
                <form onSubmit={e => { e.preventDefault(); const fd = new FormData(e.currentTarget); addArea({ id: `AREA-${Date.now().toString().slice(-3)}`, name: fd.get('name') as string, location: fd.get('location') as string, totalBins: parseInt(fd.get('bins') as string) || 0, assignedCompany: fd.get('company') as string, status: 'active', avgFillLevel: 0 }); }} className="p-6 space-y-4">
                  <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Area Name</label><input name="name" required placeholder="e.g. Kimironko Market Zone" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                  <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Location</label><input name="location" required placeholder="e.g. Kimironko, Kigali" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                  <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Number of Bins</label><input name="bins" type="number" required placeholder="e.g. 24" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                  <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Assigned Company</label>
                    <select name="company" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                      <option>EcoClean Rwanda</option><option>Green Solutions</option><option>Waste Masters</option><option>City Clean Co</option><option>Rapid Waste</option>
                    </select>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button type="submit" className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Add Area</button>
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

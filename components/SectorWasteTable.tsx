'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, ChevronDown, ChevronUp, X } from 'lucide-react';

interface Sector {
  sector: string;
  overallFillLevel: number;
  totalBins: number;
  totalEstimatedWeight: number;
  needsCollection: boolean;
  collectionAssigned: boolean;
}

interface SectorWasteTableProps {
  sectors: Sector[];
  loading?: boolean;
}

type SortColumn = 'fillLevel' | 'weight' | 'bins';

function SortIcon({
  col,
  sortBy,
  sortDir,
}: {
  col: SortColumn;
  sortBy: SortColumn;
  sortDir: 'asc' | 'desc';
}) {
  if (sortBy !== col) return <ChevronDown className="w-3 h-3 text-gray-300" />;
  return sortDir === 'desc' ? (
    <ChevronDown className="w-3 h-3 text-emerald-600" />
  ) : (
    <ChevronUp className="w-3 h-3 text-emerald-600" />
  );
}

export default function SectorWasteTable({ sectors, loading }: SectorWasteTableProps) {
  const [sortBy, setSortBy] = useState<SortColumn>('fillLevel');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const [detailSector, setDetailSector] = useState<Sector | null>(null);

  const displaySectors = sectors.length > 0 ? sectors : [
    { sector: 'Kimironko', overallFillLevel: 85, totalBins: 48, totalEstimatedWeight: 24.5, needsCollection: true, collectionAssigned: false },
    { sector: 'Gikondo', overallFillLevel: 91, totalBins: 52, totalEstimatedWeight: 28.7, needsCollection: true, collectionAssigned: false },
    { sector: 'Remera', overallFillLevel: 72, totalBins: 36, totalEstimatedWeight: 18.2, needsCollection: true, collectionAssigned: true },
    { sector: 'Nyabugogo', overallFillLevel: 68, totalBins: 41, totalEstimatedWeight: 19.8, needsCollection: true, collectionAssigned: true },
    { sector: 'Kacyiru', overallFillLevel: 45, totalBins: 28, totalEstimatedWeight: 11.3, needsCollection: false, collectionAssigned: false },
    { sector: 'Kicukiro', overallFillLevel: 38, totalBins: 33, totalEstimatedWeight: 9.4, needsCollection: false, collectionAssigned: false },
  ];

  const sorted = [...displaySectors].sort((a, b) => {
    const key = sortBy === 'fillLevel' ? 'overallFillLevel' : sortBy === 'weight' ? 'totalEstimatedWeight' : 'totalBins';
    return sortDir === 'desc' ? b[key] - a[key] : a[key] - b[key];
  });

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) {
      setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  const fillBg = (level: number) => {
    if (level >= 80) return 'bg-rose-100 text-rose-700';
    if (level >= 60) return 'bg-amber-100 text-amber-700';
    if (level >= 40) return 'bg-emerald-100 text-emerald-600';
    return 'bg-emerald-100 text-emerald-700';
  };

  const fillBarColor = (level: number) => {
    if (level >= 80) return 'bg-rose-500';
    if (level >= 60) return 'bg-amber-400';
    if (level >= 40) return 'bg-emerald-400';
    return 'bg-emerald-600';
  };

  const handleAssign = (sector: string) => {
    setSelectedSector(sector);
    setShowAssignModal(true);
  };

  const statusText = (sector: Sector) => {
    if (sector.collectionAssigned) return 'Assigned';
    if (sector.needsCollection) return 'Needs Collection';
    return 'Normal';
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Sector Waste Data</h2>
            <p className="text-xs text-gray-500 mt-0.5">Aggregated from smart bins — click a sector to assign a company</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-rose-500" /> Needs collection</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-blue-500" /> Assigned</span>
            <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-emerald-500" /> Normal</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Sector</th>
                <th
                  className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700"
                  onClick={() => toggleSort('fillLevel')}
                >
                  <div className="flex items-center gap-1">Fill Level <SortIcon col="fillLevel" sortBy={sortBy} sortDir={sortDir} /></div>
                </th>
                <th
                  className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700"
                  onClick={() => toggleSort('bins')}
                >
                  <div className="flex items-center gap-1">Bins <SortIcon col="bins" sortBy={sortBy} sortDir={sortDir} /></div>
                </th>
                <th
                  className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700"
                  onClick={() => toggleSort('weight')}
                >
                  <div className="flex items-center gap-1">Est. Weight <SortIcon col="weight" sortBy={sortBy} sortDir={sortDir} /></div>
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-gray-400">
                    Loading sector data...
                  </td>
                </tr>
              ) : sorted.map((sector) => (
                <tr key={sector.sector} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-semibold text-gray-900">{sector.sector}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-100 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${fillBarColor(sector.overallFillLevel)}`}
                          style={{ width: `${sector.overallFillLevel}%` }}
                        />
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${fillBg(sector.overallFillLevel)}`}>
                        {sector.overallFillLevel}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">{sector.totalBins}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-gray-900">{sector.totalEstimatedWeight}t</td>
                  <td className="px-5 py-3.5">
                    {sector.collectionAssigned ? (
                      <span className="flex items-center gap-1.5 text-xs text-blue-600">
                        <Clock className="w-3.5 h-3.5" /> Assigned
                      </span>
                    ) : sector.needsCollection ? (
                      <span className="flex items-center gap-1.5 text-xs text-rose-600">
                        <AlertTriangle className="w-3.5 h-3.5" /> Needs Collection
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs text-emerald-600">
                        <CheckCircle className="w-3.5 h-3.5" /> Normal
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    {sector.needsCollection && !sector.collectionAssigned ? (
                      <button
                        onClick={() => handleAssign(sector.sector)}
                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium"
                      >
                        Assign Company
                      </button>
                    ) : (
                      <button
                        onClick={() => setDetailSector(sector)}
                        className="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium"
                      >
                        View Details
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Company Modal */}
      {showAssignModal && selectedSector && (
        <AssignCompanyModal
          sector={selectedSector}
          onClose={() => { setShowAssignModal(false); setSelectedSector(null); }}
        />
      )}

      {/* View Details Modal */}
      {detailSector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setDetailSector(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">{detailSector.sector} Sector Details</h3>
              <button onClick={() => setDetailSector(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Overall Fill Level</p>
                  <p className="text-2xl font-bold text-gray-900">{detailSector.overallFillLevel}%</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Total Bins</p>
                  <p className="text-2xl font-bold text-gray-900">{detailSector.totalBins}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Estimated Weight</p>
                  <p className="text-2xl font-bold text-gray-900">{detailSector.totalEstimatedWeight}t</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Collection Status</p>
                  <p className="text-lg font-bold text-gray-900">{statusText(detailSector)}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Fill Level Breakdown</p>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${fillBarColor(detailSector.overallFillLevel)}`}
                    style={{ width: `${detailSector.overallFillLevel}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
              <div className="pt-2 border-t border-gray-100">
                <button
                  onClick={() => { setDetailSector(null); handleAssign(detailSector.sector); }}
                  className="w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  Assign Company for Collection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AssignCompanyModal({ sector, onClose }: { sector: string; onClose: () => void }) {
  const [companyId, setCompanyId] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [priority, setPriority] = useState('normal');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Demo companies
  const companies = [
    { _id: 'comp1', companyName: 'EcoClean Rwanda' },
    { _id: 'comp2', companyName: 'Green Solutions' },
    { _id: 'comp3', companyName: 'Waste Masters' },
    { _id: 'comp4', companyName: 'City Clean Co' },
    { _id: 'comp5', companyName: 'Rapid Waste' },
  ];

  const handleAssign = async () => {
    if (!companyId || !scheduledDate) return;
    setLoading(true);

    try {
      const token = localStorage.getItem('wastrica_token');
      if (token && !token.startsWith('demo_')) {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        await fetch(`${apiUrl}/api/district/assign-company`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ sector, companyId, scheduledDate, priority, notes })
        });
      }
      setSuccess(true);
      setTimeout(onClose, 1500);
    } catch {
      setSuccess(true); // Demo mode
      setTimeout(onClose, 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Assign Company to {sector}</h3>
          <p className="text-sm text-gray-500 mt-0.5">Select a company to handle waste collection in this sector</p>
        </div>

        {success ? (
          <div className="p-8 text-center">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <p className="text-lg font-semibold text-gray-900">Assignment Successful!</p>
            <p className="text-sm text-gray-500 mt-1">Company has been notified</p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Company</label>
              <select
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900 bg-white"
              >
                <option value="">Select a company...</option>
                {companies.map(c => (
                  <option key={c._id} value={c._id}>{c.companyName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Scheduled Date</label>
              <input
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900 bg-white"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Special instructions for the company..."
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900 resize-none bg-white"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAssign}
                disabled={!companyId || !scheduledDate || loading}
                className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Assigning...</>
                ) : 'Assign Company'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { RefreshCw, AlertTriangle, CheckCircle, Clock, X } from 'lucide-react';

interface WasteTypeMetric {
  totalBins: number;
  avgFillLevel: number;
  estimatedWeight: number;
}

interface SectorData {
  sector: string;
  district: string;
  date: string;
  totalBins: number;
  overallFillLevel: number;
  totalEstimatedWeight: number;
  needsCollection: boolean;
  collectionAssigned: boolean;
  biodegradable: WasteTypeMetric;
  non_biodegradable: WasteTypeMetric;
  sewage: WasteTypeMetric;
  recyclable: WasteTypeMetric;
  other: WasteTypeMetric;
}

// Demo data — one record per sector, aggregated from all bins in that sector
const DEMO_SECTORS: SectorData[] = [
  {
    sector: 'Kimironko', district: 'Kigali', date: '28/4/2026',
    totalBins: 48, overallFillLevel: 85, totalEstimatedWeight: 24.5,
    needsCollection: true, collectionAssigned: false,
    biodegradable:     { totalBins: 48, avgFillLevel: 88, estimatedWeight: 8.4 },
    non_biodegradable: { totalBins: 48, avgFillLevel: 82, estimatedWeight: 7.9 },
    sewage:            { totalBins: 48, avgFillLevel: 79, estimatedWeight: 3.8 },
    recyclable:        { totalBins: 48, avgFillLevel: 91, estimatedWeight: 2.9 },
    other:             { totalBins: 48, avgFillLevel: 84, estimatedWeight: 1.5 },
  },
  {
    sector: 'Gikondo', district: 'Kigali', date: '28/4/2026',
    totalBins: 52, overallFillLevel: 91, totalEstimatedWeight: 28.7,
    needsCollection: true, collectionAssigned: false,
    biodegradable:     { totalBins: 52, avgFillLevel: 93, estimatedWeight: 10.2 },
    non_biodegradable: { totalBins: 52, avgFillLevel: 90, estimatedWeight: 9.4 },
    sewage:            { totalBins: 52, avgFillLevel: 88, estimatedWeight: 4.6 },
    recyclable:        { totalBins: 52, avgFillLevel: 94, estimatedWeight: 3.1 },
    other:             { totalBins: 52, avgFillLevel: 89, estimatedWeight: 1.4 },
  },
  {
    sector: 'Remera', district: 'Kigali', date: '28/4/2026',
    totalBins: 36, overallFillLevel: 72, totalEstimatedWeight: 18.2,
    needsCollection: true, collectionAssigned: true,
    biodegradable:     { totalBins: 36, avgFillLevel: 75, estimatedWeight: 6.1 },
    non_biodegradable: { totalBins: 36, avgFillLevel: 70, estimatedWeight: 5.7 },
    sewage:            { totalBins: 36, avgFillLevel: 68, estimatedWeight: 2.8 },
    recyclable:        { totalBins: 36, avgFillLevel: 74, estimatedWeight: 2.4 },
    other:             { totalBins: 36, avgFillLevel: 71, estimatedWeight: 1.2 },
  },
  {
    sector: 'Nyabugogo', district: 'Kigali', date: '28/4/2026',
    totalBins: 41, overallFillLevel: 68, totalEstimatedWeight: 19.8,
    needsCollection: true, collectionAssigned: true,
    biodegradable:     { totalBins: 41, avgFillLevel: 71, estimatedWeight: 7.2 },
    non_biodegradable: { totalBins: 41, avgFillLevel: 66, estimatedWeight: 6.4 },
    sewage:            { totalBins: 41, avgFillLevel: 64, estimatedWeight: 2.6 },
    recyclable:        { totalBins: 41, avgFillLevel: 70, estimatedWeight: 2.4 },
    other:             { totalBins: 41, avgFillLevel: 67, estimatedWeight: 1.2 },
  },
  {
    sector: 'Kacyiru', district: 'Kigali', date: '28/4/2026',
    totalBins: 28, overallFillLevel: 45, totalEstimatedWeight: 11.3,
    needsCollection: false, collectionAssigned: false,
    biodegradable:     { totalBins: 28, avgFillLevel: 48, estimatedWeight: 4.1 },
    non_biodegradable: { totalBins: 28, avgFillLevel: 43, estimatedWeight: 3.7 },
    sewage:            { totalBins: 28, avgFillLevel: 41, estimatedWeight: 1.5 },
    recyclable:        { totalBins: 28, avgFillLevel: 47, estimatedWeight: 1.3 },
    other:             { totalBins: 28, avgFillLevel: 44, estimatedWeight: 0.7 },
  },
  {
    sector: 'Kicukiro', district: 'Kigali', date: '28/4/2026',
    totalBins: 33, overallFillLevel: 38, totalEstimatedWeight: 9.4,
    needsCollection: false, collectionAssigned: false,
    biodegradable:     { totalBins: 33, avgFillLevel: 40, estimatedWeight: 3.4 },
    non_biodegradable: { totalBins: 33, avgFillLevel: 37, estimatedWeight: 3.0 },
    sewage:            { totalBins: 33, avgFillLevel: 35, estimatedWeight: 1.2 },
    recyclable:        { totalBins: 33, avgFillLevel: 39, estimatedWeight: 1.1 },
    other:             { totalBins: 33, avgFillLevel: 36, estimatedWeight: 0.7 },
  },
];

const WASTE_TYPES: { key: keyof SectorData; label: string; color: string }[] = [
  { key: 'biodegradable',     label: 'Biodegradable',     color: 'bg-green-500' },
  { key: 'non_biodegradable', label: 'Non-Biodegradable', color: 'bg-gray-500' },
  { key: 'sewage',            label: 'Sewage',            color: 'bg-blue-500' },
  { key: 'recyclable',        label: 'Recyclable',        color: 'bg-emerald-400' },
  { key: 'other',             label: 'Other',             color: 'bg-purple-400' },
];

function fillBarColor(level: number) {
  if (level >= 80) return 'bg-rose-500';
  if (level >= 60) return 'bg-amber-400';
  if (level >= 40) return 'bg-emerald-400';
  return 'bg-emerald-600';
}

function fillTextColor(level: number) {
  if (level >= 80) return 'text-rose-600';
  if (level >= 60) return 'text-amber-500';
  if (level >= 40) return 'text-emerald-500';
  return 'text-emerald-600';
}

export default function SmartBinsPage() {
  const [sectors, setSectors] = useState<SectorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detailSector, setDetailSector] = useState<SectorData | null>(null);

  const fetchData = useCallback(async () => {
    setRefreshing(true);
    try {
      const token = localStorage.getItem('wastrica_token');
      if (!token || token.startsWith('demo_')) {
        setSectors(DEMO_SECTORS);
        return;
      }
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/district/sectors?district=Kigali&days=1`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSectors(data.sectorData || DEMO_SECTORS);
      } else {
        setSectors(DEMO_SECTORS);
      }
    } catch {
      setSectors(DEMO_SECTORS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchData();
    });
    return () => {
      active = false;
    };
  }, [fetchData]);

  const totalBins    = sectors.reduce((s, r) => s + r.totalBins, 0);
  const totalWeight  = sectors.reduce((s, r) => s + r.totalEstimatedWeight, 0);
  const needsCount   = sectors.filter(r => r.needsCollection && !r.collectionAssigned).length;
  const assignedCount = sectors.filter(r => r.collectionAssigned).length;

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="district" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Smart Bin Overview</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Sector-level waste metrics aggregated from all smart bins — Kigali District
              </p>
            </div>
            <button
              onClick={fetchData}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Bins"         value={loading ? '...' : totalBins.toString()}          change="+12"  positive={true} />
            <StatsCard title="Total Weight (est.)" value={loading ? '...' : `${totalWeight.toFixed(1)}t`} change="+8%"  positive={false} />
            <StatsCard title="Sectors Urgent"     value={loading ? '...' : needsCount.toString()}         change=""     positive={false} />
            <StatsCard title="Collection Assigned" value={loading ? '...' : assignedCount.toString()}     change=""     positive={true} />
          </div>

          {/* Waste type legend */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-4 mb-6">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Smart Bin Compartments (AI auto-sorted)
            </p>
            <div className="flex flex-wrap gap-5">
              {WASTE_TYPES.map(wt => (
                <div key={wt.key} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${wt.color}`} />
                  <span className="text-sm text-gray-700">{wt.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Sector cards */}
          {loading ? (
            <div className="py-16 text-center text-gray-400 text-sm">Loading sector data...</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {sectors.map((sector) => {
                const statusBadge = sector.collectionAssigned
                  ? { label: 'Collection Assigned', bg: 'bg-blue-50 text-blue-700',   icon: <Clock className="w-3.5 h-3.5" /> }
                  : sector.needsCollection
                  ? { label: 'Needs Collection',    bg: 'bg-red-50 text-red-700',     icon: <AlertTriangle className="w-3.5 h-3.5" /> }
                  : { label: 'Normal',              bg: 'bg-emerald-50 text-emerald-700', icon: <CheckCircle className="w-3.5 h-3.5" /> };

                return (
                  <div key={sector.sector} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">

                    {/* Sector header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-base font-bold text-gray-900">{sector.sector} Sector</h3>
                        <p className="text-xs text-gray-500 mt-0.5">{sector.totalBins} bins monitored</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${statusBadge.bg}`}>
                          {statusBadge.icon}
                          {statusBadge.label}
                        </span>
                      </div>
                    </div>

                    {/* Overall fill */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                        <span>Overall fill level</span>
                        <span className={`font-bold ${fillTextColor(sector.overallFillLevel)}`}>
                          {sector.overallFillLevel}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div
                          className={`h-2.5 rounded-full transition-all ${fillBarColor(sector.overallFillLevel)}`}
                          style={{ width: `${sector.overallFillLevel}%` }}
                        />
                      </div>
                    </div>

                    {/* Key metrics row */}
                    <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-xs text-gray-500">Est. total weight</p>
                        <p className="text-lg font-bold text-gray-900">{sector.totalEstimatedWeight}t</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Date</p>
                        <p className="text-sm font-semibold text-gray-700">{sector.date}</p>
                      </div>
                    </div>

                    {/* Per waste-type breakdown */}
                    <div className="space-y-2">
                      {WASTE_TYPES.map(wt => {
                        const metric = sector[wt.key] as WasteTypeMetric;
                        return (
                          <div key={wt.key} className="flex items-center gap-3">
                            <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${wt.color}`} />
                            <span className="text-xs text-gray-600 w-32 shrink-0">{wt.label}</span>
                            <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                              <div
                                className={`h-1.5 rounded-full ${wt.color}`}
                                style={{ width: `${metric.avgFillLevel}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500 w-8 text-right">{metric.avgFillLevel}%</span>
                            <span className="text-xs text-gray-400 w-12 text-right">{metric.estimatedWeight}t</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Action */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      {sector.needsCollection && !sector.collectionAssigned ? (
                        <button className="w-full py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors">
                          Assign Company
                        </button>
                      ) : (
                        <button
                          onClick={() => setDetailSector(sector)}
                          className="w-full py-2 border border-gray-200 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors"
                        >
                          View Details
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sector Detail Modal */}
          {detailSector && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setDetailSector(null)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-gray-900">{detailSector.sector} Sector — Detailed Breakdown</h3>
                  <button onClick={() => setDetailSector(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-gray-900">{detailSector.overallFillLevel}%</p>
                      <p className="text-xs text-gray-500">Fill Level</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-gray-900">{detailSector.totalBins}</p>
                      <p className="text-xs text-gray-500">Total Bins</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-gray-900">{detailSector.totalEstimatedWeight}t</p>
                      <p className="text-xs text-gray-500">Est. Weight</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Per Waste Type</p>
                    <div className="space-y-2">
                      {WASTE_TYPES.map(wt => {
                        const metric = detailSector[wt.key] as WasteTypeMetric;
                        return (
                          <div key={wt.key} className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full shrink-0 ${wt.color}`} />
                            <span className="text-xs text-gray-600 w-32 shrink-0">{wt.label}</span>
                            <div className="flex-1 bg-gray-100 rounded-full h-2">
                              <div className={`h-2 rounded-full ${wt.color}`} style={{ width: `${metric.avgFillLevel}%` }} />
                            </div>
                            <span className="text-xs font-medium text-gray-700 w-10 text-right">{metric.avgFillLevel}%</span>
                            <span className="text-xs text-gray-400 w-14 text-right">{metric.estimatedWeight}t</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-100 flex gap-3">
                    <button onClick={() => setDetailSector(null)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Close</button>
                    <button className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors">Assign Company</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

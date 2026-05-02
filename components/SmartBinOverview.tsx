'use client';

import { AlertTriangle, CheckCircle, Clock, Trash2 } from 'lucide-react';

interface Sector {
  sector: string;
  overallFillLevel: number;
  totalBins: number;
  totalEstimatedWeight: number;
  needsCollection: boolean;
  collectionAssigned: boolean;
}

interface SmartBinOverviewProps {
  sectors: Sector[];
  loading?: boolean;
}

export default function SmartBinOverview({ sectors, loading }: SmartBinOverviewProps) {
  const fillColor = (level: number) => {
    if (level >= 80) return 'bg-rose-500';
    if (level >= 60) return 'bg-amber-400';
    if (level >= 40) return 'bg-emerald-400';
    return 'bg-emerald-600';
  };

  const fillTextColor = (level: number) => {
    if (level >= 80) return 'text-rose-600';
    if (level >= 60) return 'text-amber-500';
    if (level >= 40) return 'text-emerald-500';
    return 'text-emerald-600';
  };

  const statusIcon = (sector: Sector) => {
    if (sector.collectionAssigned) return <Clock className="w-4 h-4 text-blue-500" />;
    if (sector.needsCollection) return <AlertTriangle className="w-4 h-4 text-rose-500" />;
    return <CheckCircle className="w-4 h-4 text-emerald-500" />;
  };

  const statusLabel = (sector: Sector) => {
    if (sector.collectionAssigned) return { text: 'Assigned', bg: 'bg-blue-50 text-blue-700' };
    if (sector.needsCollection) return { text: 'Needs Collection', bg: 'bg-rose-50 text-rose-700' };
    return { text: 'Normal', bg: 'bg-emerald-50 text-emerald-700' };
  };

  // Demo data if no sectors provided
  const displaySectors = sectors.length > 0 ? sectors : [
    { sector: 'Kimironko', overallFillLevel: 85, totalBins: 48, totalEstimatedWeight: 24.5, needsCollection: true, collectionAssigned: false },
    { sector: 'Gikondo', overallFillLevel: 91, totalBins: 52, totalEstimatedWeight: 28.7, needsCollection: true, collectionAssigned: false },
    { sector: 'Remera', overallFillLevel: 72, totalBins: 36, totalEstimatedWeight: 18.2, needsCollection: true, collectionAssigned: true },
    { sector: 'Nyabugogo', overallFillLevel: 68, totalBins: 41, totalEstimatedWeight: 19.8, needsCollection: true, collectionAssigned: true },
    { sector: 'Kacyiru', overallFillLevel: 45, totalBins: 28, totalEstimatedWeight: 11.3, needsCollection: false, collectionAssigned: false },
    { sector: 'Kicukiro', overallFillLevel: 38, totalBins: 33, totalEstimatedWeight: 9.4, needsCollection: false, collectionAssigned: false },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Smart Bin Status by Sector</h2>
          <p className="text-xs text-gray-500 mt-0.5">Real-time fill levels from AI-sorted smart bins</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-gray-500">Critical (80%+)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="text-gray-500">High (60-79%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-gray-500">Normal</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading bin data...</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-50">
          {displaySectors.map((sector) => {
            const status = statusLabel(sector);
            return (
              <div key={sector.sector} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Trash2 className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{sector.sector}</p>
                      <p className="text-xs text-gray-500">{sector.totalBins} bins · {sector.totalEstimatedWeight}t estimated</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {statusIcon(sector)}
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${status.bg}`}>
                      {status.text}
                    </span>
                    <span className={`text-sm font-bold ${fillTextColor(sector.overallFillLevel)}`}>
                      {sector.overallFillLevel}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${fillColor(sector.overallFillLevel)}`}
                      style={{ width: `${sector.overallFillLevel}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Summary footer */}
      <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100">
        <div className="text-center py-3">
          <p className="text-lg font-bold text-rose-500">
            {displaySectors.filter(s => s.needsCollection && !s.collectionAssigned).length}
          </p>
          <p className="text-xs text-gray-500">Urgent</p>
        </div>
        <div className="text-center py-3">
          <p className="text-lg font-bold text-blue-500">
            {displaySectors.filter(s => s.collectionAssigned).length}
          </p>
          <p className="text-xs text-gray-500">Assigned</p>
        </div>
        <div className="text-center py-3">
          <p className="text-lg font-bold text-emerald-500">
            {displaySectors.filter(s => !s.needsCollection).length}
          </p>
          <p className="text-xs text-gray-500">Normal</p>
        </div>
      </div>
    </div>
  );
}

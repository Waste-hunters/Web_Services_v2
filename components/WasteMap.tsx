interface WasteMapProps {
  selectedRegion: string;
}

export default function WasteMap({ selectedRegion }: WasteMapProps) {
  const wastePoints = [
    { id: 1, name: 'Kimironko Market', level: 85, status: 'critical' },
    { id: 2, name: 'Nyabugogo Station', level: 72, status: 'high' },
    { id: 3, name: 'Remera Sector', level: 45, status: 'medium' },
    { id: 4, name: 'Kacyiru Office', level: 28, status: 'low' },
    { id: 5, name: 'Gikondo Industrial', level: 91, status: 'critical' },
  ];

  const statusConfig: Record<string, { color: string; label: string; dot: string }> = {
    critical: { color: 'bg-red-500', label: 'Critical (80%+)', dot: 'bg-red-500' },
    high:     { color: 'bg-orange-400', label: 'High (60–79%)', dot: 'bg-orange-400' },
    medium:   { color: 'bg-yellow-400', label: 'Medium (40–59%)', dot: 'bg-yellow-400' },
    low:      { color: 'bg-emerald-500', label: 'Low (0–39%)', dot: 'bg-emerald-500' },
  };

  const positions = [
    { left: '18%', top: '28%' },
    { left: '34%', top: '52%' },
    { left: '52%', top: '35%' },
    { left: '66%', top: '58%' },
    { left: '78%', top: '30%' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Waste Collection Map</h2>
          <p className="text-xs text-gray-500 mt-0.5">Region: {selectedRegion}</p>
        </div>
        <button className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
          Refresh
        </button>
      </div>

      {/* Map area */}
      <div className="relative bg-gradient-to-br from-emerald-50 to-gray-100 h-72 mx-6 mt-4 rounded-lg overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full">
            <defs>
              <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#059669" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#map-grid)" />
          </svg>
        </div>

        {wastePoints.map((point, index) => (
          <div
            key={point.id}
            className="absolute group cursor-pointer"
            style={{ left: positions[index].left, top: positions[index].top }}
          >
            <div className={`w-5 h-5 rounded-full ${statusConfig[point.status].color} shadow-md ${point.status === 'critical' ? 'animate-pulse' : ''} border-2 border-white`} />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 pointer-events-none">
              <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap">
                <p className="font-semibold">{point.name}</p>
                <p>Fill Level: {point.level}%</p>
              </div>
            </div>
          </div>
        ))}

        {/* Legend */}
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow text-xs">
          <p className="font-semibold text-gray-700 mb-1.5">Fill Level</p>
          <div className="space-y-1">
            {Object.entries(statusConfig).map(([key, val]) => (
              <div key={key} className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${val.dot}`} />
                <span className="text-gray-600">{val.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-0 divide-x divide-gray-100 border-t border-gray-100 mt-4">
        {[
          { label: 'Critical', value: 2, color: 'text-red-500' },
          { label: 'High', value: 1, color: 'text-orange-400' },
          { label: 'Medium', value: 1, color: 'text-yellow-500' },
          { label: 'Low', value: 1, color: 'text-emerald-500' },
        ].map((s) => (
          <div key={s.label} className="text-center py-3">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

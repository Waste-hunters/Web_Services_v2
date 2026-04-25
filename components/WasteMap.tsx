interface WasteMapProps {
  selectedRegion: string;
}

export default function WasteMap({ selectedRegion }: WasteMapProps) {
  const wastePoints = [
    { id: 1, name: 'Kimironko Market', lat: -1.9536, lng: 30.1047, level: 85, status: 'critical' },
    { id: 2, name: 'Nyabugogo Station', lat: -1.9403, lng: 30.0588, level: 72, status: 'high' },
    { id: 3, name: 'Remera Sector', lat: -1.9578, lng: 30.1132, level: 45, status: 'medium' },
    { id: 4, name: 'Kacyiru Office', lat: -1.9489, lng: 30.0944, level: 28, status: 'low' },
    { id: 5, name: 'Gikondo Industrial', lat: -1.9833, lng: 30.0667, level: 91, status: 'critical' },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Waste Collection Map</h2>
          <p className="text-sm text-gray-600">Region: {selectedRegion}</p>
        </div>
        <button className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors">
          Refresh Map
        </button>
      </div>

      {/* Map Placeholder */}
      <div className="relative bg-gray-100 rounded-lg h-96 mb-4 overflow-hidden">
        {/* Simulated Map Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-green-100">
          <div className="absolute inset-0 opacity-20">
            <svg className="w-full h-full">
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="gray" strokeWidth="0.5"/>
              </pattern>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
        </div>

        {/* Waste Points */}
        {wastePoints.map((point, index) => (
          <div
            key={point.id}
            className="absolute"
            style={{
              left: `${20 + index * 15}%`,
              top: `${30 + (index % 3) * 20}%`,
            }}
          >
            <div className="relative group cursor-pointer">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold shadow-lg ${
                  point.status === 'critical'
                    ? 'bg-red-600 animate-pulse'
                    : point.status === 'high'
                    ? 'bg-orange-500'
                    : point.status === 'medium'
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                }`}
              >
                🗑️
              </div>
              
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap">
                  <p className="font-semibold">{point.name}</p>
                  <p>Fill Level: {point.level}%</p>
                  <p className="capitalize">Status: {point.status}</p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg p-3 shadow-lg">
          <p className="text-xs font-semibold text-gray-700 mb-2">Fill Level</p>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-600 rounded-full"></div>
              <span className="text-xs text-gray-600">Critical (80%+)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span className="text-xs text-gray-600">High (60-79%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Medium (40-59%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Low (0-39%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-red-600">2</p>
          <p className="text-xs text-gray-600">Critical</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-orange-500">1</p>
          <p className="text-xs text-gray-600">High</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-yellow-500">1</p>
          <p className="text-xs text-gray-600">Medium</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-500">1</p>
          <p className="text-xs text-gray-600">Low</p>
        </div>
      </div>
    </div>
  );
}

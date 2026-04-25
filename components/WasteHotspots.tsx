interface WasteHotspotsProps {
  onRegionSelect: (region: string) => void;
}

export default function WasteHotspots({ onRegionSelect }: WasteHotspotsProps) {
  const hotspots = [
    { name: 'Gikondo Industrial', waste: '4.2 tons', level: 91, trend: 'up' },
    { name: 'Kimironko Market', waste: '3.8 tons', level: 85, trend: 'up' },
    { name: 'Nyabugogo Station', waste: '3.1 tons', level: 72, trend: 'stable' },
    { name: 'Remera Sector', waste: '1.9 tons', level: 45, trend: 'down' },
    { name: 'Kacyiru Office', waste: '1.2 tons', level: 28, trend: 'down' },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900">Waste Hotspots</h2>
        <p className="text-sm text-gray-600">Areas requiring immediate attention</p>
      </div>

      <div className="space-y-3">
        {hotspots.map((hotspot, index) => (
          <div
            key={index}
            onClick={() => onRegionSelect(hotspot.name)}
            className="p-4 border border-gray-200 rounded-lg hover:border-green-500 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-semibold text-gray-900">{hotspot.name}</h3>
                <p className="text-sm text-gray-600">{hotspot.waste}</p>
              </div>
              <span
                className={`text-xl ${
                  hotspot.trend === 'up'
                    ? '📈'
                    : hotspot.trend === 'down'
                    ? '📉'
                    : '➡️'
                }`}
              >
                {hotspot.trend === 'up' ? '📈' : hotspot.trend === 'down' ? '📉' : '➡️'}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mb-2">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Fill Level</span>
                <span>{hotspot.level}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    hotspot.level >= 80
                      ? 'bg-red-600'
                      : hotspot.level >= 60
                      ? 'bg-orange-500'
                      : hotspot.level >= 40
                      ? 'bg-yellow-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${hotspot.level}%` }}
                ></div>
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex justify-between items-center">
              <span
                className={`text-xs px-2 py-1 rounded-full font-medium ${
                  hotspot.level >= 80
                    ? 'bg-red-100 text-red-700'
                    : hotspot.level >= 60
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-green-100 text-green-700'
                }`}
              >
                {hotspot.level >= 80 ? 'Urgent' : hotspot.level >= 60 ? 'High Priority' : 'Normal'}
              </span>
              <button className="text-xs text-green-700 hover:text-green-800 font-medium">
                Assign →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

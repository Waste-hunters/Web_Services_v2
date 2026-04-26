import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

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

  const levelColor = (level: number) =>
    level >= 80 ? 'bg-red-500' : level >= 60 ? 'bg-orange-400' : level >= 40 ? 'bg-yellow-400' : 'bg-emerald-500';

  const badgeColor = (level: number) =>
    level >= 80 ? 'bg-red-50 text-red-600' : level >= 60 ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600';

  const badgeLabel = (level: number) =>
    level >= 80 ? 'Urgent' : level >= 60 ? 'High Priority' : 'Normal';

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Waste Hotspots</h2>
        <p className="text-xs text-gray-500 mt-0.5">Areas requiring immediate attention</p>
      </div>

      <div className="divide-y divide-gray-50">
        {hotspots.map((hotspot, index) => (
          <div
            key={index}
            onClick={() => onRegionSelect(hotspot.name)}
            className="px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-sm font-semibold text-gray-900">{hotspot.name}</p>
                <p className="text-xs text-gray-500">{hotspot.waste}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badgeColor(hotspot.level)}`}>
                  {badgeLabel(hotspot.level)}
                </span>
                {hotspot.trend === 'up' ? (
                  <TrendingUp className="w-3.5 h-3.5 text-red-500" />
                ) : hotspot.trend === 'down' ? (
                  <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Minus className="w-3.5 h-3.5 text-gray-400" />
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full ${levelColor(hotspot.level)}`}
                  style={{ width: `${hotspot.level}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 w-8 text-right">{hotspot.level}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

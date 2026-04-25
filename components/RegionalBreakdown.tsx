export default function RegionalBreakdown() {
  const regions = [
    { name: 'Kigali East', percentage: 33, waste: '52.3t', change: '+8%', color: 'bg-red-500' },
    { name: 'Kigali North', percentage: 29, waste: '45.2t', change: '+5%', color: 'bg-orange-500' },
    { name: 'Kigali South', percentage: 25, waste: '38.7t', change: '+2%', color: 'bg-yellow-500' },
    { name: 'Kigali West', percentage: 13, waste: '20.6t', change: '-3%', color: 'bg-green-500' },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 h-full">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Regional Breakdown</h2>
        <p className="text-sm text-gray-600">Waste distribution by region</p>
      </div>

      {/* Pie Chart Visualization */}
      <div className="flex justify-center mb-6">
        <div className="relative w-48 h-48">
          <svg viewBox="0 0 100 100" className="transform -rotate-90">
            {/* Kigali East - 33% */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#ef4444"
              strokeWidth="20"
              strokeDasharray="82.7 164.9"
              strokeDashoffset="0"
            />
            {/* Kigali North - 29% */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#f97316"
              strokeWidth="20"
              strokeDasharray="72.8 164.9"
              strokeDashoffset="-82.7"
            />
            {/* Kigali South - 25% */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#eab308"
              strokeWidth="20"
              strokeDasharray="62.8 164.9"
              strokeDashoffset="-155.5"
            />
            {/* Kigali West - 13% */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#22c55e"
              strokeWidth="20"
              strokeDasharray="32.6 164.9"
              strokeDashoffset="-218.3"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">100%</p>
              <p className="text-xs text-gray-600">Coverage</p>
            </div>
          </div>
        </div>
      </div>

      {/* Region List */}
      <div className="space-y-3">
        {regions.map((region) => (
          <div key={region.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3 flex-1">
              <div className={`w-4 h-4 ${region.color} rounded`}></div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 text-sm">{region.name}</p>
                <p className="text-xs text-gray-600">{region.waste}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-gray-900">{region.percentage}%</p>
              <p className={`text-xs ${region.change.startsWith('+') ? 'text-red-600' : 'text-green-600'}`}>
                {region.change}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

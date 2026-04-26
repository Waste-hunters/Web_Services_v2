export default function DistrictMap() {
  const regions = [
    { name: 'Kigali North', waste: 45.2, status: 'good', position: 'top-6 left-6' },
    { name: 'Kigali South', waste: 38.7, status: 'good', position: 'bottom-6 left-6' },
    { name: 'Kigali East', waste: 52.3, status: 'warning', position: 'top-6 right-6' },
    { name: 'Kigali West', waste: 20.6, status: 'good', position: 'bottom-6 right-6' },
  ];

  const regionStyle = (status: string) =>
    status === 'warning'
      ? 'bg-yellow-100 border-yellow-300 text-yellow-900'
      : 'bg-emerald-100 border-emerald-300 text-emerald-900';

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">District Waste Map</h2>
          <p className="text-xs text-gray-500 mt-0.5">Real-time waste distribution — Kigali District</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-600">
            Export
          </button>
          <button className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
            Refresh
          </button>
        </div>
      </div>

      {/* Map visualization */}
      <div className="relative bg-gradient-to-br from-emerald-50 to-gray-100 mx-6 mt-4 rounded-lg h-72 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full">
            <defs>
              <pattern id="district-grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#059669" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#district-grid)" />
          </svg>
        </div>

        {regions.map((region) => (
          <div
            key={region.name}
            className={`absolute w-44 h-20 rounded-lg border-2 flex items-center justify-center ${regionStyle(region.status)} ${region.position}`}
          >
            <div className="text-center">
              <p className="font-semibold text-sm">{region.name}</p>
              <p className="text-xs mt-0.5">{region.waste} tons</p>
            </div>
          </div>
        ))}

        {/* Center badge */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl px-5 py-3 shadow-lg text-center">
          <p className="text-xs text-gray-500 font-medium">Kigali District</p>
          <p className="text-2xl font-bold text-emerald-700">156.8t</p>
          <p className="text-xs text-gray-400">Total Waste</p>
        </div>
      </div>

      {/* Region stats */}
      <div className="grid grid-cols-4 divide-x divide-gray-100 border-t border-gray-100 mt-4">
        {regions.map((region) => (
          <div key={region.name} className="text-center py-3">
            <div className={`w-2 h-2 rounded-full mx-auto mb-1 ${region.status === 'warning' ? 'bg-yellow-400' : 'bg-emerald-500'}`} />
            <p className="text-xs font-medium text-gray-700">{region.name.replace('Kigali ', '')}</p>
            <p className="text-sm font-bold text-gray-900">{region.waste}t</p>
          </div>
        ))}
      </div>
    </div>
  );
}

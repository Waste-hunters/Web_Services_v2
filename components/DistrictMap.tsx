export default function DistrictMap() {
  const regions = [
    { name: 'Kigali North', waste: 45.2, status: 'good', color: 'bg-green-500' },
    { name: 'Kigali South', waste: 38.7, status: 'good', color: 'bg-green-500' },
    { name: 'Kigali East', waste: 52.3, status: 'warning', color: 'bg-yellow-500' },
    { name: 'Kigali West', waste: 20.6, status: 'good', color: 'bg-green-500' },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">District Waste Map</h2>
          <p className="text-sm text-gray-600">Real-time waste distribution</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            Export
          </button>
          <button className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors text-sm">
            Refresh
          </button>
        </div>
      </div>

      {/* Map Visualization */}
      <div className="relative bg-gradient-to-br from-green-50 to-blue-50 rounded-lg h-96 mb-4 overflow-hidden">
        {/* Grid Background */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full">
            <pattern id="district-grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="gray" strokeWidth="1"/>
            </pattern>
            <rect width="100%" height="100%" fill="url(#district-grid)" />
          </svg>
        </div>

        {/* Region Zones */}
        <div className="absolute top-10 left-10 w-64 h-32 bg-green-200 rounded-lg opacity-60 flex items-center justify-center border-2 border-green-400">
          <div className="text-center">
            <p className="font-bold text-green-900">Kigali North</p>
            <p className="text-sm text-green-800">45.2 tons</p>
          </div>
        </div>

        <div className="absolute bottom-10 left-10 w-64 h-32 bg-green-200 rounded-lg opacity-60 flex items-center justify-center border-2 border-green-400">
          <div className="text-center">
            <p className="font-bold text-green-900">Kigali South</p>
            <p className="text-sm text-green-800">38.7 tons</p>
          </div>
        </div>

        <div className="absolute top-10 right-10 w-64 h-32 bg-yellow-200 rounded-lg opacity-60 flex items-center justify-center border-2 border-yellow-400">
          <div className="text-center">
            <p className="font-bold text-yellow-900">Kigali East</p>
            <p className="text-sm text-yellow-800">52.3 tons ⚠️</p>
          </div>
        </div>

        <div className="absolute bottom-10 right-10 w-64 h-32 bg-green-200 rounded-lg opacity-60 flex items-center justify-center border-2 border-green-400">
          <div className="text-center">
            <p className="font-bold text-green-900">Kigali West</p>
            <p className="text-sm text-green-800">20.6 tons</p>
          </div>
        </div>

        {/* Center Info */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg p-4 shadow-lg">
          <p className="text-center font-bold text-gray-900">Kigali District</p>
          <p className="text-center text-2xl font-bold text-green-700">156.8 tons</p>
          <p className="text-center text-xs text-gray-600">Total Waste</p>
        </div>
      </div>

      {/* Region Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {regions.map((region) => (
          <div key={region.name} className="text-center p-3 bg-gray-50 rounded-lg">
            <div className={`w-3 h-3 ${region.color} rounded-full mx-auto mb-2`}></div>
            <p className="text-sm font-semibold text-gray-900">{region.name}</p>
            <p className="text-lg font-bold text-gray-900">{region.waste}t</p>
          </div>
        ))}
      </div>
    </div>
  );
}

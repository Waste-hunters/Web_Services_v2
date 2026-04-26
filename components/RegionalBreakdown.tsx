export default function RegionalBreakdown() {
  const regions = [
    { name: 'Kigali East', percentage: 33, waste: '52.3t', change: '+8%', color: '#ef4444', stroke: '#ef4444' },
    { name: 'Kigali North', percentage: 29, waste: '45.2t', change: '+5%', color: '#f97316', stroke: '#f97316' },
    { name: 'Kigali South', percentage: 25, waste: '38.7t', change: '+2%', color: '#eab308', stroke: '#eab308' },
    { name: 'Kigali West', percentage: 13, waste: '20.6t', change: '-3%', color: '#22c55e', stroke: '#22c55e' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm h-full">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Regional Breakdown</h2>
        <p className="text-xs text-gray-500 mt-0.5">Waste distribution by region</p>
      </div>

      {/* Donut chart */}
      <div className="flex justify-center py-6">
        <div className="relative w-40 h-40">
          <svg viewBox="0 0 100 100" className="-rotate-90 w-full h-full">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#ef4444" strokeWidth="18" strokeDasharray="82.7 164.9" strokeDashoffset="0" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#f97316" strokeWidth="18" strokeDasharray="72.8 164.9" strokeDashoffset="-82.7" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#eab308" strokeWidth="18" strokeDasharray="62.8 164.9" strokeDashoffset="-155.5" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#22c55e" strokeWidth="18" strokeDasharray="32.6 164.9" strokeDashoffset="-218.3" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl font-bold text-gray-900">100%</p>
              <p className="text-xs text-gray-500">Coverage</p>
            </div>
          </div>
        </div>
      </div>

      {/* Region list */}
      <div className="px-6 pb-6 space-y-2">
        {regions.map((region) => (
          <div key={region.name} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: region.color }} />
              <div>
                <p className="text-sm font-medium text-gray-900">{region.name}</p>
                <p className="text-xs text-gray-500">{region.waste}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900">{region.percentage}%</p>
              <p className={`text-xs ${region.change.startsWith('+') ? 'text-red-500' : 'text-emerald-600'}`}>
                {region.change}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

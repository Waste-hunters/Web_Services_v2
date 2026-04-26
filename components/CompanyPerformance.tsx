export default function CompanyPerformance() {
  const companies = [
    { name: 'EcoClean Rwanda', collections: 1247, rating: 4.8, onTime: 96 },
    { name: 'Green Solutions', collections: 1089, rating: 4.6, onTime: 94 },
    { name: 'Waste Masters', collections: 892, rating: 4.4, onTime: 89 },
    { name: 'City Clean Co', collections: 756, rating: 4.2, onTime: 87 },
    { name: 'Rapid Waste', collections: 623, rating: 3.9, onTime: 82 },
  ];

  const barColor = (onTime: number) =>
    onTime >= 95 ? 'bg-emerald-600' : onTime >= 88 ? 'bg-emerald-400' : 'bg-yellow-400';

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Company Performance</h2>
        <p className="text-xs text-gray-500 mt-0.5">Collection companies ranked by efficiency</p>
      </div>

      <div className="divide-y divide-gray-50">
        {companies.map((company, index) => (
          <div key={index} className="px-6 py-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-xs font-bold flex items-center justify-center">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{company.name}</p>
                  <p className="text-xs text-gray-500">{company.collections} collections</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">{company.rating}</p>
                <p className="text-xs text-gray-400">rating</p>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>On-Time Rate</span>
                <span>{company.onTime}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full ${barColor(company.onTime)}`}
                  style={{ width: `${company.onTime}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100">
        <div className="text-center py-3">
          <p className="text-lg font-bold text-gray-900">5</p>
          <p className="text-xs text-gray-500">Companies</p>
        </div>
        <div className="text-center py-3">
          <p className="text-lg font-bold text-gray-900">4,607</p>
          <p className="text-xs text-gray-500">Collections</p>
        </div>
        <div className="text-center py-3">
          <p className="text-lg font-bold text-emerald-600">89.6%</p>
          <p className="text-xs text-gray-500">Avg On-Time</p>
        </div>
      </div>
    </div>
  );
}

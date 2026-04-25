export default function CompanyPerformance() {
  const companies = [
    { name: 'EcoClean Rwanda', collections: 1247, rating: 4.8, onTime: 96, color: 'bg-green-600' },
    { name: 'Green Solutions', collections: 1089, rating: 4.6, onTime: 94, color: 'bg-green-500' },
    { name: 'Waste Masters', collections: 892, rating: 4.4, onTime: 89, color: 'bg-yellow-500' },
    { name: 'City Clean Co', collections: 756, rating: 4.2, onTime: 87, color: 'bg-yellow-600' },
    { name: 'Rapid Waste', collections: 623, rating: 3.9, onTime: 82, color: 'bg-orange-500' },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Company Performance</h2>
        <p className="text-sm text-gray-600">Collection companies ranked by efficiency</p>
      </div>

      <div className="space-y-4">
        {companies.map((company, index) => (
          <div key={index} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-700">
                  #{index + 1}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{company.name}</h3>
                  <p className="text-sm text-gray-600">{company.collections} collections</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1">
                  <span className="text-yellow-500">⭐</span>
                  <span className="font-semibold text-gray-900">{company.rating}</span>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>On-Time Rate</span>
                  <span>{company.onTime}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`${company.color} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${company.onTime}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Efficiency</span>
                  <span>{Math.round((company.rating / 5) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`${company.color} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${(company.rating / 5) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mt-3">
              <button className="flex-1 text-xs py-2 px-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                View Details
              </button>
              <button className="flex-1 text-xs py-2 px-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors">
                Contact
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200 grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-xl font-bold text-gray-900">5</p>
          <p className="text-xs text-gray-600">Active Companies</p>
        </div>
        <div className="text-center">
          <p className="text-xl font-bold text-gray-900">4,607</p>
          <p className="text-xs text-gray-600">Total Collections</p>
        </div>
        <div className="text-center">
          <p className="text-xl font-bold text-green-600">89.6%</p>
          <p className="text-xs text-gray-600">Avg On-Time</p>
        </div>
      </div>
    </div>
  );
}

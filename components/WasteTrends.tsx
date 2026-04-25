interface WasteTrendsProps {
  period: string;
}

export default function WasteTrends({ period }: WasteTrendsProps) {
  const monthlyData = [
    { month: 'Jan', collected: 142, recycled: 45 },
    { month: 'Feb', collected: 138, recycled: 48 },
    { month: 'Mar', collected: 155, recycled: 52 },
    { month: 'Apr', collected: 148, recycled: 50 },
    { month: 'May', collected: 162, recycled: 58 },
    { month: 'Jun', collected: 157, recycled: 55 },
  ];

  const maxValue = Math.max(...monthlyData.map(d => d.collected));

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Waste Collection Trends</h2>
        <p className="text-sm text-gray-600">Track collection over time - {period}</p>
      </div>

      {/* Chart */}
      <div className="mb-6">
        <div className="flex items-end justify-between h-64 gap-4">
          {monthlyData.map((data, index) => {
            const collectedHeight = (data.collected / maxValue) * 100;
            const recycledHeight = (data.recycled / maxValue) * 100;

            return (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex items-end justify-center gap-1 h-48">
                  {/* Collected Bar */}
                  <div className="relative flex-1 bg-gray-100 rounded-t-lg overflow-hidden">
                    <div
                      className="absolute bottom-0 w-full bg-green-700 rounded-t-lg transition-all duration-500 hover:bg-green-800 group"
                      style={{ height: `${collectedHeight}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {data.collected}t
                      </div>
                    </div>
                  </div>

                  {/* Recycled Bar */}
                  <div className="relative flex-1 bg-gray-100 rounded-t-lg overflow-hidden">
                    <div
                      className="absolute bottom-0 w-full bg-green-400 rounded-t-lg transition-all duration-500 hover:bg-green-500 group"
                      style={{ height: `${recycledHeight}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {data.recycled}t
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs font-medium text-gray-600">{data.month}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-700 rounded"></div>
          <span className="text-sm text-gray-600">Total Collected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-400 rounded"></div>
          <span className="text-sm text-gray-600">Recycled</span>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">157t</p>
          <p className="text-xs text-gray-600">This Month</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">+8.2%</p>
          <p className="text-xs text-gray-600">Growth</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">35%</p>
          <p className="text-xs text-gray-600">Recycled</p>
        </div>
      </div>
    </div>
  );
}

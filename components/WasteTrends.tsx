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
    { month: 'Jun', collected: 157, recycled: 55 },
  ];

  const isEmpty = period === 'This Year' ? true : false; // Mock empty state demonstration
  const maxValue = isEmpty ? 0 : Math.max(...monthlyData.map((d) => d.collected));

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Waste Collection Trends</h2>
        <p className="text-xs text-gray-500 mt-0.5">{period}</p>
      </div>

      <div className="px-6 pt-4 pb-2">
        <div className="flex items-end justify-between h-40 gap-3">
          {isEmpty ? (
             <div className="w-full h-full flex items-center justify-center text-sm text-gray-500 italic">No data available for this period.</div>
          ) : monthlyData.map((data, index) => {
            const collectedH = (data.collected / maxValue) * 100;
            const recycledH = (data.recycled / maxValue) * 100;
            return (
              <div key={index} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end justify-center gap-0.5 h-32">
                  <div className="relative flex-1 flex items-end">
                    <div
                      className="w-full bg-[#0d2b1e] rounded-t hover:opacity-80 transition-opacity"
                      style={{ height: `${collectedH}%` }}
                      title={`${data.collected}t collected`}
                    />
                  </div>
                  <div className="relative flex-1 flex items-end">
                    <div
                      className="w-full bg-emerald-400 rounded-t hover:opacity-80 transition-opacity"
                      style={{ height: `${recycledH}%` }}
                      title={`${data.recycled}t recycled`}
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500">{data.month}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-[#0d2b1e] rounded-sm" />
          <span className="text-xs text-gray-500">Total Collected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-400 rounded-sm" />
          <span className="text-xs text-gray-500">Recycled</span>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100">
        <div className="text-center py-3">
          <p className="text-lg font-bold text-gray-900">157t</p>
          <p className="text-xs text-gray-500">This Month</p>
        </div>
        <div className="text-center py-3">
          <p className="text-lg font-bold text-emerald-600">+8.2%</p>
          <p className="text-xs text-gray-500">Growth</p>
        </div>
        <div className="text-center py-3">
          <p className="text-lg font-bold text-gray-900">35%</p>
          <p className="text-xs text-gray-500">Recycled</p>
        </div>
      </div>
    </div>
  );
}

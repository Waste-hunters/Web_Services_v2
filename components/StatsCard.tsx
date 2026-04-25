interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: string;
}

export default function StatsCard({ title, value, change, positive, icon }: StatsCardProps) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
          <span className="text-2xl">{icon}</span>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            positive
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {change}
        </span>
      </div>
      <p className="text-gray-600 text-sm mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-1">vs Last Month</p>
    </div>
  );
}

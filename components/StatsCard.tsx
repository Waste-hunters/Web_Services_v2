import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  subtitle?: string;
}

// Mini bar chart — purely decorative, matches template style
function MiniBarChart({ positive }: { positive: boolean }) {
  const bars = [40, 65, 50, 80, 60, 90, 70];
  return (
    <div className="flex items-end gap-0.5 h-8">
      {bars.map((h, i) => (
        <div
          key={i}
          className={`w-1.5 rounded-sm ${positive ? 'bg-emerald-500' : 'bg-amber-400'}`}
          style={{ height: `${h}%`, opacity: i === bars.length - 1 ? 1 : 0.5 + i * 0.07 }}
        />
      ))}
    </div>
  );
}

export default function StatsCard({ title, value, change, positive, subtitle }: StatsCardProps) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{title}</p>
        <MiniBarChart positive={positive} />
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
      <div className="flex items-center gap-1">
        {positive ? (
          <TrendingUp className="w-3 h-3 text-emerald-600" />
        ) : (
          <TrendingDown className="w-3 h-3 text-amber-500" />
        )}
        <span className={`text-xs font-medium ${positive ? 'text-emerald-600' : 'text-amber-500'}`}>
          {change}
        </span>
        <span className="text-xs text-gray-400">vs last month</span>
      </div>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

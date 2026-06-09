'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  subtitle?: string;
}

function MiniBarChart({ positive }: { positive: boolean }) {
  const bars = [40, 65, 50, 80, 60, 90, 70];
  const [hovered, setHovered] = useState<number | null>(null);
  const base = positive ? '#10b981' : '#fbbf24';

  return (
    <div className="flex items-end gap-0.5 h-8">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          className="w-1.5 rounded-sm cursor-pointer origin-bottom"
          style={{
            backgroundColor: hovered === i ? base : `${base}${hovered === null || hovered === i ? 'ff' : '55'}`,
          }}
          initial={{ height: 0 }}
          animate={{
            height: `${h}%`,
            scaleY: hovered === i ? 1.15 : 1,
          }}
          transition={{
            height: { duration: 0.5, delay: i * 0.04 },
            scaleY: { type: 'spring', stiffness: 400, damping: 20 },
          }}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
        />
      ))}
    </div>
  );
}

export default function StatsCard({ title, value, change, positive, subtitle }: StatsCardProps) {
  return (
    <motion.div
      className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-100 transition-shadow"
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{title}</p>
        <MiniBarChart positive={positive} />
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-1 tabular-nums">{value}</p>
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
    </motion.div>
  );
}

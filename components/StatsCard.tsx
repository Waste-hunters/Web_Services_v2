'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Building2, Map, Trash2, AlertTriangle, TrendingUp, TrendingDown,
  DollarSign, Activity, FileCheck, Truck, Percent, Recycle, Clock, Wallet, ShieldCheck
} from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  subtitle?: string;
  variant?: 'light' | 'dark';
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

const getCardTheme = (title: string, positive: boolean) => {
  const t = title.toLowerCase();
  if (t.includes('user') || t.includes('seller')) {
    return {
      Icon: Users,
      bg: 'bg-blue-50 border border-blue-100/50',
      iconColor: 'text-blue-600',
      glow: 'shadow-blue-500/5 hover:shadow-blue-500/10'
    };
  }
  if (t.includes('compani') || t.includes('company')) {
    return {
      Icon: Building2,
      bg: 'bg-emerald-50 border border-emerald-100/50',
      iconColor: 'text-emerald-600',
      glow: 'shadow-emerald-500/5 hover:shadow-emerald-500/10'
    };
  }
  if (t.includes('area') || t.includes('portal') || t.includes('map') || t.includes('region')) {
    return {
      Icon: Map,
      bg: 'bg-indigo-50 border border-indigo-100/50',
      iconColor: 'text-indigo-600',
      glow: 'shadow-indigo-500/5 hover:shadow-indigo-500/10'
    };
  }
  if (t.includes('waste') || t.includes('weight') || t.includes('volume') || t.includes('bin') || t.includes('kg')) {
    return {
      Icon: Recycle,
      bg: 'bg-emerald-50 border border-emerald-100/50',
      iconColor: 'text-emerald-600',
      glow: 'shadow-emerald-500/5 hover:shadow-emerald-500/10'
    };
  }
  if (t.includes('driver') || t.includes('truck') || t.includes('route')) {
    return {
      Icon: Truck,
      bg: 'bg-sky-50 border border-sky-100/50',
      iconColor: 'text-sky-600',
      glow: 'shadow-sky-500/5 hover:shadow-sky-500/10'
    };
  }
  if (t.includes('alert') || t.includes('overdue') || t.includes('outstanding') || t.includes('partial') || t.includes('attention') || t.includes('needs')) {
    return {
      Icon: AlertTriangle,
      bg: 'bg-rose-50 border border-rose-100/50',
      iconColor: 'text-rose-600',
      glow: 'shadow-rose-500/5 hover:shadow-rose-500/10'
    };
  }
  if (t.includes('revenue') || t.includes('sale') || t.includes('collected') || t.includes('paid') || t.includes('wallet') || t.includes('balance') || t.includes('rwf')) {
    return {
      Icon: Wallet,
      bg: 'bg-amber-50 border border-amber-100/50',
      iconColor: 'text-amber-600',
      glow: 'shadow-amber-500/5 hover:shadow-amber-500/10'
    };
  }
  if (t.includes('compliance') || t.includes('score') || t.includes('rema')) {
    return {
      Icon: ShieldCheck,
      bg: 'bg-purple-50 border border-purple-100/50',
      iconColor: 'text-purple-600',
      glow: 'shadow-purple-500/5 hover:shadow-purple-500/10'
    };
  }
  if (t.includes('rate') || t.includes('percent') || t.includes('share')) {
    return {
      Icon: Percent,
      bg: 'bg-teal-50 border border-teal-100/50',
      iconColor: 'text-teal-600',
      glow: 'shadow-teal-500/5 hover:shadow-teal-500/10'
    };
  }
  if (t.includes('pending') || t.includes('collection') || t.includes('time') || t.includes('hour')) {
    return {
      Icon: Clock,
      bg: 'bg-orange-50 border border-orange-100/50',
      iconColor: 'text-orange-600',
      glow: 'shadow-orange-500/5 hover:shadow-orange-500/10'
    };
  }
  return {
    Icon: Activity,
    bg: positive ? 'bg-emerald-50 border border-emerald-100/50' : 'bg-amber-50 border border-amber-100/50',
    iconColor: positive ? 'text-emerald-600' : 'text-amber-600',
    glow: positive ? 'shadow-emerald-500/5 hover:shadow-emerald-500/10' : 'shadow-amber-500/5 hover:shadow-amber-500/10'
  };
};

export default function StatsCard({ title, value, change, positive, subtitle, variant = 'light' }: StatsCardProps) {
  const { Icon, bg, iconColor, glow } = getCardTheme(title, positive);

  const isDark = variant === 'dark';
  
  // Custom dark styles for the developer dashboard
  const cardBg = isDark ? 'bg-black/40 border-emerald-900/30 shadow-black/50 backdrop-blur-md text-white' : 'bg-white border-gray-100 shadow-sm';
  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const titleColor = isDark ? 'text-emerald-400/80' : 'text-gray-500';
  const subTextColor = isDark ? 'text-emerald-500/50' : 'text-gray-400';
  const borderColor = isDark ? 'border-emerald-900/50' : 'border-gray-50';

  return (
    <motion.div
      className={`rounded-2xl p-5 border transition-all relative overflow-hidden ${cardBg} ${glow}`}
      whileHover={{ y: -4, border: isDark ? '1px solid rgba(52, 211, 153, 0.4)' : '1px solid rgba(16, 185, 129, 0.2)' }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
    >
      {/* Background soft glow decoration */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-[0.03] pointer-events-none transition-all ${iconColor.replace('text-', 'bg-')}`} />

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform hover:scale-105 shrink-0 ${isDark ? 'bg-emerald-950/40 border border-emerald-800/30' : bg}`}>
            <Icon className={`w-5 h-5 ${isDark ? 'text-emerald-400' : iconColor}`} />
          </div>
          <p className={`text-xs font-bold uppercase tracking-wider ${titleColor}`}>{title}</p>
        </div>
        <MiniBarChart positive={positive} />
      </div>

      <div className="flex items-baseline gap-1.5 mb-1.5">
        <p className={`text-2xl font-black tracking-tight tabular-nums ${textColor}`}>{value}</p>
      </div>

      <div className="flex items-center gap-1.5">
        <div className={`flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
          positive 
            ? (isDark ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border border-emerald-100/20')
            : (isDark ? 'bg-red-900/40 text-red-400 border border-red-500/20' : 'bg-rose-50 text-rose-600 border border-rose-100/20')
        }`}>
          {positive ? (
            <TrendingUp className="w-2.5 h-2.5" />
          ) : (
            <TrendingDown className="w-2.5 h-2.5" />
          )}
          <span>{change}</span>
        </div>
        <span className={`text-[10px] font-semibold tracking-wide uppercase ${subTextColor}`}>vs last month</span>
      </div>

      {subtitle && <p className={`text-[11px] font-medium mt-2 border-t pt-2 ${subTextColor} ${borderColor}`}>{subtitle}</p>}
    </motion.div>
  );
}

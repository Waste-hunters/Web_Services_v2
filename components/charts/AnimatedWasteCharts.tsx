'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── Animated kg counter ─── */
function AnimatedKg({
  value,
  active,
  unit = 'kg',
  className = '',
}: {
  value: number;
  active: boolean;
  unit?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) {
      let resetActive = true;
      Promise.resolve().then(() => {
        if (resetActive) setDisplay(0);
      });
      return () => {
        resetActive = false;
      };
    }
    const startTime = performance.now();
    const duration = 500;
    let frame: number;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value]);

  return (
    <span className={className}>
      {display.toLocaleString()}
      <span className="text-[0.65em] font-semibold opacity-80 ml-0.5">{unit}</span>
    </span>
  );
}

/* ─── Floating tooltip pill ─── */
function KgTooltip({
  label,
  value,
  sublabel,
  color,
  visible,
}: {
  label: string;
  value: number;
  sublabel?: string;
  color: string;
  visible: boolean;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 450, damping: 26 }}
          className="absolute -top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
        >
          <div
            className="relative px-3 py-2 rounded-2xl border border-slate-800/80 backdrop-blur-md min-w-[96px] text-center bg-slate-950/95"
            style={{
              boxShadow: `0 10px 25px -5px rgba(0,0,0,0.5), 0 0 12px ${color}22`
            }}
          >
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
              {label}
            </p>
            <p className="text-sm font-black leading-none tabular-nums" style={{ color }}>
              <AnimatedKg value={value} active={visible} unit="kg" />
            </p>
            {sublabel && (
              <p className="text-[9px] text-slate-400 mt-1 font-semibold leading-none">{sublabel}</p>
            )}
            <div
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border-r border-b border-slate-800/80 bg-slate-950"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export interface BarChartItem {
  label: string;
  value: number;
  sublabel?: string;
  color?: string;
}

const DEFAULT_PALETTE = ['#113222', '#166534', '#059669', '#10b981', '#34d399', '#6ee7b7'];

/* ─── Vertical bar chart ─── */
export function AnimatedVerticalBarChart({
  data,
  height = 160,
  barClassName = '',
  defaultColor = '#113222',
  stagger = true,
}: {
  data: BarChartItem[];
  height?: number;
  barClassName?: string;
  defaultColor?: string;
  stagger?: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="relative w-full" style={{ height }}>
      {/* Horizontal Dash Grid Lines */}
      <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40 z-0">
        <div className="border-t border-dashed border-gray-100 w-full h-0" />
        <div className="border-t border-dashed border-gray-100 w-full h-0" />
        <div className="border-t border-dashed border-gray-100 w-full h-0" />
        <div className="border-t border-dashed border-gray-100 w-full h-0" />
      </div>

      <div className="relative flex items-end justify-between gap-2 sm:gap-3 h-full z-10">
        {data.map((item, i) => {
          const pct = (item.value / max) * 100;
          const color = item.color || defaultColor;
          const isHovered = hovered === i;
          const isDimmed = hovered !== null && !isHovered;

          return (
            <div
              key={item.label}
              className="flex-1 flex flex-col items-center gap-2 h-full min-w-0"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <div className="relative flex-1 w-full flex items-end justify-center min-h-0">
                <KgTooltip
                  label={item.label}
                  value={item.value}
                  sublabel={item.sublabel}
                  color={color}
                  visible={isHovered}
                />
                <motion.div
                  className={`relative w-full max-w-[48px] rounded-t-xl cursor-pointer origin-bottom ${barClassName}`}
                  style={{
                    background: isHovered
                      ? `linear-gradient(180deg, ${color} 0%, ${color}aa 100%)`
                      : `linear-gradient(180deg, ${color}dd 0%, ${color}77 100%)`,
                    boxShadow: isHovered
                      ? `0 -4px 20px ${color}55, 0 4px 12px ${color}22`
                      : 'none',
                  }}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: `${Math.max(pct, 4)}%`,
                    opacity: isDimmed ? 0.45 : 1,
                    scaleX: isHovered ? 1.08 : 1,
                    scaleY: isHovered ? 1.02 : 1,
                  }}
                  transition={{
                    height: {
                      duration: 0.7,
                      delay: stagger ? i * 0.06 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    opacity: { duration: 0.2 },
                    scaleX: { type: 'spring', stiffness: 400, damping: 22 },
                    scaleY: { type: 'spring', stiffness: 400, damping: 22 },
                  }}
                  whileTap={{ scale: 0.96 }}
                >
                  {isHovered && (
                    <motion.div
                      className="absolute inset-0 rounded-t-xl overflow-hidden"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <motion.div
                        className="absolute inset-x-0 h-1/3 bg-gradient-to-b from-white/30 to-transparent"
                        animate={{ y: ['-100%', '200%'] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      />
                    </motion.div>
                  )}
                </motion.div>
              </div>
              <motion.span
                className={`text-xs font-semibold truncate w-full text-center transition-colors ${
                  isHovered ? 'text-gray-900 font-bold' : 'text-gray-400'
                }`}
                animate={{ scale: isHovered ? 1.05 : 1 }}
              >
                {item.label}
              </motion.span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Horizontal bar chart (waste by type) ─── */
export function AnimatedHorizontalBarChart({
  data,
  colorMap,
}: {
  data: Array<{ type: string; label: string; kg: number; percent: number }>;
  colorMap?: Record<string, string>;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const maxKg = Math.max(...data.map((d) => d.kg), 1);
  const defaultColors: Record<string, string> = {
    organic: '#84cc16',
    plastic: '#3b82f6',
    paper: '#f59e0b',
    glass: '#06b6d4',
    metal: '#64748b',
    hazardous: '#ef4444',
    other: '#a78bfa',
    ...colorMap,
  };

  return (
    <div className="space-y-4">
      {data.map((item, i) => {
        const color = defaultColors[item.type] || '#166534';
        const isHovered = hovered === item.type;
        const isDimmed = hovered !== null && !isHovered;
        const widthPct = (item.kg / maxKg) * 100;

        return (
          <div
            key={item.type}
            className="group"
            onMouseEnter={() => setHovered(item.type)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="flex justify-between items-center mb-1.5 gap-2">
              <span
                className={`text-sm font-semibold transition-colors ${
                  isHovered ? 'text-gray-900' : 'text-gray-700'
                }`}
              >
                {item.label}
              </span>
              <motion.div
                className="flex items-center gap-1.5 shrink-0"
                animate={{ scale: isHovered ? 1.05 : 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <span
                  className={`text-sm font-black tabular-nums transition-colors ${
                    isHovered ? 'text-emerald-700' : 'text-gray-800'
                  }`}
                >
                  <AnimatedKg value={item.kg} active={isHovered} />
                </span>
                <span className="text-xs text-gray-400 font-medium">({item.percent}%)</span>
              </motion.div>
            </div>
            <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full cursor-pointer"
                style={{
                  background: isHovered
                    ? `linear-gradient(90deg, ${color}, ${color}cc)`
                    : `linear-gradient(90deg, ${color}dd, ${color}99)`,
                  boxShadow: isHovered ? `0 0 16px ${color}66` : 'none',
                }}
                initial={{ width: 0 }}
                animate={{
                  width: `${widthPct}%`,
                  opacity: isDimmed ? 0.4 : 1,
                }}
                transition={{
                  width: { duration: 0.8, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.2 },
                }}
                whileHover={{ scaleY: 1.15 }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Dual-series vertical chart ─── */
export interface DualBarItem {
  label: string;
  primary: number;
  secondary: number;
  primaryLabel?: string;
  secondaryLabel?: string;
}

export function AnimatedDualBarChart({
  data,
  primaryColor = '#113222',
  secondaryColor = '#34d399',
  height = 160,
}: {
  data: DualBarItem[];
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
}) {
  const [hovered, setHovered] = useState<{ index: number; series: 'primary' | 'secondary' } | null>(
    null
  );
  const max = Math.max(...data.flatMap((d) => [d.primary, d.secondary]), 1);

  const handleHover = useCallback((index: number, series: 'primary' | 'secondary' | null) => {
    setHovered(series === null ? null : { index, series });
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative w-full">
        {/* Horizontal Dash Grid Lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40 z-0" style={{ height }}>
          <div className="border-t border-dashed border-gray-100 w-full h-0" />
          <div className="border-t border-dashed border-gray-100 w-full h-0" />
          <div className="border-t border-dashed border-gray-100 w-full h-0" />
          <div className="border-t border-dashed border-gray-100 w-full h-0" />
        </div>

        <div className="relative flex items-end justify-between gap-2 sm:gap-3 z-10" style={{ height }}>
          {data.map((item, i) => {
            const primaryPct = (item.primary / max) * 100;
            const secondaryPct = (item.secondary / max) * 100;
            const rowHovered = hovered?.index === i;
            const primaryActive = hovered?.index === i && hovered?.series === 'primary';
            const secondaryActive = hovered?.index === i && hovered?.series === 'secondary';
            const isDimmed = hovered !== null && hovered.index !== i;

            return (
              <div key={item.label} className="flex-1 flex flex-col items-center gap-2 h-full min-w-0">
                <div className="relative flex-1 w-full flex items-end justify-center gap-0.5 min-h-0">
                  {/* Primary bar */}
                  <div
                    className="relative flex-1 flex items-end justify-center h-full max-w-[22px]"
                    onMouseEnter={() => handleHover(i, 'primary')}
                    onMouseLeave={() => handleHover(i, null)}
                  >
                    <KgTooltip
                      label={item.primaryLabel || 'Collected'}
                      value={item.primary}
                      sublabel={item.label}
                      color={primaryColor}
                      visible={primaryActive}
                    />
                    <motion.div
                      className="w-full rounded-t-md cursor-pointer origin-bottom"
                      style={{
                        background: primaryActive
                          ? primaryColor
                          : `${primaryColor}cc`,
                        boxShadow: primaryActive ? `0 -4px 16px ${primaryColor}55` : 'none',
                      }}
                      initial={{ height: 0 }}
                      animate={{
                        height: `${Math.max(primaryPct, 3)}%`,
                        opacity: isDimmed ? 0.4 : 1,
                        scaleX: primaryActive ? 1.1 : 1,
                      }}
                      transition={{
                        height: { duration: 0.65, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] },
                        scaleX: { type: 'spring', stiffness: 400, damping: 22 },
                      }}
                    />
                  </div>
                  {/* Secondary bar */}
                  <div
                    className="relative flex-1 flex items-end justify-center h-full max-w-[22px]"
                    onMouseEnter={() => handleHover(i, 'secondary')}
                    onMouseLeave={() => handleHover(i, null)}
                  >
                    <KgTooltip
                      label={item.secondaryLabel || 'Recycled'}
                      value={item.secondary}
                      sublabel={item.label}
                      color={secondaryColor}
                      visible={secondaryActive}
                    />
                    <motion.div
                      className="w-full rounded-t-md cursor-pointer origin-bottom"
                      style={{
                        background: secondaryActive ? secondaryColor : `${secondaryColor}cc`,
                        boxShadow: secondaryActive ? `0 -4px 16px ${secondaryColor}55` : 'none',
                      }}
                      initial={{ height: 0 }}
                      animate={{
                        height: `${Math.max(secondaryPct, 3)}%`,
                        opacity: isDimmed ? 0.4 : 1,
                        scaleX: secondaryActive ? 1.1 : 1,
                      }}
                      transition={{
                        height: { duration: 0.65, delay: i * 0.05 + 0.03, ease: [0.22, 1, 0.36, 1] },
                        scaleX: { type: 'spring', stiffness: 400, damping: 22 },
                      }}
                    />
                  </div>
                </div>
                <motion.span
                  className={`text-xs font-semibold ${rowHovered ? 'text-gray-900 font-bold' : 'text-gray-400'}`}
                >
                  {item.label}
                </motion.span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: primaryColor }} />
          <span className="text-xs text-slate-500 font-bold">Collected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: secondaryColor }} />
          <span className="text-xs text-slate-500 font-bold">Recycled</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Donut segment hover chart ─── */
export function AnimatedDonutChart({
  segments,
}: {
  segments: Array<{ label: string; value: number; color: string; unit?: string }>;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const slices = segments.reduce<
    Array<{
      seg: { label: string; value: number; color: string; unit?: string };
      dash: number;
      currentOffset: number;
    }>
  >((acc, seg) => {
    const currentOffset = acc.reduce((sum, item) => sum + item.dash, 0);
    const pct = total > 0 ? seg.value / total : 0;
    const dash = pct * circumference;
    acc.push({ seg, dash, currentOffset });
    return acc;
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-44 h-44 shrink-0">
        <svg viewBox="0 0 100 100" className="-rotate-90 w-full h-full">
          {slices.map(({ seg, dash, currentOffset }, i) => {
            const isHovered = hovered === i;
            const isDimmed = hovered !== null && !isHovered;

            return (
              <motion.circle
                key={seg.label}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? 20 : 16}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-currentOffset}
                className="cursor-pointer"
                animate={{ opacity: isDimmed ? 0.35 : 1 }}
                transition={{ duration: 0.2 }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <AnimatePresence mode="wait">
            {hovered !== null ? (
              <motion.div
                key="hover"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="text-center"
              >
                <p className="text-lg font-black text-gray-900 tabular-nums leading-none">
                  <AnimatedKg
                    value={segments[hovered].value}
                    active
                    unit={segments[hovered].unit || 'kg'}
                  />
                </p>
                <p className="text-[10px] text-gray-500 font-semibold mt-1 max-w-[80px] truncate">
                  {segments[hovered].label}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="total"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center"
              >
                <p className="text-xl font-black text-gray-900 tabular-nums">
                  {total.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 font-medium">kg total</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex-1 space-y-2 w-full">
        {segments.map((seg, i) => (
          <div
            key={seg.label}
            className={`flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer ${
              hovered === i ? 'bg-gray-50' : ''
            }`}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="text-sm font-medium text-gray-800">{seg.label}</span>
            </div>
            <motion.span
              className="text-sm font-bold text-gray-900 tabular-nums"
              animate={{ scale: hovered === i ? 1.08 : 1 }}
            >
              <AnimatedKg value={seg.value} active={hovered === i} unit={seg.unit || 'kg'} />
            </motion.span>
          </div>
        ))}
      </div>
    </div>
  );
}

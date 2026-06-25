'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, MapPin } from 'lucide-react';

const regions = [
  { id: 'gasabo', name: 'Gasabo District', path: 'M 100 50 Q 150 20 200 50 T 250 150 Q 200 200 150 150 T 100 50 Z', color: 'fill-emerald-500/20 hover:fill-emerald-400/40' },
  { id: 'nyarugenge', name: 'Nyarugenge District', path: 'M 50 150 Q 100 100 150 150 T 150 250 Q 100 300 50 250 T 50 150 Z', color: 'fill-teal-500/20 hover:fill-teal-400/40' },
  { id: 'kicukiro', name: 'Kicukiro District', path: 'M 150 150 Q 200 100 250 150 T 300 250 Q 250 300 200 250 T 150 150 Z', color: 'fill-cyan-500/20 hover:fill-cyan-400/40' },
];

const bins = [
  { id: 1, x: 150, y: 80, status: 'critical', capacity: 95 },
  { id: 2, x: 180, y: 120, status: 'warning', capacity: 75 },
  { id: 3, x: 120, y: 180, status: 'normal', capacity: 30 },
  { id: 4, x: 100, y: 220, status: 'critical', capacity: 98 },
  { id: 5, x: 200, y: 180, status: 'normal', capacity: 45 },
  { id: 6, x: 220, y: 220, status: 'warning', capacity: 80 },
];

interface InteractiveKigaliMapProps {
  selectedRegion?: string;
  onRegionSelect?: (region: string) => void;
  isDistrictView?: boolean;
}

export default function InteractiveKigaliMap({ selectedRegion, onRegionSelect, isDistrictView }: InteractiveKigaliMapProps) {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [selectedBin, setSelectedBin] = useState<typeof bins[0] | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'text-red-500';
      case 'warning': return 'text-amber-500';
      case 'normal': return 'text-emerald-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'critical': return 'bg-red-500';
      case 'warning': return 'bg-amber-500';
      case 'normal': return 'bg-emerald-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="w-full h-full min-h-[400px] relative bg-[#0a192f] rounded-2xl overflow-hidden shadow-inner border border-white/5">
      
      {/* Map Header */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-lg border border-white/10">
        <MapPin className="w-4 h-4 text-emerald-400" />
        <span className="text-white text-xs font-semibold">Kigali City Overview</span>
      </div>

      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        {['critical', 'warning', 'normal'].map((status) => (
          <div key={status} className="flex items-center gap-2 px-2 py-1 bg-black/40 backdrop-blur-md rounded border border-white/10 text-[10px] text-white/70 uppercase font-bold tracking-wider">
            <span className={`w-2 h-2 rounded-full ${getStatusBg(status)}`} />
            {status}
          </div>
        ))}
      </div>

      {/* SVG Canvas */}
      <svg viewBox="0 0 350 350" className="w-full h-full drop-shadow-2xl">
        {/* Regions */}
        <g stroke="rgba(255,255,255,0.1)" strokeWidth="2">
          {regions.map((region) => (
            <motion.path
              key={region.id}
              d={region.path}
              className={`${region.color} cursor-pointer transition-colors duration-300`}
              onMouseEnter={() => setHoveredRegion(region.name)}
              onMouseLeave={() => setHoveredRegion(null)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
            />
          ))}
        </g>

        {/* Region Label Overlay */}
        <AnimatePresence>
          {hoveredRegion && (
            <motion.text
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              x="175"
              y="30"
              textAnchor="middle"
              className="text-sm font-bold fill-white/80"
            >
              {hoveredRegion}
            </motion.text>
          )}
        </AnimatePresence>

        {/* Bins */}
        {bins.map((bin) => (
          <g key={bin.id} className="cursor-pointer" onClick={() => setSelectedBin(bin)}>
            {/* Pulse effect for critical/warning */}
            {(bin.status === 'critical' || bin.status === 'warning') && (
              <motion.circle
                cx={bin.x}
                cy={bin.y}
                r="8"
                className={`${getStatusColor(bin.status).replace('text-', 'fill-')} opacity-30`}
                animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            
            <circle
              cx={bin.x}
              cy={bin.y}
              r="4"
              className={`${getStatusColor(bin.status).replace('text-', 'fill-')}`}
            />
          </g>
        ))}
      </svg>

      {/* Selected Bin Tooltip */}
      <AnimatePresence>
        {selectedBin && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-2xl flex items-start gap-3 w-64"
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${getStatusBg(selectedBin.status).replace('bg-', 'bg-').replace('500', '500/20')} border ${getStatusBg(selectedBin.status).replace('bg-', 'border-')}`}>
              <AlertCircle className={`w-4 h-4 ${getStatusColor(selectedBin.status)}`} />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <p className="text-white text-sm font-bold">Smart Bin #{selectedBin.id}</p>
                <button onClick={() => setSelectedBin(null)} className="text-white/40 hover:text-white text-xs">✕</button>
              </div>
              <p className="text-white/60 text-xs mb-2">Location: Sector Area</p>
              
              <div className="w-full bg-white/10 rounded-full h-1.5 mb-1">
                <div 
                  className={`h-1.5 rounded-full ${getStatusBg(selectedBin.status)}`}
                  style={{ width: `${selectedBin.capacity}%` }}
                />
              </div>
              <p className="text-white/80 text-[10px] font-mono text-right">{selectedBin.capacity}% Full</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

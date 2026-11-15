'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { ConfusionMatrix, AccuracyRings, InferenceSpeedChart } from '@/components/charts/AIModelCharts';
import { motion, AnimatePresence } from 'framer-motion';

interface DetectionLog {
  timestamp: string;
  source?: string;
  waste_type: string;
  bin_section: string;
}

interface DetectionSummary {
  total_detections?: number;
  by_type?: {
    plastic?: number;
    organic?: number;
    metal_glass?: number;
  };
}

export default function DeveloperDashboard() {
  const [detections, setDetections] = useState<DetectionLog[]>([]);
  const [summary, setSummary] = useState<DetectionSummary | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const detRes = await fetch('http://localhost:8000/api/waste/detections?limit=20');
        const sumRes = await fetch('http://localhost:8000/api/waste/summary');
        if (detRes.ok) {
          const data = await detRes.json();
          setDetections(data.items || []);
        }
        if (sumRes.ok) {
          const data = await sumRes.json();
          setSummary(data);
        }
      } catch (e) {
        // AI-API might be offline or CORS blocked; fail silently to avoid Next.js error overlay
        console.warn("AI-API is not reachable. Ensure the backend is running on port 8000.", e);
      }
    };
    
    fetchStats();
    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, []);

  // Helpers to color-code waste types
  const getWasteColor = (type: string) => {
    switch (type) {
      case 'organic': return 'text-green-400';
      case 'plastic': return 'text-blue-400';
      case 'paper': return 'text-yellow-400';
      case 'metal_glass': return 'text-teal-400';
      case 'none': return 'text-gray-400';
      default: return 'text-emerald-500/50';
    }
  };

  return (
    <div className="h-screen bg-[#06140f] flex overflow-hidden font-sans">
      <Sidebar role="developer" />

      <div className="flex-1 p-4 h-full">
        {/* Main Dashboard Container */}
        <div className="bg-[#091b14] border border-emerald-900/40 rounded-2xl h-full overflow-y-auto p-8 shadow-2xl relative">
          
          {/* Subtle grid background for the developer feel */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none mix-blend-overlay"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#064e3b1a_1px,transparent_1px),linear-gradient(to_bottom,#064e3b1a_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <motion.h1 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 tracking-tight"
                >
                  AI Analytics Core
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-sm text-emerald-500/70 mt-1 font-mono uppercase tracking-widest flex items-center gap-2"
                >
                  System Status: <span className="text-emerald-400 font-bold drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]">ONLINE</span>
                  {detections.length > 0 && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>}
                </motion.p>
              </div>
              <div className="flex gap-3">
                <div className="px-4 py-2 bg-emerald-950/50 border border-emerald-800/50 rounded-lg text-emerald-400 text-xs font-mono font-bold shadow-inner">
                  v2.4.1 Model Loaded
                </div>
              </div>
            </div>

            {/* Top Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <StatsCard title="Total Detections" value={String(summary?.total_detections ?? 0)} change="Live" positive={true} variant="dark" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <StatsCard title="Plastics" value={String(summary?.by_type?.plastic ?? 0)} change="Live" positive={true} variant="dark" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <StatsCard title="Organics" value={String(summary?.by_type?.organic ?? 0)} change="Live" positive={true} variant="dark" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <StatsCard title="Metal & Glass" value={String(summary?.by_type?.metal_glass ?? 0)} change="Live" positive={true} variant="dark" />
              </motion.div>
            </div>

            {/* Main Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Left Column: Heatmap */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
                className="lg:col-span-2 bg-black/30 border border-emerald-900/30 rounded-xl p-6 backdrop-blur-md shadow-lg h-96 relative overflow-hidden"
              >
                {/* Glow effect */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
                
                <ConfusionMatrix />
              </motion.div>

              {/* Right Column: Accuracy Rings */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-black/30 border border-emerald-900/30 rounded-xl p-6 backdrop-blur-md shadow-lg h-96"
              >
                <AccuracyRings />
              </motion.div>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="bg-black/30 border border-emerald-900/30 rounded-xl p-6 backdrop-blur-md shadow-lg h-64"
              >
                <InferenceSpeedChart />
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="bg-black/30 border border-emerald-900/30 rounded-xl p-6 backdrop-blur-md shadow-lg h-64 flex flex-col relative overflow-hidden"
              >
                <h3 className="text-white font-bold text-lg mb-4 flex items-center justify-between">
                  <span>Real-time Detections</span>
                  <span className="text-xs px-2 py-1 bg-emerald-900/50 text-emerald-400 rounded-full font-mono">{detections.length} total</span>
                </h3>
                <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar relative z-10">
                  <AnimatePresence>
                    {detections.length > 0 ? (
                      detections.map((det, i) => (
                        <motion.div 
                          key={det.timestamp + '-' + i}
                          initial={{ opacity: 0, x: -20, backgroundColor: 'rgba(52, 211, 153, 0.2)' }}
                          animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(2, 44, 34, 0.2)' }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.5 }}
                          className="flex items-center justify-between p-3 rounded-lg border border-emerald-900/20 backdrop-blur-sm"
                        >
                          <div className="flex flex-col">
                            <span className={`font-bold capitalize ${getWasteColor(det.waste_type)}`}>
                              {det.waste_type}
                            </span>
                            <span className="text-emerald-500/50 text-xs font-mono">{det.bin_section}</span>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-white/60 text-xs">{det.source}</span>
                            <span className="text-emerald-500/40 text-[10px] font-mono">
                              {det.timestamp.replace(/_/, ' ')}
                            </span>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-emerald-500/40 pb-8">
                        <div className="text-4xl mb-2">◎</div>
                        <p className="text-sm font-mono">Waiting for objects...</p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}

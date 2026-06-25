'use client';

import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { ConfusionMatrix, AccuracyRings, InferenceSpeedChart } from '@/components/charts/AIModelCharts';
import { motion } from 'framer-motion';

export default function DeveloperDashboard() {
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
                  className="text-sm text-emerald-500/70 mt-1 font-mono uppercase tracking-widest"
                >
                  System Status: <span className="text-emerald-400 font-bold drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]">ONLINE</span>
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
                <StatsCard title="Total Inferences" value="1.2M" change="+42K" positive={true} variant="dark" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <StatsCard title="Global Accuracy" value="94.2%" change="+0.4%" positive={true} variant="dark" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <StatsCard title="False Positives" value="3.1%" change="-0.2%" positive={true} variant="dark" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <StatsCard title="Avg Latency" value="42ms" change="-3ms" positive={true} variant="dark" />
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
                className="bg-black/30 border border-emerald-900/30 rounded-xl p-6 backdrop-blur-md shadow-lg h-64 flex flex-col"
              >
                <h3 className="text-white font-bold text-lg mb-4">Latest Anomaly Logs</h3>
                <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                  {[
                    { time: '14:02:11', event: 'Confidence low (0.42) for Bin ID #802', type: 'warn' },
                    { time: '13:45:09', event: 'Unexpected object shape detected', type: 'error' },
                    { time: '12:12:44', event: 'Multiple items overlapping in view', type: 'warn' },
                    { time: '11:05:01', event: 'Camera lens obscured on Bin ID #110', type: 'error' },
                  ].map((log, i) => (
                    <div key={i} className="flex gap-3 text-xs p-2 rounded bg-emerald-950/20 border border-emerald-900/20">
                      <span className="text-emerald-500/50 font-mono">{log.time}</span>
                      <span className={log.type === 'error' ? 'text-red-400' : 'text-yellow-400'}>{log.event}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}

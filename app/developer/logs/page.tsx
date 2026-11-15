'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { motion } from 'framer-motion';

interface DetectionLog {
  timestamp: string;
  source?: string;
  waste_type: string;
  bin_section: string;
}

export default function ModelLogs() {
  const [logs, setLogs] = useState<DetectionLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/waste/detections');
        if (res.ok) {
          const data = await res.json();
          setLogs(data.items || []);
        }
      } catch (e) {
        // AI-API might be offline or CORS blocked; fail silently to avoid Next.js error overlay
        console.warn("AI-API is not reachable. Ensure the backend is running on port 8000.", e);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000); // Polling every 5s for logs
    return () => clearInterval(interval);
  }, []);

  const getWasteColor = (type: string) => {
    switch (type) {
      case 'organic': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'plastic': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'paper': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'metal_glass': return 'text-teal-400 bg-teal-400/10 border-teal-400/20';
      case 'none': return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
      default: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  return (
    <div className="h-screen bg-[#06140f] flex overflow-hidden font-sans">
      <Sidebar role="developer" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-[#091b14] border border-emerald-900/40 rounded-2xl h-full overflow-y-auto p-8 shadow-2xl relative">
          
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none mix-blend-overlay"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <motion.h1 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 tracking-tight"
                >
                  Model Inference Logs
                </motion.h1>
                <p className="text-sm text-emerald-500/70 mt-1 font-mono tracking-wide">
                  Complete history of AI classifications and confidence reports
                </p>
              </div>
              <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-emerald-950/50 hover:bg-emerald-900/50 border border-emerald-800/50 rounded-lg text-emerald-400 text-xs font-mono font-bold transition-all"
              >
                Refresh Logs
              </button>
            </div>

            <div className="bg-black/30 border border-emerald-900/30 rounded-xl overflow-hidden backdrop-blur-md shadow-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-emerald-900/30 bg-emerald-950/20">
                    <th className="p-4 text-xs font-mono text-emerald-500/70 uppercase tracking-widest">Timestamp</th>
                    <th className="p-4 text-xs font-mono text-emerald-500/70 uppercase tracking-widest">Image Source</th>
                    <th className="p-4 text-xs font-mono text-emerald-500/70 uppercase tracking-widest">Classification</th>
                    <th className="p-4 text-xs font-mono text-emerald-500/70 uppercase tracking-widest">Bin Section</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-emerald-500/50 font-mono text-sm">
                        Loading inference logs...
                      </td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-emerald-500/50 font-mono text-sm">
                        No detections found in current session.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log, idx) => (
                      <motion.tr 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={log.timestamp + '-' + idx} 
                        className="border-b border-emerald-900/10 hover:bg-emerald-900/10 transition-colors"
                      >
                        <td className="p-4 text-sm text-emerald-100/70 font-mono">
                          {log.timestamp.replace(/_/, ' ')}
                        </td>
                        <td className="p-4 text-sm text-white/60 font-mono capitalize">
                          {log.source || 'Unknown'}
                        </td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono border capitalize ${getWasteColor(log.waste_type)}`}>
                            {log.waste_type}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-emerald-400/80">
                          {log.bin_section}
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

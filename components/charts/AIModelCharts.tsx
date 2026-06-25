'use client';

import { motion } from 'framer-motion';

const wasteTypes = ['Plastic', 'Organic', 'Glass', 'Metal', 'Paper'];

const confusionMatrix = [
  // Plastic, Organic, Glass, Metal, Paper
  [0.92, 0.02, 0.01, 0.01, 0.04], // Actual Plastic
  [0.01, 0.95, 0.01, 0.01, 0.02], // Actual Organic
  [0.03, 0.01, 0.88, 0.05, 0.03], // Actual Glass
  [0.01, 0.01, 0.03, 0.94, 0.01], // Actual Metal
  [0.05, 0.02, 0.01, 0.01, 0.91], // Actual Paper
];

const getCellColor = (value: number, isDiagonal: boolean) => {
  if (isDiagonal) {
    // True positives (strong greens)
    if (value > 0.9) return 'bg-emerald-400';
    if (value > 0.8) return 'bg-emerald-500';
    return 'bg-emerald-600';
  } else {
    // False positives/negatives (fainter greens/yellows to highlight errors)
    if (value > 0.04) return 'bg-emerald-800/80';
    if (value > 0.02) return 'bg-emerald-900/60';
    if (value > 0.0) return 'bg-emerald-950/40';
    return 'bg-transparent';
  }
};

export function ConfusionMatrix() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4">
      <div className="mb-4 text-center">
        <h3 className="text-white font-bold text-lg">Classification Heatmap</h3>
        <p className="text-emerald-400/60 text-xs">Model Confusion Matrix (Normalized)</p>
      </div>

      <div className="relative border border-emerald-900/50 rounded-xl bg-black/40 p-4 pt-8 backdrop-blur-sm mt-2">
        {/* Top Labels - Predicted */}
        <div className="flex ml-16 mb-2">
          {wasteTypes.map((type, i) => (
            <div key={`col-${i}`} className="w-12 text-[10px] text-emerald-300 font-semibold uppercase tracking-wider -rotate-45 origin-bottom-left whitespace-nowrap flex items-end justify-center translate-x-2">
              {type}
            </div>
          ))}
        </div>

        <div className="flex">
          {/* Side Labels - Actual */}
          <div className="flex flex-col mr-2 mt-0">
            {wasteTypes.map((type, i) => (
              <div key={`row-${i}`} className="h-12 flex items-center justify-end pr-2 text-[10px] text-emerald-300 font-semibold uppercase tracking-wider w-14">
                {type}
              </div>
            ))}
          </div>

          {/* Matrix Grid */}
          <div className="grid grid-cols-5 gap-1 bg-emerald-950/20 p-1 rounded-lg border border-emerald-900/30">
            {confusionMatrix.map((row, i) =>
              row.map((val, j) => (
                <motion.div
                  key={`cell-${i}-${j}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (i * 5 + j) * 0.02, duration: 0.5 }}
                  className={`w-12 h-12 rounded-md flex items-center justify-center text-xs font-bold ${getCellColor(val, i === j)} ${i === j ? 'text-white' : 'text-emerald-100/50'} relative group hover:ring-2 hover:ring-emerald-400 hover:z-10 transition-all cursor-crosshair shadow-inner shadow-black/20`}
                >
                  {(val * 100).toFixed(0)}%
                  
                  {/* Tooltip */}
                  <div className="absolute hidden group-hover:block bottom-full mb-2 w-32 bg-emerald-950 border border-emerald-500/50 rounded p-2 text-[10px] text-white shadow-xl z-50 pointer-events-none">
                    <p>Actual: <span className="font-bold text-emerald-300">{wasteTypes[i]}</span></p>
                    <p>Predicted: <span className="font-bold text-emerald-300">{wasteTypes[j]}</span></p>
                    <p className="mt-1 pt-1 border-t border-emerald-800/50">{(val * 100).toFixed(1)}%</p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Radial Accuracy Ring
export function RadialAccuracy({ percentage, label, color = "stroke-emerald-400", delay = 0 }: { percentage: number, label: string, color?: string, delay?: number }) {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-24 h-24 flex items-center justify-center group">
        <svg className="w-full h-full transform -rotate-90 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">
          {/* Background circle */}
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-emerald-950/50"
          />
          {/* Progress circle */}
          <motion.circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeLinecap="round"
            className={color}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, delay, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.5 }}
            className="text-lg font-black text-white"
          >
            {percentage}%
          </motion.span>
        </div>
      </div>
      <p className="mt-2 text-xs font-bold text-emerald-400/80 uppercase tracking-widest">{label}</p>
    </div>
  );
}

export function AccuracyRings() {
  return (
    <div className="w-full p-4 flex flex-col h-full justify-between">
      <div className="mb-6">
        <h3 className="text-white font-bold text-lg">Class Accuracies</h3>
        <p className="text-emerald-400/60 text-xs">Real-time inference accuracy by material</p>
      </div>
      
      <div className="flex-1 flex flex-col justify-center space-y-6">
        <div className="flex justify-around">
          <RadialAccuracy percentage={92} label="Plastic" color="stroke-emerald-400" delay={0.1} />
          <RadialAccuracy percentage={95} label="Organic" color="stroke-emerald-300" delay={0.3} />
        </div>
        <div className="flex justify-around">
          <RadialAccuracy percentage={88} label="Glass" color="stroke-emerald-500" delay={0.5} />
          <RadialAccuracy percentage={94} label="Metal" color="stroke-emerald-400" delay={0.7} />
        </div>
      </div>
    </div>
  );
}

export function InferenceSpeedChart() {
  // Mock realtime data points
  const points = Array.from({ length: 40 }, () => Math.floor(Math.random() * 15) + 35); // 35-50ms

  return (
    <div className="w-full h-full p-4 flex flex-col">
      <div className="mb-4">
        <h3 className="text-white font-bold text-lg">Inference Latency</h3>
        <p className="text-emerald-400/60 text-xs">Model processing time per image (ms)</p>
      </div>

      <div className="flex-1 relative border-b border-l border-emerald-900/50 mt-2">
        <div className="absolute inset-0 flex items-end overflow-hidden px-1">
          {points.map((pt, i) => (
            <motion.div
              key={i}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: `${(pt / 60) * 100}%`, opacity: 1 }}
              transition={{ delay: i * 0.05, type: 'spring' }}
              className="flex-1 mx-[1px] bg-gradient-to-t from-emerald-900/40 to-emerald-400/80 rounded-t-sm"
              style={{ minWidth: '4px' }}
            />
          ))}
        </div>
        
        {/* Y-axis labels */}
        <div className="absolute -left-6 top-0 text-[9px] text-emerald-500/50">60</div>
        <div className="absolute -left-6 top-1/2 text-[9px] text-emerald-500/50">30</div>
        <div className="absolute -left-6 bottom-0 text-[9px] text-emerald-500/50">0</div>
        
        {/* Target line */}
        <div className="absolute w-full border-t border-dashed border-red-500/30" style={{ top: '16.6%' }}>
          <span className="absolute -top-4 right-0 text-[9px] text-red-400/50">Max 50ms</span>
        </div>
      </div>
    </div>
  );
}

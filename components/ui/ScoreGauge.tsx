'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface ScoreGaugeProps {
  score: number; // 0 - 100
  size?: number; // default 180
  strokeWidth?: number; // default 14
  showLabel?: boolean;
  className?: string;
  sublabel?: string;
}

export function getScoreBand(score: number): {
  band: 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk';
  color: string;
  softBg: string;
  textColor: string;
} {
  if (score >= 90) {
    return {
      band: 'Excellent',
      color: '#16A34A',
      softBg: 'bg-[#16A34A]/10 text-[#16A34A] dark:bg-[#16A34A]/20 dark:text-[#4ADE80]',
      textColor: 'text-[#16A34A] dark:text-[#4ADE80]',
    };
  }
  if (score >= 75) {
    return {
      band: 'Good',
      color: '#0E7A4F',
      softBg: 'bg-[#0E7A4F]/10 text-[#0E7A4F] dark:bg-[#0E7A4F]/20 dark:text-[#6EE7B7]',
      textColor: 'text-[#0E7A4F] dark:text-[#6EE7B7]',
    };
  }
  if (score >= 60) {
    return {
      band: 'Needs Attention',
      color: '#D97706',
      softBg: 'bg-[#D97706]/10 text-[#D97706] dark:bg-[#D97706]/20 dark:text-[#FBBF24]',
      textColor: 'text-[#D97706] dark:text-[#FBBF24]',
    };
  }
  return {
    band: 'At Risk',
    color: '#DC2626',
    softBg: 'bg-[#DC2626]/10 text-[#DC2626] dark:bg-[#DC2626]/20 dark:text-[#F87171]',
    textColor: 'text-[#DC2626] dark:text-[#F87171]',
  };
}

export function ScoreGauge({
  score,
  size = 180,
  strokeWidth = 14,
  showLabel = true,
  className = '',
  sublabel = 'REMA Score',
}: ScoreGaugeProps) {
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const { band, color, softBg } = getScoreBand(clampedScore);

  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // 240-degree horseshoe gauge with a 120-degree opening at the bottom
  const arcLength = (240 / 360) * circumference;
  const progressLength = (clampedScore / 100) * arcLength;
  const dashOffset = arcLength - progressLength;

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="select-none overflow-visible"
        >
          {/* Background horseshoe track (starts at 150°, sweeps 240° clockwise to 30°) */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-[#E6ECE9] dark:text-[#1E3A2F]"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(150 ${center} ${center})`}
          />

          {/* Progress horseshoe arc */}
          {clampedScore > 0 && (
            <motion.circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLength} ${circumference}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              transform={`rotate(150 ${center} ${center})`}
              initial={{ strokeDashoffset: arcLength }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
            />
          )}
        </svg>

        {/* Center content framed cleanly inside the horseshoe */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="font-mono text-3xl font-bold tracking-tight text-[#102A22] dark:text-[#E8F1ED]">
            {clampedScore}
          </span>
          <span className="text-[11px] font-medium text-[#7D9188] dark:text-[#9CB2A8] -mt-0.5">
            / 100
          </span>
          {showLabel && (
            <span className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${softBg}`}>
              {band}
            </span>
          )}
        </div>
      </div>

      {sublabel && (
        <span className="mt-1 text-[12px] font-semibold text-[#5F6F68] dark:text-[#9CB2A8]">
          {sublabel}
        </span>
      )}
    </div>
  );
}

import { motion } from 'motion/react';

/**
 * Editorial SVG radial confidence ring.
 */
export const ConfidenceGauge = ({ confidence = 0.65, size = 96 }) => {
  const clamped = Math.max(0, Math.min(1, Number(confidence) || 0));
  const pct = Math.round(clamped * 100);

  const strokeWidth = 6.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - clamped * circumference;

  const tone =
    pct >= 70
      ? { stroke: '#e2b857', label: 'High Edge', text: 'text-amber-300' }
      : pct >= 55
        ? { stroke: '#60a5fa', label: 'Moderate', text: 'text-sky-300' }
        : { stroke: '#a1a1aa', label: 'Tight Call', text: 'text-zinc-300' };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={tone.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-lg font-bold text-white tabular-nums">{pct}%</span>
          <span className="text-[9px] uppercase tracking-wider text-zinc-400">Conf</span>
        </div>
      </div>
      <span className={`text-[11px] font-medium ${tone.text}`}>{tone.label}</span>
    </div>
  );
};

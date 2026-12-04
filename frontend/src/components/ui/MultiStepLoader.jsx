import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { TeamFlag } from './TeamFlag';

const ANALYSIS_STEPS = [
  {
    title: 'Loading match & venue telemetry',
    detail: 'Correlating FIFA rankings, base camps, stadium altitude & summer climate',
  },
  {
    title: 'Scouting live squad & injury news',
    detail: 'Running Gemini Google Search grounding on recent lineups and fitness doubts',
  },
  {
    title: 'Simulating tactical matchups',
    detail: 'Evaluating pressing shapes, key 1v1 player battles & recent form',
  },
  {
    title: 'Calibrating scoreline & probabilities',
    detail: 'Structuring win likelihoods, expected score range & analyst verdict',
  },
];

export const MultiStepLoader = ({ match }) => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setActiveStep(1), 2200),
      setTimeout(() => setActiveStep(2), 6200),
      setTimeout(() => setActiveStep(3), 11000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-zinc-950/95 p-6 sm:p-8 shadow-2xl"
      >
        <div
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300/80 to-transparent"
          style={{
            backgroundSize: '200% 100%',
            animation: 'shimmer 2s linear infinite',
          }}
        />

        <div className="mb-6 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-200">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            Gemini 2.5 Grounded Simulation
          </div>
          <span className="font-mono text-xs text-zinc-400">~10–20s live research</span>
        </div>

        {match && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-white/10 bg-zinc-900/70 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <TeamFlag teamName={match.home_team} size="sm" />
              <span className="truncate font-display text-sm font-semibold text-white">
                {match.home_team}
              </span>
            </div>
            <span className="px-2 font-mono text-xs font-bold text-amber-300">VS</span>
            <div className="flex items-center gap-2.5 min-w-0 justify-end">
              <span className="truncate font-display text-sm font-semibold text-white">
                {match.away_team}
              </span>
              <TeamFlag teamName={match.away_team} size="sm" />
            </div>
          </div>
        )}

        <div className="space-y-3">
          {ANALYSIS_STEPS.map((step, index) => {
            const isCompleted = index < activeStep;
            const isCurrent = index === activeStep;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0.4, x: -6 }}
                animate={{
                  opacity: isCompleted || isCurrent ? 1 : 0.4,
                  x: 0,
                }}
                className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${
                  isCurrent
                    ? 'border-amber-300/35 bg-amber-300/[0.08]'
                    : isCompleted
                      ? 'border-white/15 bg-white/[0.04]'
                      : 'border-white/5 bg-white/[0.02]'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5 text-amber-300" />
                  ) : isCurrent ? (
                    <Loader2 className="h-5 w-5 animate-spin text-amber-300" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border border-zinc-700" />
                  )}
                </div>
                <div>
                  <p
                    className={`text-sm font-medium ${
                      isCurrent ? 'text-white' : isCompleted ? 'text-zinc-200' : 'text-zinc-400'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">{step.detail}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  Globe2,
  Mountain,
  Swords,
  ShieldAlert,
  Sparkles,
  Grid3X3,
} from 'lucide-react';
import { BackgroundBeams } from '../components/ui/BackgroundBeams';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { BorderBeam } from '../components/ui/BorderBeam';
import { NumberTicker } from '../components/ui/NumberTicker';
import { ConfidenceGauge } from '../components/ui/ConfidenceGauge';
import { TeamFlag } from '../components/ui/TeamFlag';

const PREVIEW_MATCHES = [
  {
    id: 'opener',
    label: 'Opening Match • Group A',
    home: 'Mexico',
    away: 'South Africa',
    scoreHome: 2,
    scoreAway: 1,
    range: '1–2 goals margin',
    confidence: 0.72,
    probs: { home: 56, draw: 26, away: 18 },
    venue: 'Mexico City • 2,240m',
    battle: 'Mexico wide overloads vs South Africa compact mid-block',
  },
  {
    id: 'heavyweight',
    label: 'Featured Clash • Group C',
    home: 'Brazil',
    away: 'Morocco',
    scoreHome: 2,
    scoreAway: 1,
    range: '1–1 or 2–1',
    confidence: 0.64,
    probs: { home: 49, draw: 27, away: 24 },
    venue: 'New York/New Jersey • 10m',
    battle: 'Brazil half-space creators vs Morocco right-flank transitions',
  },
];

const TOURNAMENT_METRICS = [
  { label: 'Group Fixtures', value: 72, suffix: '' },
  { label: 'Qualified Nations', value: 48, suffix: '' },
  { label: 'Host Stadiums', value: 16, suffix: '' },
  { label: 'Peak Altitude', value: 2240, suffix: 'm' },
];

export const LandingPage = () => {
  const navigate = useNavigate();
  const [previewIdx, setPreviewIdx] = useState(0);
  const preview = PREVIEW_MATCHES[previewIdx];

  return (
    <div className="relative overflow-hidden pb-20">
      <BackgroundBeams />

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pt-14 pb-12 text-center sm:px-6 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-7 flex flex-wrap items-center justify-center gap-2.5"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900/90 px-3.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md">
            <BrainCircuit className="h-3.5 w-3.5 text-amber-300" />
            2-Step Gemini 2.5 Intelligence
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900/90 px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md">
            <Globe2 className="h-3.5 w-3.5 text-sky-300" />
            Live Google Search Grounding
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="mx-auto max-w-4xl font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-[64px] lg:leading-[1.05]"
        >
          Tactical Match Intelligence for{' '}
          <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-zinc-100 bg-clip-text text-transparent">
            World Cup 2026
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16 }}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg"
        >
          Real-time squad research, fitness &amp; injury scouting, venue altitude modeling, and
          key 1v1 tactical simulations across all 72 group stage fixtures.
        </motion.p>

        {/* Primary & Secondary CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          <button
            type="button"
            onClick={() => navigate('/matches')}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-zinc-100 px-7 py-3.5 font-display text-sm font-bold text-zinc-950 shadow-lg transition-all hover:bg-white sm:text-base"
          >
            <Activity className="h-4.5 w-4.5 text-zinc-900" />
            <span>Open Match Matrix</span>
            <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/groups')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-zinc-900/70 px-6 py-3.5 font-display text-sm font-semibold text-zinc-200 backdrop-blur-md transition-all hover:border-white/30 hover:bg-zinc-900 sm:text-base"
          >
            <Grid3X3 className="h-4.5 w-4.5 text-amber-300" />
            <span>Browse 12 Groups</span>
          </button>
        </motion.div>

        {/* KPI Ticker Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.32 }}
          className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {TOURNAMENT_METRICS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/[0.08] bg-zinc-900/70 px-4 py-3.5 backdrop-blur-md"
            >
              <div className="text-2xl font-bold text-zinc-100 sm:text-3xl">
                <NumberTicker value={item.value} suffix={item.suffix} duration={900} />
              </div>
              <div className="mt-0.5 text-xs font-medium text-zinc-400">{item.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Editorial Bento Grid */}
      <section className="relative z-10 mx-auto mt-4 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* Bento 1: Interactive Tactical Prediction Preview */}
          <SpotlightCard className="md:col-span-4 p-6">
            <BorderBeam size={220} duration={9} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Live Simulation Preview
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  Scoreline, Win Odds &amp; Confidence Calibration
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-950/80 p-1">
                {PREVIEW_MATCHES.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPreviewIdx(idx)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      previewIdx === idx
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {m.home} vs {m.away}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 items-center gap-6 rounded-xl border border-white/[0.08] bg-zinc-950/70 p-5 sm:grid-cols-[1fr_auto]">
              <div>
                <div className="mb-4 flex items-center justify-between text-xs text-zinc-400">
                  <span>{preview.label}</span>
                  <span className="font-mono text-amber-200/90">{preview.venue}</span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <TeamFlag teamName={preview.home} size="md" />
                    <span className="font-display text-lg font-bold text-white">
                      {preview.home}
                    </span>
                  </div>

                  <div className="rounded-lg border border-amber-300/30 bg-amber-300/10 px-4 py-1.5 font-mono text-2xl font-bold text-amber-200">
                    {preview.scoreHome} - {preview.scoreAway}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-display text-lg font-bold text-white">
                      {preview.away}
                    </span>
                    <TeamFlag teamName={preview.away} size="md" />
                  </div>
                </div>

                {/* Probability bar */}
                <div className="mt-5">
                  <div className="mb-1.5 flex justify-between font-mono text-xs text-zinc-300">
                    <span>
                      {preview.home} {preview.probs.home}%
                    </span>
                    <span className="text-zinc-500">Draw {preview.probs.draw}%</span>
                    <span>
                      {preview.away} {preview.probs.away}%
                    </span>
                  </div>
                  <div className="flex h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="bg-amber-300 transition-all duration-500"
                      style={{ width: `${preview.probs.home}%` }}
                    />
                    <div
                      className="bg-zinc-600 transition-all duration-500"
                      style={{ width: `${preview.probs.draw}%` }}
                    />
                    <div
                      className="bg-sky-400 transition-all duration-500"
                      style={{ width: `${preview.probs.away}%` }}
                    />
                  </div>
                </div>

                <p className="mt-4 text-xs text-zinc-400">
                  <span className="font-semibold text-zinc-200">Key edge:</span> {preview.battle}
                </p>
              </div>

              <div className="flex flex-col items-center justify-center border-t border-white/10 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                <ConfidenceGauge confidence={preview.confidence} size={90} />
                <span className="mt-2 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
                  {preview.range}
                </span>
              </div>
            </div>
          </SpotlightCard>

          {/* Bento 2: Altitude & Climate Engine */}
          <SpotlightCard
            className="md:col-span-2 flex flex-col justify-between p-6"
            onClick={() => navigate('/venues')}
          >
            <div>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/25 bg-amber-300/10">
                <Mountain className="h-5 w-5 text-amber-300" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Altitude &amp; Climate Modeling
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Adjusts stamina &amp; pressing projections for host elevation and summer humidity.
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              {[
                { city: 'Mexico City', alt: '2,240m', pct: 100 },
                { city: 'Guadalajara', alt: '1,560m', pct: 70 },
                { city: 'Miami / Houston', alt: '3–20m', pct: 35 },
              ].map((v) => (
                <div key={v.city} className="rounded-lg border border-white/[0.08] bg-zinc-950/60 p-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">{v.city}</span>
                    <span className="font-mono text-amber-300">{v.alt}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-300 to-zinc-200"
                      style={{ width: `${v.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* Bento 3: Key 1v1 Battles */}
          <SpotlightCard className="md:col-span-3 p-6" onClick={() => navigate('/matches')}>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/25 bg-sky-300/10">
              <Swords className="h-5 w-5 text-sky-300" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              Head-to-Head Key Battles
            </h3>
            <p className="mt-1.5 text-sm text-zinc-400">
              Every prediction maps decisive 1v1 individual duels, expected formations, and recent
              5-match momentum.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.08] bg-zinc-950/60 p-3">
                <div className="font-mono text-[11px] uppercase text-sky-300">Tactical Shape</div>
                <div className="mt-1 font-display text-sm font-semibold text-white">
                  4-2-3-1 High Press vs 5-4-1 Mid-Block
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-zinc-950/60 p-3">
                <div className="font-mono text-[11px] uppercase text-amber-300">
                  Fitness Grounding
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-display text-sm font-semibold text-white">
                  <ShieldAlert className="h-4 w-4 text-amber-300" />
                  Live injury &amp; suspension filter
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* Bento 4: Pipeline & Cache */}
          <SpotlightCard className="md:col-span-3 p-6" onClick={() => navigate('/matches')}>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Grounded Pipeline
            </span>
            <h3 className="mt-1 font-display text-lg font-bold text-white">
              Two-Stage Research &amp; Structured Modeling
            </h3>
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-zinc-950/60 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-300/15 font-mono text-xs font-bold text-amber-300">
                  1
                </span>
                <p className="text-xs text-zinc-300">
                  <strong className="text-white">Live Google Search:</strong> Queries latest squad
                  call-ups, injuries, H2H &amp; last 5 results.
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-zinc-950/60 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-300/15 font-mono text-xs font-bold text-sky-300">
                  2
                </span>
                <p className="text-xs text-zinc-300">
                  <strong className="text-white">Schema Synthesis:</strong> Compiles calibrated
                  scorelines, win probabilities, key battles &amp; Redis caching.
                </p>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </section>
    </div>
  );
};

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  AlertTriangle,
  Shield,
  Swords,
  Mountain,
  ThermometerSun,
  BrainCircuit,
  Users,
  CheckCircle2,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { TeamFlag } from './ui/TeamFlag';
import { ConfidenceGauge } from './ui/ConfidenceGauge';
import { NumberTicker } from './ui/NumberTicker';
import { AnimatedTabs } from './ui/AnimatedTabs';
import { BorderBeam } from './ui/BorderBeam';

const MODAL_TABS = [
  { id: 'overview', label: 'Tactics & Verdict', icon: BrainCircuit },
  { id: 'battles', label: 'Key Battles & Squads', icon: Swords },
  { id: 'venue', label: 'Venue & Climate', icon: Mountain },
];

const renderFormBadges = (formStr) => {
  if (!formStr) return <span className="text-xs text-zinc-400">N/A</span>;
  const tokens = formStr
    .toUpperCase()
    .replace(/[^WDL]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => ['W', 'D', 'L'].includes(t));

  const compactMatch = formStr.trim().match(/^[WDLwdl\s,-/|]+$/);
  const letters =
    compactMatch && tokens.length === 0
      ? formStr.toUpperCase().replace(/[^WDL]/g, '').split('')
      : tokens.length >= 3 && tokens.every((t) => t.length === 1)
        ? tokens
        : null;

  if (letters && letters.length > 0 && letters.length <= 7) {
    return (
      <div className="flex flex-wrap items-center gap-1">
        {letters.map((res, idx) => {
          const style =
            res === 'W'
              ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
              : res === 'D'
                ? 'border-zinc-500/35 bg-zinc-500/15 text-zinc-300'
                : 'border-rose-400/35 bg-rose-400/10 text-rose-300';
          return (
            <span
              key={idx}
              className={`flex h-6 w-6 items-center justify-center rounded-md border font-mono text-xs font-bold ${style}`}
            >
              {res}
            </span>
          );
        })}
      </div>
    );
  }

  return <p className="text-xs leading-relaxed text-zinc-300">{formStr}</p>;
};

export const PredictionOverlay = ({
  prediction,
  match,
  homeTeamMeta,
  awayTeamMeta,
  venueMeta,
  onClose,
}) => {
  useEffect(() => {
    if (!prediction) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [prediction, onClose]);

  return (
    <AnimatePresence>
      {prediction && (
        <PredictionOverlayContent
          key={prediction.match_id || match?.id || 'prediction'}
          prediction={prediction}
          match={match}
          homeTeamMeta={homeTeamMeta}
          awayTeamMeta={awayTeamMeta}
          venueMeta={venueMeta}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
};

const PredictionOverlayContent = ({
  prediction,
  match,
  homeTeamMeta,
  awayTeamMeta,
  venueMeta,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState('overview');

  const homeName = prediction?.home_team?.name || match?.home_team || 'Home';
  const awayName = prediction?.away_team?.name || match?.away_team || 'Away';

  const homeProb = Math.round((prediction?.win_probability?.home || 0) * 100);
  const drawProb = Math.round((prediction?.win_probability?.draw || 0) * 100);
  const awayProb = Math.round((prediction?.win_probability?.away || 0) * 100);

  const keyBattles = Array.isArray(prediction?.key_battles) ? prediction.key_battles : [];

  const tabsWithCounts = MODAL_TABS.map((t) =>
    t.id === 'battles' && keyBattles.length > 0 ? { ...t, badge: keyBattles.length } : t
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-xl sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-zinc-950/95 p-5 shadow-2xl sm:p-7"
      >
        {/* Header Top Meta + Close */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-200">
              Tactical Intelligence Report
            </span>
            {match?.group && (
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                {match.group}
              </span>
            )}
            {match?.venue && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                <MapPin className="h-3 w-3 text-amber-300" />
                {match.venue}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tactical report"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scoreboard + Confidence Hero Card */}
        <div className="relative mb-6 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/75 p-5 sm:p-6">
          <BorderBeam size={200} duration={9} />

          <div className="relative z-10 grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
                {/* Home */}
                <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
                  <TeamFlag teamName={homeName} size="lg" />
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-bold text-white sm:text-xl">
                      {homeName}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                      {homeTeamMeta?.fifa_ranking && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                          FIFA #{homeTeamMeta.fifa_ranking}
                        </span>
                      )}
                      <span className="rounded bg-amber-300/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
                        {prediction?.home_team?.expected_formation || 'TBD'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Predicted Score */}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2 rounded-xl border border-amber-300/35 bg-amber-300/10 px-4 py-2 font-mono text-3xl font-extrabold text-amber-200 sm:text-4xl">
                    <NumberTicker value={prediction?.predicted_score?.home ?? 0} duration={500} />
                    <span className="text-amber-300/50">-</span>
                    <NumberTicker value={prediction?.predicted_score?.away ?? 0} duration={500} />
                  </div>
                  {prediction?.scoreline_range && (
                    <span className="mt-1.5 rounded-full border border-white/10 bg-zinc-950/60 px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
                      Range: {prediction.scoreline_range}
                    </span>
                  )}
                </div>

                {/* Away */}
                <div className="flex flex-col-reverse items-center gap-2 text-center sm:flex-row sm:justify-end sm:text-right">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-bold text-white sm:text-xl">
                      {awayName}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 sm:justify-end">
                      {awayTeamMeta?.fifa_ranking && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                          FIFA #{awayTeamMeta.fifa_ranking}
                        </span>
                      )}
                      <span className="rounded bg-sky-400/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                        {prediction?.away_team?.expected_formation || 'TBD'}
                      </span>
                    </div>
                  </div>
                  <TeamFlag teamName={awayName} size="lg" />
                </div>
              </div>

              {/* Win Probability Distribution */}
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between font-mono text-xs">
                  <span className="font-semibold text-amber-200">
                    {homeName}: {homeProb}%
                  </span>
                  <span className="text-zinc-400">Draw: {drawProb}%</span>
                  <span className="font-semibold text-sky-300">
                    {awayName}: {awayProb}%
                  </span>
                </div>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${homeProb}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="bg-amber-300"
                  />
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${drawProb}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
                    className="bg-zinc-600"
                  />
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${awayProb}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
                    className="bg-sky-400"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-row items-center justify-center gap-4 border-t border-white/10 pt-4 md:flex-col md:border-t-0 md:border-l md:pt-0 md:pl-6">
              <ConfidenceGauge confidence={prediction?.confidence ?? 0.65} size={94} />
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="no-scrollbar mb-6 overflow-x-auto">
          <AnimatedTabs
            tabs={tabsWithCounts}
            activeTab={activeTab}
            onChange={setActiveTab}
            layoutId="modal-section-pill"
          />
        </div>

        {/* Tab Panels */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-amber-300/25 bg-amber-300/[0.05] p-5">
              <h4 className="mb-2 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-amber-200">
                <Shield className="h-4 w-4" />
                Analyst Verdict
              </h4>
              <p className="text-sm leading-relaxed text-zinc-200">
                {prediction?.reasoning || 'No analyst verdict provided.'}
              </p>
            </div>

            {prediction?.tactical_analysis && (
              <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/60 p-5">
                <h4 className="mb-2 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-sky-300">
                  <TrendingUp className="h-4 w-4" />
                  Tactical Matchup Breakdown
                </h4>
                <p className="text-sm leading-relaxed text-zinc-300">
                  {prediction.tactical_analysis}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[
                { team: prediction?.home_team, meta: homeTeamMeta, accent: 'amber' },
                { team: prediction?.away_team, meta: awayTeamMeta, accent: 'sky' },
              ].map(({ team, meta, accent }, idx) => {
                if (!team) return null;
                const borderAccent =
                  accent === 'amber' ? 'border-amber-300/20' : 'border-sky-400/20';
                const textAccent = accent === 'amber' ? 'text-amber-200' : 'text-sky-300';

                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border ${borderAccent} bg-zinc-900/75 p-5`}
                  >
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <TeamFlag teamName={team.name} size="sm" />
                        <h4 className={`font-display text-lg font-bold ${textAccent}`}>
                          {team.name}
                        </h4>
                      </div>
                      <span className="rounded-lg border border-white/10 bg-zinc-950/70 px-2.5 py-1 font-mono text-xs font-semibold text-white">
                        {team.expected_formation || 'TBD'}
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                          Recent Form
                        </span>
                        <div className="mt-1.5">{renderFormBadges(team.recent_form)}</div>
                      </div>

                      {team.tactical_approach && (
                        <div>
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                            Tactical Approach
                          </span>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                            {team.tactical_approach}
                          </p>
                        </div>
                      )}

                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                          Fit Key Starters
                        </span>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {Array.isArray(team.key_players) && team.key_players.length > 0 ? (
                            team.key_players.map((player) => (
                              <span
                                key={player}
                                className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-200"
                              >
                                {player}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-zinc-400">None listed</span>
                          )}
                        </div>
                      </div>

                      {meta?.base_camp_location && (
                        <div className="border-t border-white/5 pt-2.5 font-mono text-[11px] text-zinc-400">
                          Base Camp: <span className="text-zinc-200">{meta.base_camp_location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'battles' && (
          <div className="space-y-6">
            <div>
              <h4 className="mb-3 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-amber-200">
                <Swords className="h-4 w-4" />
                Decisive Key Battles
              </h4>
              {keyBattles.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {keyBattles.map((battle, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2">
                        <span className="truncate font-display text-sm font-bold text-amber-200">
                          {battle.home_player}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-400">
                          VS
                        </span>
                        <span className="truncate text-right font-display text-sm font-bold text-sky-300">
                          {battle.away_player}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-zinc-300">
                        {battle.analysis}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-400">No individual battles returned.</p>
              )}
            </div>

            <div>
              <h4 className="mb-3 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-zinc-300">
                <Users className="h-4 w-4 text-amber-300" />
                Squad Fitness &amp; Injury Report
              </h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[prediction?.home_team, prediction?.away_team].map((team, idx) => {
                  if (!team) return null;
                  const injuries = Array.isArray(team.injuries) ? team.injuries : [];
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-white/10 bg-zinc-900/75 p-4"
                    >
                      <div className="mb-3 flex items-center gap-2">
                        <TeamFlag teamName={team.name} size="xs" />
                        <span className="font-display text-sm font-bold text-white">
                          {team.name}
                        </span>
                      </div>

                      {injuries.length > 0 ? (
                        <ul className="space-y-2">
                          {injuries.map((inj, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-xs"
                            >
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                              <div>
                                <span className="font-semibold text-white">
                                  {inj?.player_name}
                                </span>
                                <p className="text-zinc-300">{inj?.injury_detail}</p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] px-3 py-2.5 text-xs text-emerald-200">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          No major injury or suspension concerns reported.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'venue' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-zinc-400">
                  <MapPin className="h-3.5 w-3.5 text-amber-300" />
                  Host Venue
                </span>
                <p className="mt-1.5 font-display text-base font-bold text-white">
                  {match?.venue || 'Tournament Venue'}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-zinc-400">
                  <Mountain className="h-3.5 w-3.5 text-amber-300" />
                  Stadium Altitude
                </span>
                <p className="mt-1.5 font-mono text-base font-bold text-amber-200">
                  {venueMeta ? `${venueMeta.altitude_meters}m above sea level` : 'Standard'}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-zinc-400">
                  <ThermometerSun className="h-3.5 w-3.5 text-sky-300" />
                  Summer Climate
                </span>
                <p className="mt-1.5 font-display text-base font-bold text-sky-200">
                  {venueMeta?.summer_climate || 'Variable'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.04] p-5">
              <h4 className="mb-2 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-amber-200">
                <Mountain className="h-4 w-4" />
                Physiological &amp; Environmental Impact
              </h4>
              <p className="text-sm leading-relaxed text-zinc-200">
                {prediction?.venue_impact || 'No specific venue impact analysis returned.'}
              </p>

              {(homeTeamMeta?.base_camp_location || awayTeamMeta?.base_camp_location) && (
                <div className="mt-4 grid grid-cols-1 gap-2 border-t border-white/10 pt-3 text-xs sm:grid-cols-2">
                  <div className="text-zinc-400">
                    {homeName} Base Camp:{' '}
                    <span className="font-semibold text-white">
                      {homeTeamMeta?.base_camp_location || 'TBD'}
                    </span>
                  </div>
                  <div className="text-zinc-400">
                    {awayName} Base Camp:{' '}
                    <span className="font-semibold text-white">
                      {awayTeamMeta?.base_camp_location || 'TBD'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

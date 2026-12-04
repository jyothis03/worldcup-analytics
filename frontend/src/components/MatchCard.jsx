import { Calendar, MapPin, Mountain, Sparkles, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { SpotlightCard } from './ui/SpotlightCard';
import { BorderBeam } from './ui/BorderBeam';
import { TeamFlag } from './ui/TeamFlag';

export const MatchCard = ({
  match,
  homeTeamMeta,
  awayTeamMeta,
  venueMeta,
  cachedPrediction,
  onPredict,
}) => {
  const dateObj = new Date(match.date);
  const dateStr = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  });
  const timeStr = dateObj.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const isHighAltitude = (venueMeta?.altitude_meters ?? 0) >= 1000;
  const hasPrediction = Boolean(cachedPrediction);
  const confPct = hasPrediction
    ? Math.round((cachedPrediction.confidence || 0) * 100)
    : null;

  return (
    <SpotlightCard
      onClick={() => onPredict(match.id)}
      className="flex h-full flex-col justify-between p-5"
    >
      {hasPrediction && <BorderBeam size={160} duration={8} />}

      {/* Header: Date, Group & Badges */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm font-medium text-zinc-200">
          <Calendar className="h-3.5 w-3.5 text-amber-300" />
          <span>{dateStr}</span>
          <span className="text-zinc-600">•</span>
          <span className="font-mono text-xs text-zinc-400">{timeStr}</span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {isHighAltitude && (
            <span
              title={`High altitude venue: ${venueMeta.altitude_meters}m`}
              className="inline-flex items-center gap-1 rounded-full border border-amber-300/25 bg-amber-300/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200"
            >
              <Mountain className="h-3 w-3" />
              {venueMeta.altitude_meters}m
            </span>
          )}
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-display text-[11px] font-semibold uppercase tracking-wide text-zinc-300">
            {match.group}
          </span>
        </div>
      </div>

      {/* Matchup Body */}
      <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {/* Home Team */}
        <div className="flex flex-col items-center gap-2 text-center">
          <TeamFlag teamName={match.home_team} size="lg" />
          <div className="w-full">
            <p className="truncate font-display text-base font-bold text-white sm:text-lg">
              {match.home_team}
            </p>
            {homeTeamMeta?.fifa_ranking && (
              <span className="mt-0.5 inline-block rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                FIFA #{homeTeamMeta.fifa_ranking}
              </span>
            )}
          </div>
        </div>

        {/* Center VS or Cached Predicted Score */}
        <div className="flex flex-col items-center justify-center">
          {hasPrediction ? (
            <div className="flex flex-col items-center gap-1">
              <div className="rounded-lg border border-amber-300/35 bg-amber-300/10 px-3 py-1 font-mono text-lg font-bold text-amber-200">
                {cachedPrediction.predicted_score?.home ?? '-'} -{' '}
                {cachedPrediction.predicted_score?.away ?? '-'}
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-200/80">
                <CheckCircle2 className="h-3 w-3" />
                {confPct}% conf
              </span>
            </div>
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] font-mono text-xs font-semibold text-zinc-500">
              VS
            </div>
          )}
        </div>

        {/* Away Team */}
        <div className="flex flex-col items-center gap-2 text-center">
          <TeamFlag teamName={match.away_team} size="lg" />
          <div className="w-full">
            <p className="truncate font-display text-base font-bold text-white sm:text-lg">
              {match.away_team}
            </p>
            {awayTeamMeta?.fifa_ranking && (
              <span className="mt-0.5 inline-block rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                FIFA #{awayTeamMeta.fifa_ranking}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer: Venue Telemetry & Action */}
      <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <span className="truncate">{match.venue}</span>
          </div>
          {venueMeta && (
            <p className="mt-0.5 truncate pl-5 font-mono text-[10px] text-zinc-500">
              {venueMeta.altitude_meters}m • {venueMeta.summer_climate}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPredict(match.id);
          }}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-display text-xs font-semibold transition-all ${
            hasPrediction
              ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
              : 'border border-white/15 bg-white/[0.05] text-zinc-200 hover:border-amber-300/40 hover:bg-amber-300/10 hover:text-amber-100'
          }`}
        >
          {hasPrediction ? (
            <>
              <span>View Report</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Analyze</span>
            </>
          )}
        </button>
      </div>
    </SpotlightCard>
  );
};

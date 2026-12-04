import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { MatchGrid } from '../components/MatchGrid';
import { PredictionOverlay } from '../components/PredictionOverlay';
import { MultiStepLoader } from '../components/ui/MultiStepLoader';
import { fetchMatches, fetchTeams, fetchVenues, fetchPrediction } from '../services/api';

const SESSION_CACHE_KEY = 'tactiq_predictions_v1';

const loadCachedPredictions = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const MatchesPage = () => {
  const [searchParams] = useSearchParams();
  const initialGroup = searchParams.get('group') || 'ALL';
  const initialVenue = searchParams.get('venue') || '';
  const initialQuery = searchParams.get('q') || '';

  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [predictionsMap, setPredictionsMap] = useState(loadCachedPredictions);
  const [activeMatchId, setActiveMatchId] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [error, setError] = useState(null);

  const loadDashboardData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [matchList, teamList, venueList] = await Promise.all([
        fetchMatches(),
        fetchTeams(),
        fetchVenues(),
      ]);
      setMatches(matchList);
      setTeams(teamList);
      setVenues(venueList);
    } catch (err) {
      setLoadError(err.message || 'Unable to load World Cup fixture data from the API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchMatches(), fetchTeams(), fetchVenues()])
      .then(([matchList, teamList, venueList]) => {
        if (cancelled) return;
        setMatches(matchList);
        setTeams(teamList);
        setVenues(venueList);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || 'Unable to load World Cup fixture data from the API.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const teamsMap = useMemo(() => {
    const map = {};
    teams.forEach((t) => {
      map[t.team_name] = t;
    });
    return map;
  }, [teams]);

  const venuesMap = useMemo(() => {
    const map = {};
    venues.forEach((v) => {
      map[v.name] = v;
    });
    return map;
  }, [venues]);

  const activeMatch = useMemo(
    () => matches.find((m) => m.id === activeMatchId) || null,
    [matches, activeMatchId]
  );

  const handlePredict = async (matchId) => {
    setActiveMatchId(matchId);
    setError(null);

    if (predictionsMap[matchId]) {
      setPrediction(predictionsMap[matchId]);
      return;
    }

    setIsPredicting(true);
    try {
      const data = await fetchPrediction(matchId);
      setPrediction(data);
      setPredictionsMap((prev) => {
        const next = { ...prev, [matchId]: data };
        try {
          sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    } catch (err) {
      setError(err.message || 'Failed to generate tactical prediction.');
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="py-8 pb-16">
      <div className="mx-auto mb-6 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
              Group Stage Tactical Matrix
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
              Match Intelligence Dashboard
            </h1>
          </div>
          <p className="max-w-md text-xs text-zinc-400 sm:text-right">
            Select any fixture to launch a 2-step AI tactical simulation grounded with live
            squad news, venue altitude, and 1v1 key battles.
          </p>
        </div>
      </div>

      {isPredicting && <MultiStepLoader match={activeMatch} />}

      {error && (
        <div className="mx-auto mb-6 max-w-3xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="cursor-pointer rounded-lg border border-rose-400/30 px-3 py-1 text-xs font-medium hover:bg-rose-400/20"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 sm:px-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl border border-white/[0.08] bg-zinc-900/60 p-5"
            >
              <div className="flex justify-between">
                <div className="h-4 w-24 rounded bg-white/10" />
                <div className="h-5 w-16 rounded-full bg-white/10" />
              </div>
              <div className="my-8 flex items-center justify-around">
                <div className="h-12 w-20 rounded-lg bg-white/10" />
                <div className="h-8 w-8 rounded-full bg-white/10" />
                <div className="h-12 w-20 rounded-lg bg-white/10" />
              </div>
              <div className="h-4 w-full rounded bg-white/5" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="mx-auto max-w-xl px-4 text-center">
          <div className="rounded-2xl border border-rose-500/30 bg-zinc-900/90 p-8">
            <AlertCircle className="mx-auto mb-3 h-8 w-8 text-rose-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Failed to Connect to Backend
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">{loadError}</p>
            <button
              type="button"
              onClick={loadDashboardData}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-white"
            >
              <RefreshCw className="h-4 w-4" />
              Retry Connection
            </button>
          </div>
        </div>
      ) : (
        <MatchGrid
          key={`${initialGroup}-${initialVenue}-${initialQuery}`}
          matches={matches}
          teamsMap={teamsMap}
          venuesMap={venuesMap}
          predictionsMap={predictionsMap}
          onPredict={handlePredict}
          initialGroup={initialGroup}
          initialVenue={initialVenue}
          initialQuery={initialQuery}
        />
      )}

      <PredictionOverlay
        prediction={prediction}
        match={activeMatch}
        homeTeamMeta={activeMatch ? teamsMap[activeMatch.home_team] : null}
        awayTeamMeta={activeMatch ? teamsMap[activeMatch.away_team] : null}
        venueMeta={activeMatch ? venuesMap[activeMatch.venue] : null}
        onClose={() => setPrediction(null)}
      />
    </div>
  );
};

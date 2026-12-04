import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, MapPin, Search, Shield, Trophy, AlertCircle, RefreshCw } from 'lucide-react';
import { fetchMatches, fetchTeams } from '../services/api';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { TeamFlag } from '../components/ui/TeamFlag';

export const GroupsPage = () => {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const handleRetry = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [m, t] = await Promise.all([fetchMatches(), fetchTeams()]);
      setMatches(m);
      setTeams(t);
    } catch (err) {
      setLoadError(err.message || 'Unable to load tournament groups.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchMatches(), fetchTeams()])
      .then(([m, t]) => {
        if (cancelled) return;
        setMatches(m);
        setTeams(t);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || 'Unable to load tournament groups.');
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

  const groupsData = useMemo(() => {
    const grouped = {};
    matches.forEach((m) => {
      if (!grouped[m.group]) {
        grouped[m.group] = { name: m.group, teamNames: new Set(), matchCount: 0 };
      }
      grouped[m.group].teamNames.add(m.home_team);
      grouped[m.group].teamNames.add(m.away_team);
      grouped[m.group].matchCount += 1;
    });

    return Object.values(grouped)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((g) => {
        const roster = Array.from(g.teamNames)
          .map((name) => ({
            team_name: name,
            fifa_ranking: teamsMap[name]?.fifa_ranking ?? 99,
            base_camp_location: teamsMap[name]?.base_camp_location ?? 'TBD',
          }))
          .sort((a, b) => a.fifa_ranking - b.fifa_ranking);
        const avgRank =
          roster.reduce((sum, r) => sum + r.fifa_ranking, 0) / Math.max(1, roster.length);
        return {
          ...g,
          roster,
          avgRank: Math.round(avgRank),
        };
      })
      .filter((g) => {
        if (!query.trim()) return true;
        const q = query.trim().toLowerCase();
        return (
          g.name.toLowerCase().includes(q) ||
          g.roster.some((t) => t.team_name.toLowerCase().includes(q))
        );
      });
  }, [matches, teamsMap, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-16 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
            48 Nations • 12 Groups
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
            Tournament Groups &amp; Base Camps
          </h1>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by group or nation..."
            className="w-full rounded-xl border border-white/10 bg-zinc-900/80 py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-500 focus:border-amber-300/50 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-white/[0.08] bg-zinc-900/60 p-5"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-rose-500/30 bg-zinc-900/90 p-8 text-center">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-rose-400" />
          <h2 className="font-display text-lg font-bold text-white">Failed to Load Groups</h2>
          <p className="mt-1.5 text-sm text-zinc-400">{loadError}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groupsData.map((group, idx) => (
            <motion.div
              key={group.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25) }}
            >
              <SpotlightCard className="flex h-full flex-col justify-between p-5">
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-300/30 bg-amber-300/10 font-display text-xs font-bold text-amber-200">
                        {group.name.replace('Group ', '')}
                      </span>
                      <h2 className="font-display text-lg font-bold text-white">{group.name}</h2>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
                      <Trophy className="h-3 w-3 text-amber-300" />
                      Avg #{group.avgRank}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {group.roster.map((team) => (
                      <div
                        key={team.team_name}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-zinc-950/60 px-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <TeamFlag teamName={team.team_name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                              {team.team_name}
                            </p>
                            <p className="flex items-center gap-1 truncate text-[10px] text-zinc-400">
                              <MapPin className="h-2.5 w-2.5 text-zinc-500" />
                              {team.base_camp_location}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-200">
                          #{team.fifa_ranking}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/matches?group=${encodeURIComponent(group.name)}`)}
                  className="mt-4 flex w-full cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 font-display text-xs font-semibold text-zinc-200 transition-colors hover:border-amber-300/40 hover:bg-amber-300/10 hover:text-amber-100"
                >
                  <span className="flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-amber-300" />
                    Inspect {group.matchCount} Group Fixtures
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

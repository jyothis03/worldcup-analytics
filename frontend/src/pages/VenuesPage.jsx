import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Calendar, MapPin, Mountain, ThermometerSun, AlertCircle, RefreshCw } from 'lucide-react';
import { fetchMatches, fetchVenues } from '../services/api';
import { SpotlightCard } from '../components/ui/SpotlightCard';

export const VenuesPage = () => {
  const navigate = useNavigate();
  const [venues, setVenues] = useState([]);
  const [matches, setMatches] = useState([]);
  const [filterMode, setFilterMode] = useState('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const handleRetry = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [v, m] = await Promise.all([fetchVenues(), fetchMatches()]);
      setVenues(v);
      setMatches(m);
    } catch (err) {
      setLoadError(err.message || 'Unable to load venue telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchVenues(), fetchMatches()])
      .then(([v, m]) => {
        if (cancelled) return;
        setVenues(v);
        setMatches(m);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || 'Unable to load venue telemetry.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const enrichedVenues = useMemo(() => {
    const counts = {};
    matches.forEach((m) => {
      counts[m.venue] = (counts[m.venue] || 0) + 1;
    });

    return venues
      .map((v) => ({
        ...v,
        matchCount: counts[v.name] || 0,
      }))
      .filter((v) => {
        if (filterMode === 'high_alt') return v.altitude_meters >= 1000;
        if (filterMode === 'hot_humid')
          return v.summer_climate.toLowerCase().includes('hot');
        return true;
      })
      .sort((a, b) => b.altitude_meters - a.altitude_meters);
  }, [venues, matches, filterMode]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-16 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
            Host Cities • Physiological Telemetry
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
            16 Host Venues &amp; Climate Conditions
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All Venues (${venues.length})` },
            { id: 'high_alt', label: 'High Altitude (≥1,000m)' },
            { id: 'hot_humid', label: 'Hot Summer Climate' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilterMode(btn.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 font-display text-xs font-semibold transition-all ${
                filterMode === btn.id
                  ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                  : 'border border-white/10 bg-zinc-900/75 text-zinc-300 hover:border-white/25'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-2xl border border-white/[0.08] bg-zinc-900/60 p-5"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-rose-500/30 bg-zinc-900/90 p-8 text-center">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-rose-400" />
          <h2 className="font-display text-lg font-bold text-white">Failed to Load Venues</h2>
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
          {enrichedVenues.map((venue, idx) => {
            const isHighAlt = venue.altitude_meters >= 1000;
            const altPct = Math.min(100, Math.max(4, Math.round((venue.altitude_meters / 2240) * 100)));

            return (
              <motion.div
                key={venue.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25) }}
              >
                <SpotlightCard className="flex h-full flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <MapPin
                          className={`h-4 w-4 shrink-0 ${
                            isHighAlt ? 'text-amber-300' : 'text-zinc-400'
                          }`}
                        />
                        <h2 className="font-display text-lg font-bold text-white">
                          {venue.name}
                        </h2>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                        <Calendar className="h-3 w-3 text-amber-300" />
                        {venue.matchCount} matches
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 rounded-xl border border-white/[0.08] bg-zinc-950/60 p-3.5">
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 text-zinc-300">
                            <Mountain className="h-3.5 w-3.5 text-amber-300" />
                            Elevation
                          </span>
                          <span
                            className={`font-mono font-bold ${
                              isHighAlt ? 'text-amber-300' : 'text-zinc-200'
                            }`}
                          >
                            {venue.altitude_meters}m
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full ${
                              isHighAlt
                                ? 'bg-gradient-to-r from-amber-300 to-rose-400'
                                : 'bg-gradient-to-r from-zinc-400 to-sky-400'
                            }`}
                            style={{ width: `${altPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-zinc-300">
                          <ThermometerSun className="h-3.5 w-3.5 text-sky-300" />
                          Summer Climate
                        </span>
                        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-200">
                          {venue.summer_climate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/matches?venue=${encodeURIComponent(venue.name)}`)}
                    className="mt-4 flex w-full cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 font-display text-xs font-semibold text-zinc-200 transition-colors hover:border-amber-300/40 hover:bg-amber-300/10 hover:text-amber-100"
                  >
                    <span>View Fixtures at Venue</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

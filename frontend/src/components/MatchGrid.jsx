import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Mountain,
  SlidersHorizontal,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { MatchCard } from './MatchCard';

const SORT_OPTIONS = [
  { id: 'date', label: 'Kickoff Date' },
  { id: 'rank', label: 'Top Rank Clash' },
  { id: 'altitude', label: 'Highest Altitude' },
];

export const MatchGrid = ({
  matches,
  teamsMap,
  venuesMap,
  predictionsMap,
  onPredict,
  initialGroup = 'ALL',
  initialVenue = '',
  initialQuery = '',
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery || initialVenue || '');
  const [selectedGroup, setSelectedGroup] = useState(initialGroup || 'ALL');
  const [sortBy, setSortBy] = useState('date');
  const [highAltOnly, setHighAltOnly] = useState(false);
  const [predictedOnly, setPredictedOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const matchesPerPage = 12;

  const updateSearch = (val) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const updateGroup = (grp) => {
    setSelectedGroup(grp);
    setCurrentPage(1);
  };

  const updateSort = (val) => {
    setSortBy(val);
    setCurrentPage(1);
  };

  const toggleHighAlt = () => {
    setHighAltOnly((v) => !v);
    setCurrentPage(1);
  };

  const togglePredicted = () => {
    setPredictedOnly((v) => !v);
    setCurrentPage(1);
  };

  const toggleShowAll = () => {
    setShowAll((v) => !v);
    setCurrentPage(1);
  };

  const groups = useMemo(() => {
    const unique = Array.from(new Set((matches || []).map((m) => m.group))).sort();
    return ['ALL', ...unique];
  }, [matches]);

  const predictedCount = useMemo(
    () => Object.keys(predictionsMap || {}).length,
    [predictionsMap]
  );

  const filteredMatches = useMemo(() => {
    if (!matches) return [];
    const q = searchQuery.trim().toLowerCase();

    const list = matches.filter((m) => {
      if (selectedGroup !== 'ALL' && m.group !== selectedGroup) return false;
      const venueMeta = venuesMap?.[m.venue];
      if (highAltOnly && (venueMeta?.altitude_meters ?? 0) < 1000) return false;
      if (predictedOnly && !predictionsMap?.[m.id]) return false;

      if (q) {
        const hay = `${m.home_team} ${m.away_team} ${m.venue} ${m.group}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rank') {
        const rankA =
          (teamsMap?.[a.home_team]?.fifa_ranking ?? 99) +
          (teamsMap?.[a.away_team]?.fifa_ranking ?? 99);
        const rankB =
          (teamsMap?.[b.home_team]?.fifa_ranking ?? 99) +
          (teamsMap?.[b.away_team]?.fifa_ranking ?? 99);
        return rankA - rankB;
      }
      if (sortBy === 'altitude') {
        const altA = venuesMap?.[a.venue]?.altitude_meters ?? 0;
        const altB = venuesMap?.[b.venue]?.altitude_meters ?? 0;
        return altB - altA;
      }
      return new Date(a.date) - new Date(b.date);
    });
  }, [matches, searchQuery, selectedGroup, sortBy, highAltOnly, predictedOnly, teamsMap, venuesMap, predictionsMap]);

  const totalPages = Math.max(1, Math.ceil(filteredMatches.length / matchesPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = showAll ? 0 : (safePage - 1) * matchesPerPage;
  const currentMatches = showAll
    ? filteredMatches
    : filteredMatches.slice(startIndex, startIndex + matchesPerPage);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedGroup !== 'ALL' ||
    highAltOnly ||
    predictedOnly ||
    sortBy !== 'date';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedGroup('ALL');
    setSortBy('date');
    setHighAltOnly(false);
    setPredictedOnly(false);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {/* Filter & Controls Toolbar */}
      <div className="mb-6 rounded-2xl border border-white/[0.08] bg-zinc-900/75 p-4 backdrop-blur-xl sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => updateSearch(e.target.value)}
              placeholder="Search country, stadium, or city (e.g. Brazil, Mexico City)..."
              className="w-full rounded-xl border border-white/10 bg-zinc-950/80 py-2.5 pr-9 pl-10 text-sm text-white placeholder-zinc-500 transition-colors focus:border-amber-300/50 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => updateSearch('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Toggles & Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleHighAlt}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                highAltOnly
                  ? 'border-amber-300/45 bg-amber-300/15 text-amber-200'
                  : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25'
              }`}
            >
              <Mountain className="h-3.5 w-3.5" />
              <span>Altitude ≥1,000m</span>
            </button>

            {predictedCount > 0 && (
              <button
                type="button"
                onClick={togglePredicted}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                  predictedOnly
                    ? 'border-zinc-200 bg-zinc-100 text-zinc-950'
                    : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Analyzed ({predictedCount})</span>
              </button>
            )}

            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-400" />
              <select
                value={sortBy}
                onChange={(e) => updateSort(e.target.value)}
                aria-label="Sort matches"
                className="cursor-pointer bg-transparent text-xs font-medium text-zinc-200 focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-zinc-900 text-white">
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-white/10 px-2.5 py-2 text-xs text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Group Filter Pills */}
        <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.08] pt-3.5">
          {groups.map((grp) => {
            const active = selectedGroup === grp;
            return (
              <button
                key={grp}
                type="button"
                onClick={() => updateGroup(grp)}
                className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-display text-xs font-semibold transition-all ${
                  active
                    ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                    : 'border border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white'
                }`}
              >
                {grp === 'ALL' ? `All Groups (${matches.length})` : grp}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
        <span>
          Showing <strong className="text-white">{currentMatches.length}</strong> of{' '}
          <strong className="text-white">{filteredMatches.length}</strong> matching fixtures
        </span>
        {filteredMatches.length > matchesPerPage && (
          <button
            type="button"
            onClick={toggleShowAll}
            className="cursor-pointer font-medium text-amber-200 underline-offset-4 hover:text-amber-100 hover:underline"
          >
            {showAll ? 'Paginate (12 per page)' : `Show all ${filteredMatches.length} matches`}
          </button>
        )}
      </div>

      {/* Empty State or Match Grid */}
      {currentMatches.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-zinc-900/60 py-16 text-center">
          <p className="font-display text-lg font-semibold text-white">
            No fixtures match your current filters
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try clearing your search term or switching back to All Groups.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-white"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {currentMatches.map((match, idx) => (
            <motion.div
              key={match.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25) }}
              className="h-full"
            >
              <MatchCard
                match={match}
                homeTeamMeta={teamsMap?.[match.home_team]}
                awayTeamMeta={teamsMap?.[match.away_team]}
                venueMeta={venuesMap?.[match.venue]}
                cachedPrediction={predictionsMap?.[match.id]}
                onPredict={onPredict}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {!showAll && totalPages > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-zinc-900/75 px-5 py-3.5 backdrop-blur-xl">
          <div className="font-mono text-xs text-zinc-400">
            Page <span className="text-white">{safePage}</span> of{' '}
            <span className="text-white">{totalPages}</span> ({startIndex + 1}–
            {Math.min(startIndex + matchesPerPage, filteredMatches.length)} of{' '}
            {filteredMatches.length})
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>

            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 disabled:cursor-not-allowed disabled:opacity-35"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

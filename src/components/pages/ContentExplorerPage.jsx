import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Film,
  Tv,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Calendar,
  Clock,
  Layers,
  X,
} from 'lucide-react';
import { CLUSTER_PALETTE, CLUSTER_BG_TINTS, formatNumber } from '../../utils/formatters';

const PAGE_SIZE = 24;

function normalizeSearchText(str = '') {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function compactSearchText(str = '') {
  return normalizeSearchText(str).replace(/\s+/g, '');
}

function matchesField(fieldValue, rawQuery, normQuery, compactQuery) {
  if (!fieldValue) return false;
  const rawField = fieldValue.toLowerCase();
  if (rawField.includes(rawQuery)) return true;
  if (normQuery && normalizeSearchText(fieldValue).includes(normQuery)) return true;
  if (compactQuery && compactSearchText(fieldValue).includes(compactQuery)) return true;
  return false;
}

export default function ContentExplorerPage({
  catalog,
  summary,
  mlResults,
  loading,
  onSelectTitle,
}) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [genreFilter, setGenreFilter] = useState('ALL');
  const [countryFilter, setCountryFilter] = useState('ALL');
  const [ratingFilter, setRatingFilter] = useState('ALL');
  const [clusterFilter, setClusterFilter] = useState('ALL');
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  const [sortBy, setSortBy] = useState('title_asc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 180);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [
    debouncedQuery,
    typeFilter,
    genreFilter,
    countryFilter,
    ratingFilter,
    clusterFilter,
    yearFrom,
    yearTo,
    sortBy,
  ]);

  const filtered = useMemo(() => {
    if (!catalog) return [];
    const yf = yearFrom ? Number(yearFrom) : null;
    const yt = yearTo ? Number(yearTo) : null;
    const cl = clusterFilter !== 'ALL' ? Number(clusterFilter) : null;

    const rawQuery = debouncedQuery.trim().toLowerCase();
    const normQuery = rawQuery ? normalizeSearchText(debouncedQuery) : '';
    const compactQuery = rawQuery ? compactSearchText(debouncedQuery) : '';

    const list = catalog.filter((item) => {
      if (typeFilter !== 'ALL' && item.type !== typeFilter) return false;
      if (ratingFilter !== 'ALL' && item.rating !== ratingFilter) return false;
      if (cl !== null && item.cluster !== cl) return false;
      if (yf && item.release_year < yf) return false;
      if (yt && item.release_year > yt) return false;
      if (genreFilter !== 'ALL') {
        const genres = item.listed_in.split(',').map((g) => g.trim());
        if (!genres.includes(genreFilter)) return false;
      }
      if (countryFilter !== 'ALL') {
        const countries = item.country.split(',').map((c) => c.trim());
        if (!countries.includes(countryFilter)) return false;
      }
      if (rawQuery) {
        const matchTitle = matchesField(item.title, rawQuery, normQuery, compactQuery);
        const matchId = item.show_id.toLowerCase().includes(rawQuery);
        const matchDir = matchesField(item.director, rawQuery, normQuery, compactQuery);
        if (!matchTitle && !matchId && !matchDir) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'title_desc':
        sorted.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'year_desc':
        sorted.sort((a, b) => b.release_year - a.release_year || a.title.localeCompare(b.title));
        break;
      case 'year_asc':
        sorted.sort((a, b) => a.release_year - b.release_year || a.title.localeCompare(b.title));
        break;
      case 'added_desc':
        sorted.sort((a, b) => (b.added_year || 0) - (a.added_year || 0) || a.title.localeCompare(b.title));
        break;
      case 'duration_desc':
        sorted.sort((a, b) => b.duration_num - a.duration_num);
        break;
      case 'title_asc':
      default:
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
    return sorted;
  }, [
    catalog,
    debouncedQuery,
    typeFilter,
    genreFilter,
    countryFilter,
    ratingFilter,
    clusterFilter,
    yearFrom,
    yearTo,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const hasActiveFilters =
    searchInput ||
    typeFilter !== 'ALL' ||
    genreFilter !== 'ALL' ||
    countryFilter !== 'ALL' ||
    ratingFilter !== 'ALL' ||
    clusterFilter !== 'ALL' ||
    yearFrom ||
    yearTo;

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setTypeFilter('ALL');
    setGenreFilter('ALL');
    setCountryFilter('ALL');
    setRatingFilter('ALL');
    setClusterFilter('ALL');
    setYearFrom('');
    setYearTo('');
    setSortBy('title_asc');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setDebouncedQuery(searchInput.trim().toLowerCase());
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setPage(1);
  };

  if (loading || !catalog || !summary) {
    return (
      <div className="space-y-6">
        <div className="h-36 rounded-2xl skeleton-shimmer" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-56 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Search & Filter Panel */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Content Explorer
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Browse all {formatNumber(catalog.length)} cleaned titles using authentic metadata (typographic cards shown without fabricated posters).
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-zinc-200 font-mono">
              {formatNumber(filtered.length)} matching titles
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E50914]/15 hover:bg-[#E50914]/30 text-red-200 border border-[#E50914]/35 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Search + Primary Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <form
            onSubmit={handleSearchSubmit}
            className="md:col-span-6 flex items-stretch gap-2"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, director, or show_id (e.g., Spider-Man, s104)..."
                aria-label="Search titles"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-black/50 border border-white/10 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              aria-label="Search catalog titles"
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-xs sm:text-sm font-semibold shadow-redGlow transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </form>

          <div className="md:col-span-3 flex rounded-xl bg-black/50 p-1 border border-white/10 text-xs">
            {['ALL', 'Movie', 'TV Show'].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setTypeFilter(fmt)}
                className={`flex-1 py-1.5 rounded-lg font-medium transition-colors ${
                  typeFilter === fmt
                    ? 'bg-[#E50914] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {fmt === 'ALL' ? 'All' : fmt}
              </button>
            ))}
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-zinc-400 shrink-0 hidden sm:block" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort titles"
              className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200 focus:border-[#E50914] outline-none"
            >
              <option value="title_asc">Sort: Title (A → Z)</option>
              <option value="title_desc">Sort: Title (Z → A)</option>
              <option value="year_desc">Sort: Release Year (Newest)</option>
              <option value="year_asc">Sort: Release Year (Oldest)</option>
              <option value="added_desc">Sort: Date Added (Newest)</option>
              <option value="duration_desc">Sort: Duration / Seasons (Longest)</option>
            </select>
          </div>
        </div>

        {/* Detailed Dropdown Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            aria-label="Filter by genre"
            className="px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-zinc-200 focus:border-[#E50914] outline-none"
          >
            <option value="ALL">All Genres ({summary.filterOptions.genres.length})</option>
            {summary.filterOptions.genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            aria-label="Filter by country"
            className="px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-zinc-200 focus:border-[#E50914] outline-none"
          >
            <option value="ALL">All Countries ({summary.filterOptions.countries.length})</option>
            {summary.filterOptions.countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            aria-label="Filter by rating"
            className="px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-zinc-200 focus:border-[#E50914] outline-none"
          >
            <option value="ALL">All Ratings</option>
            {summary.filterOptions.ratings.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={clusterFilter}
            onChange={(e) => setClusterFilter(e.target.value)}
            aria-label="Filter by ML cluster"
            className="px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-zinc-200 focus:border-[#E50914] outline-none"
          >
            <option value="ALL">All 7 Clusters (Local Export)</option>
            {mlResults?.clusters.map((cl) => (
              <option key={cl.id} value={cl.id}>
                C{cl.id}: {cl.theme}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={summary.filterOptions.releaseYearMin}
            max={summary.filterOptions.releaseYearMax}
            value={yearFrom}
            onChange={(e) => setYearFrom(e.target.value)}
            placeholder={`From ${summary.filterOptions.releaseYearMin}`}
            aria-label="Release year from"
            className="px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-zinc-200 placeholder-zinc-500 focus:border-[#E50914] outline-none"
          />

          <input
            type="number"
            min={summary.filterOptions.releaseYearMin}
            max={summary.filterOptions.releaseYearMax}
            value={yearTo}
            onChange={(e) => setYearTo(e.target.value)}
            placeholder={`To ${summary.filterOptions.releaseYearMax}`}
            aria-label="Release year to"
            className="px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-zinc-200 placeholder-zinc-500 focus:border-[#E50914] outline-none"
          />
        </div>
      </div>

      {/* Content Cards Grid */}
      {pageItems.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-white">
            No matching titles found in the dataset
          </p>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Try clearing one or more filters or broadening your search query.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E50914] text-white text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {pageItems.map((item) => {
            const accentColor = CLUSTER_PALETTE[item.cluster % CLUSTER_PALETTE.length];
            return (
              <button
                key={item.show_id}
                type="button"
                onClick={() => onSelectTitle(item)}
                className="text-left glass-card-hover rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                {/* Typographic poster header band */}
                <div>
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: accentColor }}
                  />
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                          item.type === 'Movie'
                            ? 'bg-[#E50914]/15 text-red-300 border border-[#E50914]/30'
                            : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                        }`}
                      >
                        {item.type === 'Movie' ? (
                          <Film className="w-3 h-3" />
                        ) : (
                          <Tv className="w-3 h-3" />
                        )}
                        {item.type}
                      </span>

                      <span className="font-mono text-[10px] text-zinc-400">
                        {item.show_id} • {item.rating}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white leading-snug line-clamp-2 group-hover:text-red-300 transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-white/[0.06] space-y-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {item.release_year}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.duration}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate max-w-[110px]">
                      <Globe2 className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.primary_country}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-300 truncate">
                      {item.genre}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${
                        CLUSTER_BG_TINTS[item.cluster % CLUSTER_BG_TINTS.length]
                      }`}
                    >
                      <Layers className="w-2.5 h-2.5" />
                      C{item.cluster}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="glass-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-zinc-400">
            Page <strong className="text-white">{safePage}</strong> of{' '}
            <strong className="text-white">{formatNumber(totalPages)}</strong> • Showing{' '}
            {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
            {formatNumber(filtered.length)}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-40 disabled:pointer-events-none text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-40 disabled:pointer-events-none text-white transition-colors"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

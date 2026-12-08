import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Search,
  Film,
  Tv,
  Info,
  ArrowRight,
  Layers,
  Tag,
  Cpu,
  X,
} from 'lucide-react';
import {
  CLUSTER_BG_TINTS,
  getSharedKeywords,
  getSharedGenres,
  computeSvdTopSimilar,
} from '../../utils/formatters';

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

export default function SimilarityPage({
  catalog,
  mlResults,
  tfidfSimilar,
  svdBuffer,
  similarityLoading,
  ensureSimilarityData,
  seedTitle,
  onChangeSeedTitle,
  onSelectTitle,
}) {
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [submittedNoMatch, setSubmittedNoMatch] = useState(false);
  const [mode, setMode] = useState('tfidf'); // 'tfidf' | 'svd'
  const [formatFilter, setFormatFilter] = useState('ALL'); // 'ALL' | 'Movie' | 'TV Show'

  useEffect(() => {
    ensureSimilarityData();
  }, [ensureSimilarityData]);

  // Pick a default real title from catalog if none selected yet
  const activeSeed = useMemo(() => {
    if (!catalog?.length) return null;
    if (seedTitle) return seedTitle;
    const preferred = ['Stranger Things', 'Inception', 'Sacred Games', '3%', '21'];
    for (const name of preferred) {
      const hit = catalog.find((c) => c.title === name);
      if (hit) return hit;
    }
    return catalog[0];
  }, [catalog, seedTitle]);

  const quickExamples = useMemo(() => {
    if (!catalog?.length) return [];
    const candidates = [
      'Stranger Things',
      'Inception',
      'Sacred Games',
      'Black Mirror',
      '3 Idiots',
      'Our Planet',
    ];
    return candidates
      .map((t) => catalog.find((c) => c.title === t))
      .filter(Boolean);
  }, [catalog]);

  const searchMatches = useMemo(() => {
    const rawQuery = query.trim().toLowerCase();
    if (!catalog || !rawQuery) return [];

    const normQuery = normalizeSearchText(query);
    const compactQuery = compactSearchText(query);

    const exact = [];
    const prefix = [];
    const partial = [];

    for (const c of catalog) {
      const rawTitle = c.title.toLowerCase();
      const normTitle = normalizeSearchText(c.title);
      const compactTitle = compactSearchText(c.title);
      const idLower = c.show_id.toLowerCase();

      if (
        rawTitle === rawQuery ||
        idLower === rawQuery ||
        (normQuery && normTitle === normQuery) ||
        (compactQuery && compactTitle === compactQuery)
      ) {
        exact.push(c);
      } else if (
        rawTitle.startsWith(rawQuery) ||
        (normQuery && normTitle.startsWith(normQuery)) ||
        (compactQuery && compactTitle.startsWith(compactQuery))
      ) {
        prefix.push(c);
      } else if (
        rawTitle.includes(rawQuery) ||
        (normQuery && normTitle.includes(normQuery)) ||
        (compactQuery && compactTitle.includes(compactQuery))
      ) {
        partial.push(c);
      }
    }

    return [...exact, ...prefix, ...partial];
  }, [catalog, query]);

  const searchSuggestions = useMemo(
    () => searchMatches.slice(0, 8),
    [searchMatches]
  );

  const handleSelectSeed = (item) => {
    onChangeSeedTitle(item);
    setQuery('');
    setDropdownOpen(false);
    setSubmittedNoMatch(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (searchMatches.length > 0) {
      handleSelectSeed(searchMatches[0]);
    } else {
      setSubmittedNoMatch(true);
      setDropdownOpen(true);
    }
  };

  const similarItems = useMemo(() => {
    if (!activeSeed || !catalog) return [];

    let rawPairs = [];
    if (mode === 'tfidf') {
      if (!tfidfSimilar) return [];
      rawPairs = tfidfSimilar[activeSeed.idx] || [];
    } else {
      if (!svdBuffer) return [];
      rawPairs = computeSvdTopSimilar(
        svdBuffer,
        catalog.length,
        activeSeed.idx,
        40,
        formatFilter
      );
    }

    const mapped = rawPairs
      .map(([idx, score]) => {
        const item = catalog[idx];
        if (!item) return null;
        if (formatFilter !== 'ALL' && item.type !== formatFilter) return null;
        return {
          item,
          score,
          sharedGenres: getSharedGenres(activeSeed, item),
          sharedKeywords: getSharedKeywords(activeSeed, item, 5),
        };
      })
      .filter(Boolean)
      .slice(0, 12);

    return mapped;
  }, [activeSeed, catalog, mode, tfidfSimilar, svdBuffer, formatFilter]);

  const isLoading = !catalog || similarityLoading || (mode === 'tfidf' ? !tfidfSimilar : !svdBuffer);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header + Epistemic Distinction Banner */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-6 h-6 text-[#E50914]" />
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Similar Content Discovery
              </h1>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Genuine cosine similarity computed directly from the notebook&apos;s TF-IDF (6,000-D) and Truncated SVD (50-D) text feature pipeline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-black/50 p-1 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setMode('tfidf')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  mode === 'tfidf'
                    ? 'bg-[#E50914] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                TF-IDF Cosine (6,000-D)
              </button>
              <button
                type="button"
                onClick={() => setMode('svd')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  mode === 'svd'
                    ? 'bg-[#E50914] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                SVD Latent Vector (50-D)
              </button>
            </div>

            <div className="inline-flex rounded-xl bg-black/50 p-1 border border-white/10 text-xs">
              {['ALL', 'Movie', 'TV Show'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={`px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                    formatFilter === fmt
                      ? 'bg-white/15 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {fmt === 'ALL' ? 'Any Type' : fmt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl p-3.5 bg-sky-500/[0.08] border border-sky-500/25 flex items-start gap-2.5 text-xs text-sky-100/90 leading-relaxed">
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-sky-300">Content Similarity vs. Personalized Recommendations:</strong>{' '}
            These matches measure purely <em>textual metadata proximity</em> (genre tags + plot descriptions via cosine similarity). They are <strong>not</strong> personalized viewing recommendations, which require subscriber watch history, collaborative filtering, and engagement telemetry.
          </div>
        </div>
      </div>

      {/* Title Selector + Quick Seeds */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <form onSubmit={handleSearchSubmit} className="relative">
          <div className="flex items-stretch gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setDropdownOpen(true);
                  setSubmittedNoMatch(false);
                }}
                onFocus={() => {
                  if (query.trim()) setDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setDropdownOpen(false);
                  }
                }}
                placeholder="Search any of the 7,787 titles (e.g., Spider-Man, 3%, Inception)..."
                aria-label="Search seed title for similarity"
                className="w-full pl-10 pr-9 py-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setDropdownOpen(false);
                    setSubmittedNoMatch(false);
                  }}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              aria-label="Search matching title"
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-semibold shadow-redGlow transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>

          {dropdownOpen && query.trim() && (
            <div className="absolute left-0 right-0 top-full mt-2 z-30 rounded-xl bg-[#18181e] border border-white/15 shadow-cinematic overflow-hidden">
              {searchSuggestions.length > 0 ? (
                searchSuggestions.map((s) => (
                  <button
                    key={s.show_id}
                    type="button"
                    onClick={() => handleSelectSeed(s)}
                    className="w-full text-left px-4 py-2.5 hover:bg-white/[0.08] flex items-center justify-between gap-3 border-b border-white/[0.05] last:border-b-0"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {s.title}
                      </div>
                      <div className="text-[11px] text-zinc-400 truncate">
                        {s.show_id} • {s.type} • {s.release_year} • {s.listed_in}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />
                  </button>
                ))
              ) : (
                <div className="px-4 py-3.5 text-xs text-zinc-300 flex items-center justify-between gap-2">
                  <span>No matching titles found in the dataset</span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setDropdownOpen(false);
                      setSubmittedNoMatch(false);
                    }}
                    className="text-[11px] text-[#E50914] hover:text-red-400 font-medium shrink-0"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          )}
        </form>

        {submittedNoMatch && query.trim() && (
          <div
            role="status"
            className="rounded-xl px-4 py-2.5 bg-[#E50914]/10 border border-[#E50914]/35 text-xs text-red-200"
          >
            No matching titles found in the dataset
          </div>
        )}

        {quickExamples.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-zinc-400">Quick seeds:</span>
            {quickExamples.map((ex) => (
              <button
                key={ex.show_id}
                type="button"
                onClick={() => handleSelectSeed(ex)}
                className={`px-3 py-1 rounded-full border transition-colors ${
                  activeSeed?.show_id === ex.show_id
                    ? 'bg-[#E50914] border-[#E50914] text-white'
                    : 'bg-white/[0.04] border-white/10 text-zinc-300 hover:text-white hover:border-white/25'
                }`}
              >
                {ex.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Seed Card */}
      {activeSeed && (
        <div className="rounded-2xl p-6 hero-gradient border border-[#E50914]/35 shadow-cinematic">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E50914] text-white">
                  Selected Seed Title
                </span>
                <span className="font-mono text-xs text-zinc-300">
                  {activeSeed.show_id}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-zinc-200">
                  {activeSeed.type} • {activeSeed.release_year} • {activeSeed.duration} • {activeSeed.rating}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded border ${
                    CLUSTER_BG_TINTS[activeSeed.cluster % CLUSTER_BG_TINTS.length]
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  Cluster {activeSeed.cluster}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white">{activeSeed.title}</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {activeSeed.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeSeed.listed_in.split(',').map((g) => (
                  <span
                    key={g}
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-black/40 border border-white/10 text-zinc-300"
                  >
                    <Tag className="w-2.5 h-2.5 text-[#E50914]" />
                    {g.trim()}
                  </span>
                ))}
              </div>
            </div>

            <div className="shrink-0 flex flex-col items-start md:items-end gap-2">
              <div className="px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#E50914]" />
                <span>
                  Vector Space:{' '}
                  <strong className="text-white">
                    {mode === 'tfidf' ? '6,000-D TF-IDF' : '50-D Truncated SVD'}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectTitle(activeSeed)}
                className="text-xs text-zinc-300 hover:text-white underline underline-offset-4"
              >
                View Full Metadata
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ranked Similar Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-52 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : similarItems.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-400">
          No matching titles found for this format filter. Try switching &ldquo;Any Type&rdquo; or testing 50-D SVD mode.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {similarItems.map(({ item, score, sharedGenres, sharedKeywords }, rank) => {
            const pct = Math.max(0, Math.min(100, score * 100));
            return (
              <div
                key={item.show_id}
                className="glass-card-hover rounded-2xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-zinc-400">
                      #{rank + 1} • {item.show_id}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {pct.toFixed(1)}% cosine
                    </span>
                  </div>

                  {/* Similarity bar */}
                  <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E50914] to-emerald-400"
                      style={{ width: `${Math.max(6, pct)}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {item.type === 'Movie' ? (
                      <Film className="w-3.5 h-3.5 text-[#E50914] shrink-0" />
                    ) : (
                      <Tv className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    )}
                    <h3 className="text-base font-bold text-white line-clamp-1">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-[11px] text-zinc-400">
                    {item.release_year} • {item.duration} • {item.rating} • {item.primary_country}
                  </p>

                  <p className="text-xs text-zinc-300 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Shared evidence tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sharedGenres.map((g) => (
                      <span
                        key={g}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-[#E50914]/15 text-red-200 border border-[#E50914]/30"
                      >
                        {g}
                      </span>
                    ))}
                    {sharedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-300 border border-white/10 font-mono"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTitle(item)}
                    className="text-xs font-medium text-zinc-300 hover:text-white transition-colors"
                  >
                    Inspect Details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectSeed(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E50914] hover:text-red-400 transition-colors"
                  >
                    Use as Seed
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

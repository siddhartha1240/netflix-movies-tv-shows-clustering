import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { SlidersHorizontal, CheckCircle2, AlertTriangle, FlaskConical } from 'lucide-react';
import ChartCard from '../ui/ChartCard';
import PlotlyChart from '../ui/PlotlyChart';
import { SkeletonChart } from '../ui/Skeleton';

function EdaTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#18181c]/95 border border-white/15 px-3.5 py-2.5 shadow-cinematic text-xs backdrop-blur-md">
      {label !== undefined && <p className="font-semibold text-white mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-semibold text-white">
            {typeof entry.value === 'number'
              ? entry.name?.includes('%')
                ? `${entry.value}%`
                : entry.value.toLocaleString('en-US')
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function EdaPage({ summary, loading }) {
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [countryMode, setCountryMode] = useState('primary'); // primary | all
  const [genreMode, setGenreMode] = useState('primary'); // primary | all
  const [releaseRange, setReleaseRange] = useState('recent25'); // recent25 | all
  const [topN, setTopN] = useState(10);

  const filteredCountries = useMemo(() => {
    if (!summary) return [];
    const src =
      countryMode === 'primary' ? summary.topPrimaryCountries : summary.topAllCountries;
    return src.slice(0, topN).map((row) => ({
      ...row,
      displayCount:
        formatFilter === 'Movie'
          ? row.movies
          : formatFilter === 'TV Show'
          ? row.tvShows
          : row.total,
    }));
  }, [summary, countryMode, topN, formatFilter]);

  const filteredGenres = useMemo(() => {
    if (!summary) return [];
    const src = genreMode === 'primary' ? summary.primaryGenres : summary.allGenres;
    return src
      .map((row) => ({
        ...row,
        displayCount:
          formatFilter === 'Movie'
            ? row.movies
            : formatFilter === 'TV Show'
            ? row.tvShows
            : row.total,
      }))
      .filter((r) => r.displayCount > 0)
      .sort((a, b) => b.displayCount - a.displayCount)
      .slice(0, topN);
  }, [summary, genreMode, topN, formatFilter]);

  const filteredReleaseYears = useMemo(() => {
    if (!summary) return [];
    const arr = summary.releaseYears;
    return releaseRange === 'recent25' ? arr.slice(-25) : arr;
  }, [summary, releaseRange]);

  const heatmapData = useMemo(() => {
    if (!summary) return null;
    const cm = summary.correlationMatrix;
    return {
      data: [
        {
          z: cm.values,
          x: cm.columns,
          y: cm.columns,
          type: 'heatmap',
          colorscale: [
            [0, '#1d4ed8'],
            [0.5, '#18181c'],
            [1, '#E50914'],
          ],
          zmin: -1,
          zmax: 1,
          text: cm.values.map((row) => row.map((v) => v.toFixed(2))),
          texttemplate: '%{text}',
          textfont: { color: '#ffffff', size: 12 },
          hovertemplate: '%{y} vs %{x}: %{z:.4f}<extra></extra>',
        },
      ],
      layout: {
        margin: { t: 20, r: 20, b: 60, l: 105 },
        xaxis: { tickfont: { color: '#d4d4d8', size: 11 } },
        yaxis: { tickfont: { color: '#d4d4d8', size: 11 }, autorange: 'reversed' },
      },
    };
  }, [summary]);

  const pairScatterData = useMemo(() => {
    if (!summary) return null;
    const pts = summary.pairPlotSample;
    return {
      data: [
        {
          x: pts.map((p) => p.release_year),
          y: pts.map((p) => p.duration_num),
          text: pts.map(
            (p) =>
              `<b>${p.title}</b><br>Released: ${p.release_year}<br>Added: ${p.added_year}<br>Duration: ${p.duration_num} min<br>Genre: ${p.genre}`
          ),
          hoverinfo: 'text',
          mode: 'markers',
          type: 'scattergl',
          marker: {
            size: 7,
            opacity: 0.78,
            color: pts.map((p) => p.added_year),
            colorscale: [
              [0, '#38BDF8'],
              [0.5, '#F59E0B'],
              [1, '#E50914'],
            ],
            colorbar: {
              title: { text: 'Added Yr', font: { size: 11, color: '#a1a1aa' } },
              tickfont: { color: '#a1a1aa', size: 10 },
              thickness: 12,
            },
          },
        },
      ],
      layout: {
        margin: { t: 18, r: 20, b: 44, l: 52 },
        xaxis: {
          title: 'Release Year',
          gridcolor: 'rgba(255,255,255,0.06)',
          zeroline: false,
        },
        yaxis: {
          title: 'Movie Duration (minutes)',
          gridcolor: 'rgba(255,255,255,0.06)',
          zeroline: false,
        },
      },
    };
  }, [summary]);

  if (loading || !summary) {
    return (
      <div className="space-y-6">
        <div className="h-16 rounded-2xl skeleton-shimmer" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart />
          <SkeletonChart />
          <SkeletonChart />
          <SkeletonChart />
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
      {/* Header + Interactive Filter Controls */}
      <div className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Exploratory Data Analysis
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            14 interactive visualizations covering all 15 notebook analytical dimensions and 3 Chi-square hypothesis tests across 7,787 records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#E50914]" />
            <span>Filters:</span>
          </div>

          {/* Format filter */}
          <div className="inline-flex rounded-xl bg-black/40 p-1 border border-white/10 text-xs">
            {['ALL', 'Movie', 'TV Show'].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                  formatFilter === fmt
                    ? 'bg-[#E50914] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {fmt === 'ALL' ? 'All Formats' : fmt}
              </button>
            ))}
          </div>

          {/* Top-N filter */}
          <div className="inline-flex rounded-xl bg-black/40 p-1 border border-white/10 text-xs">
            {[10, 15].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setTopN(n)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  topN === n
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Top {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 1: Release Trends & Addition Trends + TV Share */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Content Release Trends"
          subtitle="Title volume by original theatrical/broadcast release year"
          badge="Peak: 2018 (1,121)"
          insight="2018 is the most common release year (1,121 titles), followed by 2017 (1,012) and 2019 (996), reflecting a modern-skewed catalogue."
          controls={
            <div className="inline-flex rounded-lg bg-black/40 p-0.5 border border-white/10 text-[11px]">
              <button
                type="button"
                onClick={() => setReleaseRange('recent25')}
                className={`px-2 py-1 rounded-md ${
                  releaseRange === 'recent25'
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-400'
                }`}
              >
                Last 25 Yrs
              </button>
              <button
                type="button"
                onClick={() => setReleaseRange('all')}
                className={`px-2 py-1 rounded-md ${
                  releaseRange === 'all' ? 'bg-white/15 text-white' : 'text-zinc-400'
                }`}
              >
                1925–2021
              </button>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={filteredReleaseYears} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="year" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {formatFilter !== 'TV Show' && (
                <Area
                  type="monotone"
                  dataKey="movies"
                  name="Movies"
                  stroke="#E50914"
                  fill="#E50914"
                  fillOpacity={0.28}
                  strokeWidth={2}
                />
              )}
              {formatFilter !== 'Movie' && (
                <Area
                  type="monotone"
                  dataKey="tvShows"
                  name="TV Shows"
                  stroke="#38BDF8"
                  fill="#38BDF8"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Catalogue Additions & TV Share Trend"
          subtitle="Annual additions by format overlaid with TV Show percentage share"
          badge="TV Share: 30.5% → 34.7%"
          insight="Additions peaked in 2019 (1,497 Movies vs 656 TV Shows). In 2020, total additions dipped to 2,009 (1,312 Movies vs 697 TV Shows) while TV share increased to 34.7%."
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={summary.addedYears} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="year" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#F59E0B"
                tick={{ fontSize: 11 }}
                domain={[0, 100]}
                unit="%"
              />
              <Tooltip content={<EdaTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {formatFilter !== 'TV Show' && (
                <Bar yAxisId="left" dataKey="movies" name="Movies" stackId="a" fill="#E50914" />
              )}
              {formatFilter !== 'Movie' && (
                <Bar yAxisId="left" dataKey="tvShows" name="TV Shows" stackId="a" fill="#38BDF8" />
              )}
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="tvSharePct"
                name="TV Share %"
                stroke="#F59E0B"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2: Top Countries & Genre Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title={`Top ${topN} Production Countries`}
          subtitle={
            countryMode === 'primary'
              ? 'First-listed country per title (81 known primary countries; 507 Unknown)'
              : 'All co-production countries split by comma (117 total unique countries)'
          }
          badge={countryMode === 'primary' ? '81 Primary' : '117 Total Unique'}
          insight="Primary country counts only the first-listed nation (81 known), whereas All Mentions splits multi-country co-productions (117 unique). India is 92.4% Movies; UK, Japan, and South Korea skew toward TV."
          controls={
            <div className="inline-flex rounded-lg bg-black/40 p-0.5 border border-white/10 text-[11px]">
              <button
                type="button"
                onClick={() => setCountryMode('primary')}
                className={`px-2 py-1 rounded-md ${
                  countryMode === 'primary' ? 'bg-white/15 text-white' : 'text-zinc-400'
                }`}
              >
                Primary
              </button>
              <button
                type="button"
                onClick={() => setCountryMode('all')}
                className={`px-2 py-1 rounded-md ${
                  countryMode === 'all' ? 'bg-white/15 text-white' : 'text-zinc-400'
                }`}
              >
                All Mentions
              </button>
            </div>
          }
          heightClass="h-[340px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredCountries}
              layout="vertical"
              margin={{ top: 5, right: 16, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="country" width={115} stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {formatFilter !== 'TV Show' && (
                <Bar dataKey="movies" name="Movies" stackId="a" fill="#E50914" />
              )}
              {formatFilter !== 'Movie' && (
                <Bar dataKey="tvShows" name="TV Shows" stackId="a" fill="#38BDF8" radius={[0, 4, 4, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title={`Top ${topN} Genres`}
          subtitle={
            genreMode === 'primary'
              ? 'First-listed genre label per title (36 primary genres)'
              : 'All individual genre tags split across listed_in (42 total unique tags)'
          }
          badge={genreMode === 'primary' ? '36 Primary' : '42 Total Tags'}
          insight="Primary genres take the first label in listed_in (36 unique), whereas All Tags splits every multi-label entry (42 unique tags; International Movies totals 2,437 tags)."
          controls={
            <div className="inline-flex rounded-lg bg-black/40 p-0.5 border border-white/10 text-[11px]">
              <button
                type="button"
                onClick={() => setGenreMode('primary')}
                className={`px-2 py-1 rounded-md ${
                  genreMode === 'primary' ? 'bg-white/15 text-white' : 'text-zinc-400'
                }`}
              >
                Primary
              </button>
              <button
                type="button"
                onClick={() => setGenreMode('all')}
                className={`px-2 py-1 rounded-md ${
                  genreMode === 'all' ? 'bg-white/15 text-white' : 'text-zinc-400'
                }`}
              >
                All Tags
              </button>
            </div>
          }
          heightClass="h-[340px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredGenres}
              layout="vertical"
              margin={{ top: 5, right: 16, left: 14, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="genre" width={155} stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {formatFilter !== 'TV Show' && (
                <Bar dataKey="movies" name="Movies" stackId="a" fill="#E50914" />
              )}
              {formatFilter !== 'Movie' && (
                <Bar dataKey="tvShows" name="TV Shows" stackId="a" fill="#38BDF8" radius={[0, 4, 4, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 3: Ratings by Format & Top Directors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Maturity Ratings by Content Type"
          subtitle="Distribution across all 14 rating codes plus 7 Unknown titles"
          badge="TV-MA: 2,863"
          insight="TV-MA (2,863) and TV-14 (1,931) account for 61.6% of titles. Film-specific MPAA codes (G, PG, PG-13, NC-17) appear exclusively on Movies."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.ratingsDistribution} margin={{ top: 8, right: 12, left: -12, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="rating"
                stroke="#a1a1aa"
                tick={{ fontSize: 10 }}
                angle={-30}
                textAnchor="end"
              />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {formatFilter !== 'TV Show' && (
                <Bar dataKey="movies" name="Movies" stackId="a" fill="#E50914" />
              )}
              {formatFilter !== 'Movie' && (
                <Bar dataKey="tvShows" name="TV Shows" stackId="a" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Top Directors by Title Count"
          subtitle="Exact director credit strings excluding 2,389 Unknown entries"
          badge="Top: 18 Titles"
          insight="Stand-up comedy & special directors Raúl Campos & Jan Suter (18), Marcus Raboy (16), and Jay Karas (14) lead credit frequency."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={summary.topDirectors.slice(0, topN)}
              layout="vertical"
              margin={{ top: 5, right: 16, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="director" width={150} stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Bar dataKey="total" name="Titles" fill="#F59E0B" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 4: Movie Duration & TV Show Seasons (separated units!) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Movie Runtime Distribution (Minutes)"
          subtitle={`5,377 Movies • Median ${summary.movieDurationStats.median}m • Mean ${summary.movieDurationStats.mean}m • Range ${summary.movieDurationStats.min}–${summary.movieDurationStats.max}m`}
          badge={`Mode: ${summary.movieDurationStats.modeMinutes}m (${summary.movieDurationStats.modeCount})`}
          insight="Movie lengths cluster tightly around 90–105 minutes (IQR 86–114 min); short films (3 min) and epics (312 min) are retained as valid extremes."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.movieDurationBins} margin={{ top: 8, right: 12, left: -12, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="range"
                stroke="#a1a1aa"
                tick={{ fontSize: 10 }}
                angle={-35}
                textAnchor="end"
              />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Bar dataKey="count" name="Movies" fill="#E50914" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="TV Show Season Depth"
          subtitle={`2,410 TV Shows • Median ${summary.tvSeasonsStats.median} Season • Max ${summary.tvSeasonsStats.max} Seasons`}
          badge="1 Season: 1,608 (66.7%)"
          insight="Two-thirds of TV shows (1,608) have a single season, followed by 2 seasons (382) and 3 seasons (184). Units are analyzed separately from movie minutes."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.tvSeasons} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="seasons" stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Bar dataKey="count" name="TV Shows" fill="#38BDF8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 5: Content Addition Lag & Missing Values */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Release-to-Addition Lag Distribution"
          subtitle={`Years elapsed between release_year and added_year (Movies median ${summary.lagByType.Movie.median} yr vs TV ${summary.lagByType['TV Show'].median} yr)`}
          badge="Same-Year: 3,023"
          insight="Most titles are added within 0–1 year of release, while older library acquisitions create a long right tail. Rare negative lags reflect date/edition metadata quirks."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.lagDistribution} margin={{ top: 8, right: 12, left: -12, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="bucket"
                stroke="#a1a1aa"
                tick={{ fontSize: 10 }}
                angle={-25}
                textAnchor="end"
              />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Bar dataKey="count" name="Titles" fill="#A855F7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Original Dataset Missing Values Audit"
          subtitle="Raw null counts across the 12 source columns prior to 'Unknown' imputation"
          badge="0 Duplicate Rows"
          insight="Director (2,389 / 30.7%), Cast (718 / 9.2%), Country (507 / 6.5%), and Rating (7) were labeled 'Unknown' to retain records without fabricating metadata; 10 missing date_added rows stay null."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={summary.missingValues.filter((m) => m.missingCount > 0)}
              layout="vertical"
              margin={{ top: 8, right: 20, left: 10, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="column" width={95} stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Bar dataKey="missingCount" name="Missing Rows" radius={[0, 4, 4, 0]}>
                {summary.missingValues
                  .filter((m) => m.missingCount > 0)
                  .map((entry, idx) => (
                    <Cell
                      key={entry.column}
                      fill={idx === 0 ? '#E50914' : idx === 1 ? '#F59E0B' : '#38BDF8'}
                    />
                  ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 5.5: Movies vs TV Shows (Chart 1) & Average Addition Lag Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Movies vs. TV Shows Volume (Chart 1)"
          subtitle="Overall catalogue composition across 7,787 deduplicated titles"
          badge="69.1% vs 30.9%"
          insight="Movies account for 5,377 titles (69.1%) compared with 2,410 TV shows (30.9%)."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.typeCounts} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="type" stroke="#a1a1aa" tick={{ fontSize: 12 }} />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
              <Tooltip content={<EdaTooltip />} />
              <Bar dataKey="count" name="Titles" radius={[6, 6, 0, 0]} barSize={72}>
                <Cell fill="#E50914" />
                <Cell fill="#38BDF8" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Average Addition Lag by Year (Movies vs. TV)"
          subtitle="Mean years between original release and Netflix addition date (2008–2021)"
          badge="Temporal Lag"
          insight="Movies consistently carry a higher mean addition lag (back-catalog licensing) than TV shows, which skew closer to contemporary releases."
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={summary.lagTrend} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="year" stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} unit="y" />
              <Tooltip content={<EdaTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {formatFilter !== 'TV Show' && (
                <Line
                  type="monotone"
                  dataKey="movieAvgLag"
                  name="Movies Avg Lag (yrs)"
                  stroke="#E50914"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  connectNulls
                />
              )}
              {formatFilter !== 'Movie' && (
                <Line
                  type="monotone"
                  dataKey="tvAvgLag"
                  name="TV Avg Lag (yrs)"
                  stroke="#38BDF8"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  connectNulls
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 6: Correlation Heatmap (Chart 14) & 500-Movie Sample Scatter (Chart 15) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Movie Numeric Correlation Matrix"
          subtitle="Pearson correlations across release_year, added_year, duration_num, and lag (Chart 14)"
          badge="5,377 Movies"
          insight="Release year and addition lag show -0.99 correlation mechanically because lag = added_year - release_year. Duration correlates weakly negatively (-0.20) with release year."
          heightClass="h-[340px]"
        >
          {heatmapData && (
            <PlotlyChart data={heatmapData.data} layout={heatmapData.layout} />
          )}
        </ChartCard>

        <ChartCard
          title="Multivariate Movie Sample (n = 500)"
          subtitle="Reproducible random_state=42 sample: Release Year vs. Runtime colored by Added Year (Chart 15)"
          badge="Interactive Hover"
          insight="Demonstrates dispersed movie durations across decades with dense concentration in recent release and addition years; exploratory only, not causal."
          heightClass="h-[340px]"
        >
          {pairScatterData && (
            <PlotlyChart data={pairScatterData.data} layout={pairScatterData.layout} />
          )}
        </ChartCard>
      </div>

      {/* Section 5: Hypothesis Testing Results */}
      <section className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="w-5 h-5 text-[#E50914]" />
            <div>
              <h2 className="text-lg font-bold text-white">
                Statistical Hypothesis Testing (α = 0.05)
              </h2>
              <p className="text-xs text-zinc-400">
                Three Chi-square tests of independence reproduced directly from Notebook Section 5
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {summary.hypothesisTests.map((t) => (
            <div
              key={t.id}
              className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.08] flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-zinc-400">Test #{t.id}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      t.expectedBelow5 > 0
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {t.expectedBelow5 > 0 ? (
                      <AlertTriangle className="w-3 h-3" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    {t.decision}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white">{t.title}</h3>

                <div className="text-[11px] text-zinc-400 space-y-1">
                  <div>
                    <strong className="text-zinc-300">H0:</strong> {t.h0}
                  </div>
                  <div>
                    <strong className="text-zinc-300">H1:</strong> {t.h1}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/[0.07]">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-1.5 rounded-lg bg-black/30">
                    <div className="text-[10px] text-zinc-400">χ² Stat</div>
                    <div className="text-xs font-mono font-semibold text-white">
                      {t.statistic.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-1.5 rounded-lg bg-black/30">
                    <div className="text-[10px] text-zinc-400">p-value</div>
                    <div className="text-xs font-mono font-semibold text-[#E50914]">
                      {t.pValueFormatted}
                    </div>
                  </div>
                  <div className="p-1.5 rounded-lg bg-black/30">
                    <div className="text-[10px] text-zinc-400">Exp &lt; 5</div>
                    <div className="text-xs font-mono font-semibold text-zinc-200">
                      {t.expectedBelow5} cells
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-zinc-300 leading-relaxed">
                  {t.interpretation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}

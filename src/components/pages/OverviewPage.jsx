import { motion } from 'framer-motion';
import {
  Film,
  Tv,
  Globe2,
  Tags,
  Layers,
  Database,
  ArrowRight,
  Compass,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import AnimatedCounter from '../ui/AnimatedCounter';
import ChartCard from '../ui/ChartCard';
import { SkeletonCard, SkeletonChart } from '../ui/Skeleton';
import { formatNumber } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#18181c]/95 border border-white/15 px-3.5 py-2.5 shadow-cinematic text-xs backdrop-blur-md">
      {label !== undefined && (
        <p className="font-semibold text-white mb-1.5">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-zinc-300">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color || entry.fill }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-white">
              {typeof entry.value === 'number'
                ? entry.value.toLocaleString('en-US')
                : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OverviewPage({ summary, mlResults, loading, onNavigate }) {
  if (loading || !summary || !mlResults) {
    return (
      <div className="space-y-6">
        <div className="h-64 rounded-2xl skeleton-shimmer" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart />
          <SkeletonChart />
        </div>
      </div>
    );
  }

  const { datasetInfo, typeCounts, addedYears, primaryGenres, topPrimaryCountries } = summary;
  const { pipeline } = mlResults;

  const kpis = [
    {
      label: 'Total Titles',
      value: datasetInfo.totalTitles,
      sub: '0 duplicate rows',
      icon: Database,
      accent: 'text-[#E50914]',
    },
    {
      label: 'Movies',
      value: datasetInfo.moviesCount,
      sub: `${datasetInfo.moviesSharePct}% of catalogue`,
      icon: Film,
      accent: 'text-[#E50914]',
    },
    {
      label: 'TV Shows',
      value: datasetInfo.tvShowsCount,
      sub: `${datasetInfo.tvSharePct}% of catalogue`,
      icon: Tv,
      accent: 'text-sky-400',
    },
    {
      label: 'Primary Countries',
      value: datasetInfo.uniquePrimaryCountries,
      sub: `${datasetInfo.uniqueAllCountries} total unique (incl. co-productions)`,
      icon: Globe2,
      accent: 'text-amber-400',
    },
    {
      label: 'Primary Genres',
      value: datasetInfo.uniquePrimaryGenres,
      sub: `${datasetInfo.uniqueAllGenres} total unique genre tags`,
      icon: Tags,
      accent: 'text-emerald-400',
    },
    {
      label: 'ML Clusters',
      value: datasetInfo.clustersCount,
      sub: 'K-Means (SVD 50-D)',
      icon: Layers,
      accent: 'text-purple-400',
    },
  ];

  const top10Genres = primaryGenres.slice(0, 10);
  const top10Countries = topPrimaryCountries.slice(0, 10);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Cinematic Hero */}
      <section className="relative rounded-2xl overflow-hidden hero-gradient border border-white/10 p-6 sm:p-8 lg:p-10 shadow-cinematic">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-center">
          <div className="xl:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E50914]/15 border border-[#E50914]/35 text-xs font-medium text-red-200">
              <span className="w-2 h-2 rounded-full bg-[#E50914] animate-pulse" />
              Labmentix Machine Learning Internship • Historical Snapshot ({datasetInfo.releaseYearRange[0]}–{datasetInfo.releaseYearRange[1]})
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.1]">
              Netflix Content{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E50914] to-red-400">
                Intelligence
              </span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
              An unsupervised NLP and exploratory analytics platform analyzing{' '}
              <strong className="text-white">{formatNumber(datasetInfo.totalTitles)}</strong>{' '}
              historical titles across{' '}
              <strong className="text-white">{datasetInfo.uniqueAllCountries}</strong>{' '}
              production countries and{' '}
              <strong className="text-white">{datasetInfo.uniqueAllGenres}</strong>{' '}
              genres, segmented into{' '}
              <strong className="text-white">7 K-Means thematic clusters</strong>{' '}
              using 6,000-feature TF-IDF and 50-component Truncated SVD.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('ml')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-semibold shadow-redGlow transition-all"
              >
                Explore 7 ML Clusters
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('explorer')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] text-zinc-100 text-sm font-medium border border-white/10 transition-colors"
              >
                <Compass className="w-4 h-4 text-zinc-300" />
                Browse Catalogue
              </button>
              <button
                type="button"
                onClick={() => onNavigate('similarity')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-transparent hover:bg-white/[0.06] text-zinc-300 hover:text-white text-sm font-medium border border-white/10 transition-colors"
              >
                Similarity Engine
              </button>
            </div>
          </div>

          {/* Pipeline telemetry summary card */}
          <div className="xl:col-span-4 rounded-2xl bg-black/45 border border-white/10 p-5 space-y-3.5 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Selected Model Summary
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#E50914]/20 text-red-300 border border-[#E50914]/30">
                {pipeline.selectedModel}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-zinc-400">TF-IDF Matrix</div>
                <div className="text-base font-mono font-bold text-white mt-0.5">
                  7,787 × 6,000
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-zinc-400">Truncated SVD</div>
                <div className="text-base font-mono font-bold text-white mt-0.5">
                  50 dims ({(pipeline.svdVarianceNotebook * 100).toFixed(1)}%)
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-zinc-400">Colab Silhouette (k=7)</div>
                <div className="text-base font-mono font-bold text-emerald-400 mt-0.5">
                  0.1830
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-zinc-400">Colab DB Index (k=7)</div>
                <div className="text-base font-mono font-bold text-sky-400 mt-0.5">
                  2.2000
                </div>
              </div>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
              <span>
                Snapshot captures catalogue metadata only — not viewing demand, retention, or current availability.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Animated KPI Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              className="glass-card-hover rounded-2xl p-4 sm:p-5"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-medium text-zinc-400">{kpi.label}</span>
                <div className="p-1.5 rounded-lg bg-white/[0.05] border border-white/[0.07]">
                  <Icon className={`w-4 h-4 ${kpi.accent}`} />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                <AnimatedCounter value={kpi.value} />
              </div>
              <p className="text-[11px] text-zinc-400 mt-1.5">{kpi.sub}</p>
            </motion.div>
          );
        })}
      </section>

      {/* Main Charts Row 1 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <ChartCard
            title="Catalogue Additions Over Time"
            subtitle="Annual titles added to the historical Netflix snapshot by format (2008–2021)"
            badge="Peak: 2,153 in 2019"
            insight="Catalogue additions surged between 2016 and 2019 (peaking at 2,153 titles), while TV Show share climbed from 30.5% in 2019 to 34.7% in 2020. Early 2021 reflects a partial snapshot."
            heightClass="h-[310px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={addedYears} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradMovies" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E50914" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#E50914" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradTv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="year" stroke="#71717a" tick={{ fontSize: 11 }} />
                <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="movies"
                  name="Movies"
                  stackId="1"
                  stroke="#E50914"
                  strokeWidth={2}
                  fill="url(#gradMovies)"
                />
                <Area
                  type="monotone"
                  dataKey="tvShows"
                  name="TV Shows"
                  stackId="1"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  fill="url(#gradTv)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="lg:col-span-4">
          <ChartCard
            title="Content Format Split"
            subtitle="Proportion of Movies vs. TV Shows across all 7,787 records"
            badge="69.1% Movies"
            insight="Movies (5,377) outnumber TV Shows (2,410) more than 2:1 in this snapshot, though serial additions grew proportionally in 2020."
            heightClass="h-[310px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeCounts}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="48%"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={4}
                  stroke="rgba(0,0,0,0.4)"
                >
                  <Cell fill="#E50914" />
                  <Cell fill="#38BDF8" />
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      {/* Main Charts Row 2 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Top 10 Primary Genres"
          subtitle="First-listed genre per title (36 primary genres vs. 42 total unique tags when splitting multi-genre strings)"
          badge="36 Primary / 42 Total"
          insight="Dramas (1,384) and Comedies (1,074) lead first-listed primary genres, followed by Documentaries (751). Across all multi-label tags (42 total), International Movies appears on 2,437 titles."
          heightClass="h-[340px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={top10Genres}
              layout="vertical"
              margin={{ top: 5, right: 18, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="genre"
                width={150}
                stroke="#a1a1aa"
                tick={{ fontSize: 11 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="movies" name="Movies" stackId="a" fill="#E50914" radius={[0, 0, 0, 0]} />
              <Bar dataKey="tvShows" name="TV Shows" stackId="a" fill="#38BDF8" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Top 10 Primary Countries"
          subtitle="First-listed production country per title (81 known primary countries vs. 117 total unique co-production countries; 507 Unknown)"
          badge="81 Primary / 117 Total"
          insight="United States leads (2,883 primary titles), followed by India (956, 92.4% movies) and the United Kingdom (577, 40.9% TV shows). Splitting co-productions reveals 117 distinct countries."
          heightClass="h-[340px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={top10Countries}
              layout="vertical"
              margin={{ top: 5, right: 18, left: 12, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" stroke="#71717a" tick={{ fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="country"
                width={110}
                stroke="#a1a1aa"
                tick={{ fontSize: 11 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="movies" name="Movies" stackId="a" fill="#E50914" />
              <Bar dataKey="tvShows" name="TV Shows" stackId="a" fill="#38BDF8" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      {/* Strategic Analytical Takeaways */}
      <section className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#E50914]" />
            <h2 className="text-lg font-bold text-white">Key Analytical Insights</h2>
          </div>
          <span className="text-xs text-zinc-400">
            Derived from verified notebook EDA &amp; hypothesis tests
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07]">
            <div className="text-xs font-semibold text-[#E50914] uppercase tracking-wider mb-1">
              1. Format &amp; Series Depth
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              While Movies make up 69.1% of the snapshot, TV Show share rose from{' '}
              <strong className="text-white">30.5% in 2019</strong> to{' '}
              <strong className="text-white">34.7% in 2020</strong>. Notably,{' '}
              <strong className="text-white">1,608 of 2,410</strong> TV shows (66.7%) have only 1 season.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07]">
            <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider mb-1">
              2. Regional &amp; Rating Skew
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Chi-square tests confirm statistically significant associations between content type and both rating (p = 6.31e-190) and primary country (p = 2.01e-162).{' '}
              <strong className="text-white">TV-MA (2,863)</strong> and{' '}
              <strong className="text-white">TV-14 (1,931)</strong> dominate maturity ratings.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07]">
            <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
              3. Thematic Clustering Caveat
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Text clustering on genres and synopses identifies 7 interpretable themes, but low silhouette scores (0.1830 Colab / 0.1767 local) indicate substantial thematic overlap across multi-genre titles.
            </p>
          </div>
        </div>
      </section>
    </motion.div>
  );
}

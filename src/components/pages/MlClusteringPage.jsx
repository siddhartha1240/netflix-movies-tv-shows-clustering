import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ReferenceLine,
} from 'recharts';
import {
  Network,
  CheckCircle2,
  Info,
  Search,
  ChevronRight,
  GitBranch,
  Award,
} from 'lucide-react';
import ChartCard from '../ui/ChartCard';
import PlotlyChart from '../ui/PlotlyChart';
import { SkeletonChart } from '../ui/Skeleton';
import { CLUSTER_PALETTE, CLUSTER_BG_TINTS, formatNumber } from '../../utils/formatters';

function MetricTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#18181c]/95 border border-white/15 px-3.5 py-2.5 shadow-cinematic text-xs backdrop-blur-md">
      <p className="font-semibold text-white mb-1">{label}</p>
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
            {typeof entry.value === 'number' ? entry.value.toFixed(4) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function MlClusteringPage({
  mlResults,
  catalog,
  loading,
  onSelectTitle,
}) {
  const [selectedCluster, setSelectedCluster] = useState(null); // null = all, or 0..6
  const [metricSource, setMetricSource] = useState('notebook'); // 'notebook' | 'local'
  const [clusterSearch, setClusterSearch] = useState('');

  const activeClusterId = selectedCluster !== null ? selectedCluster : 0;

  const activeClusterProfile = useMemo(() => {
    if (!mlResults?.clusters) return null;
    return mlResults.clusters.find((c) => c.id === activeClusterId) || mlResults.clusters[0];
  }, [mlResults, activeClusterId]);

  const activeClusterTitles = useMemo(() => {
    if (!catalog) return [];
    const q = clusterSearch.trim().toLowerCase();
    return catalog
      .filter((item) => {
        if (item.cluster !== activeClusterId) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.listed_in.toLowerCase().includes(q) ||
          item.primary_country.toLowerCase().includes(q)
        );
      })
      .slice(0, 60);
  }, [catalog, activeClusterId, clusterSearch]);

  // Combined K-Means vs Hierarchical scores across k=2..8
  const combinedScores = useMemo(() => {
    if (!mlResults) return [];
    const km =
      metricSource === 'notebook'
        ? mlResults.kmeansScoresNotebook
        : mlResults.kmeansScoresLocal;
    const hc =
      metricSource === 'notebook'
        ? mlResults.hierarchicalScoresNotebook
        : mlResults.hierarchicalScoresLocal;
    return km.map((row, idx) => ({
      k: `k=${row.k}`,
      kNum: row.k,
      kmSilhouette: row.silhouette,
      hcSilhouette: hc[idx]?.silhouette,
      kmDb: row.db,
      hcDb: hc[idx]?.db,
      inertia: row.inertia,
    }));
  }, [mlResults, metricSource]);

  // Interactive 7,787-point SVD 2D Scatter Plot
  const scatterPlotData = useMemo(() => {
    if (!catalog || !mlResults) return null;

    const traces = mlResults.clusters.map((cl) => {
      const pts = catalog.filter((r) => r.cluster === cl.id);
      const isDimmed = selectedCluster !== null && selectedCluster !== cl.id;
      return {
        x: pts.map((p) => p.svd_x),
        y: pts.map((p) => p.svd_y),
        customdata: pts.map((p) => p.idx),
        text: pts.map(
          (p) =>
            `<b>${p.title}</b> (${p.show_id})<br>Type: ${p.type} • ${p.release_year}<br>Genre: ${p.genre}<br>Cluster ${cl.id}: ${cl.theme}`
        ),
        hoverinfo: 'text',
        name: `C${cl.id}: ${cl.theme.split(' ')[0]} (${cl.count})`,
        mode: 'markers',
        type: 'scattergl',
        marker: {
          size: isDimmed ? 3.5 : 5.5,
          opacity: isDimmed ? 0.14 : 0.82,
          color: CLUSTER_PALETTE[cl.id % CLUSTER_PALETTE.length],
        },
      };
    });

    return {
      data: traces,
      layout: {
        margin: { t: 24, r: 16, b: 46, l: 50 },
        xaxis: {
          title: 'SVD Component 1 (L2-normalized)',
          gridcolor: 'rgba(255,255,255,0.06)',
          zerolinecolor: 'rgba(255,255,255,0.12)',
        },
        yaxis: {
          title: 'SVD Component 2 (L2-normalized)',
          gridcolor: 'rgba(255,255,255,0.06)',
          zerolinecolor: 'rgba(255,255,255,0.12)',
        },
        legend: {
          orientation: 'h',
          y: -0.2,
          font: { size: 10, color: '#d4d4d8' },
        },
      },
    };
  }, [catalog, mlResults, selectedCluster]);

  // Ward Hierarchical Dendrogram (p=20 truncated)
  const dendrogramPlotData = useMemo(() => {
    if (!mlResults?.dendrogram) return null;
    const { icoord, dcoord, ivl } = mlResults.dendrogram;
    const traces = icoord.map((xs, idx) => ({
      x: xs,
      y: dcoord[idx],
      mode: 'lines',
      type: 'scatter',
      line: { color: dcoord[idx][1] > 18 ? '#E50914' : '#38BDF8', width: 2 },
      hoverinfo: 'y',
      showlegend: false,
    }));

    const tickVals = ivl.map((_, i) => 5 + i * 10);

    return {
      data: traces,
      layout: {
        margin: { t: 20, r: 18, b: 56, l: 54 },
        xaxis: {
          title: 'Merged Cluster Leaves (count in parentheses = leaf size)',
          tickvals: tickVals,
          ticktext: ivl,
          tickangle: -35,
          tickfont: { size: 9, color: '#a1a1aa' },
          gridcolor: 'rgba(255,255,255,0.04)',
        },
        yaxis: {
          title: 'Ward Linkage Distance',
          gridcolor: 'rgba(255,255,255,0.06)',
        },
      },
    };
  }, [mlResults]);

  if (loading || !mlResults) {
    return (
      <div className="space-y-6">
        <div className="h-28 rounded-2xl skeleton-shimmer" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart height="h-96" />
          <SkeletonChart height="h-96" />
        </div>
      </div>
    );
  }

  const { pipeline, clusters, modelComparison, notebookClustersRef } = mlResults;
  const activeComparison =
    metricSource === 'notebook' ? modelComparison.notebook : modelComparison.local;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header + Environment Source Toggle */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Network className="w-6 h-6 text-[#E50914]" />
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Unsupervised ML &amp; Text Clustering
              </h1>
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[#E50914]/20 text-red-300 border border-[#E50914]/35">
                Selected: {pipeline.selectedModel}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1.5 max-w-3xl leading-relaxed">
              Pipeline: <span className="text-zinc-200">{pipeline.textInput}</span> →{' '}
              <span className="text-zinc-200">TF-IDF ({pipeline.tfidfFeatures.toLocaleString()} n-grams, min_df={pipeline.minDf})</span> →{' '}
              <span className="text-zinc-200">L2 Norm</span> →{' '}
              <span className="text-zinc-200">Truncated SVD ({pipeline.svdComponents} dims)</span> →{' '}
              <span className="text-zinc-200">L2 Norm</span> →{' '}
              <span className="text-zinc-200">K-Means (k=7) vs. Ward Hierarchical</span>.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-1.5 shrink-0">
            <span className="text-[11px] text-zinc-400">Evaluation Metrics Source:</span>
            <div className="inline-flex rounded-xl bg-black/50 p-1 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setMetricSource('notebook')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  metricSource === 'notebook'
                    ? 'bg-[#E50914] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Colab Notebook (Saved)
              </button>
              <button
                type="button"
                onClick={() => setMetricSource('local')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  metricSource === 'local'
                    ? 'bg-[#E50914] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Local Export (sklearn 1.7.2)
              </button>
            </div>
          </div>
        </div>

        {/* Transparent Reproducibility Callout */}
        <div className="rounded-xl p-3.5 bg-amber-500/[0.07] border border-amber-500/25 flex items-start gap-2.5 text-xs text-amber-100/90 leading-relaxed">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-300">Reproducibility &amp; Runtime Transparency:</strong>{' '}
            {pipeline.reproducibilityNote}
          </div>
        </div>
      </div>

      {/* Model Selection Comparison Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-[#E50914]" />
              K-Means vs. Hierarchical Comparison
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-zinc-300 border border-white/10">
              {metricSource === 'notebook'
                ? 'Original Colab Results'
                : 'Locally Regenerated (sklearn 1.7.2)'}
            </span>
          </div>

          <div className="space-y-3">
            {activeComparison.map((row) => (
              <div
                key={row.model}
                className={`rounded-xl p-4 border ${
                  row.selected
                    ? 'bg-[#E50914]/10 border-[#E50914]/40'
                    : 'bg-white/[0.03] border-white/10'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-white">{row.model}</span>
                  {row.selected ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E50914] text-white">
                      <CheckCircle2 className="w-3 h-3" />
                      Selected Model
                    </span>
                  ) : (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">
                      Alternative
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg bg-black/35">
                    <div className="text-zinc-400">Silhouette (higher ↑)</div>
                    <div className="text-base font-mono font-bold text-emerald-400">
                      {row.silhouette.toFixed(4)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/35">
                    <div className="text-zinc-400">Davies–Bouldin (lower ↓)</div>
                    <div className="text-base font-mono font-bold text-sky-400">
                      {row.db.toFixed(4)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-xs text-zinc-300 leading-relaxed">
            <strong className="text-white">Why 7 K-Means Clusters?</strong> In the original notebook evaluation, K-Means at <code className="text-red-300">k=7</code> achieved the highest sampled silhouette score (<strong className="text-white">0.1830</strong> vs <strong className="text-white">0.1703</strong> for Ward Hierarchical at <code className="text-zinc-200">k=8</code>). Hierarchical clustering achieved a lower Davies–Bouldin index (2.0217 vs 2.2000), but silhouette was the primary selection criterion.
          </div>
        </div>

        {/* Cluster Distribution (7 Clusters) */}
        <div className="lg:col-span-7">
          <ChartCard
            title="7 K-Means Cluster Size & Format Distribution"
            subtitle="Per-cluster Movie vs. TV Show counts from the locally regenerated sklearn 1.7.2 export (see Cell 308 table below for original Colab counts)"
            badge="Locally Regenerated (sklearn 1.7.2)"
            insight="Cluster sizes range from Stand-Up Comedy specials (391) up to International Movie Dramas (3,096 locally; 2,151 + 879 indie/horror in original Colab output)."
            heightClass="h-[310px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={clusters.map((c) => ({
                  ...c,
                  label: `C${c.id}`,
                }))}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="label" stroke="#a1a1aa" tick={{ fontSize: 12 }} />
                <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
                <Tooltip content={<MetricTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="movieCount" name="Movies" stackId="a" fill="#E50914" />
                <Bar dataKey="tvCount" name="TV Shows" stackId="a" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      {/* Interactive Cluster Scatter Plot + Cluster Selector */}
      <section className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-white">
                Interactive Cluster Filter &amp; 2D SVD Projection (7,787 Titles)
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-zinc-300 border border-white/10">
                Locally Regenerated (sklearn 1.7.2)
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Select a cluster chip to highlight it on the scatter plot and inspect its locally regenerated keyword profile and member titles. Click any scatter dot for title details.
            </p>
          </div>
          {selectedCluster !== null && (
            <button
              type="button"
              onClick={() => setSelectedCluster(null)}
              className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              Show All 7 Clusters
            </button>
          )}
        </div>

        {/* 7 Cluster Selection Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
          {clusters.map((cl) => {
            const isSelected = activeClusterId === cl.id;
            return (
              <button
                key={cl.id}
                type="button"
                onClick={() =>
                  setSelectedCluster((prev) => (prev === cl.id ? null : cl.id))
                }
                className={`text-left p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-white/[0.1] border-[#E50914] shadow-redGlow'
                    : 'bg-white/[0.03] border-white/[0.08] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: CLUSTER_PALETTE[cl.id] }}
                    />
                    Cluster {cl.id}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-300">
                    {formatNumber(cl.count)}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-300 font-medium line-clamp-1">
                  {cl.theme}
                </div>
                <div className="text-[10px] text-zinc-500 mt-1">
                  {cl.share}% of catalogue
                </div>
              </button>
            );
          })}
        </div>

        <ChartCard
          title="SVD Component 1 vs. Component 2 Cluster Projection"
          subtitle="All 7,787 titles rendered via Plotly WebGL in locally regenerated L2-normalized Truncated SVD space"
          badge={
            selectedCluster === null
              ? 'All 7 Clusters • Local sklearn 1.7.2'
              : `Cluster ${selectedCluster} • Local sklearn 1.7.2`
          }
          insight="Stand-up specials and documentaries form denser outer regions, whereas international dramas and general comedies overlap near the center — visually explaining the ~0.18 silhouette score."
          heightClass="h-[430px]"
        >
          {scatterPlotData ? (
            <PlotlyChart
              data={scatterPlotData.data}
              layout={scatterPlotData.layout}
              onClickPoint={(ev) => {
                const pt = ev?.points?.[0];
                if (pt && pt.customdata !== undefined && catalog && onSelectTitle) {
                  const found = catalog[pt.customdata];
                  if (found) onSelectTitle(found);
                }
              }}
            />
          ) : (
            <div className="h-full rounded-xl skeleton-shimmer" />
          )}
        </ChartCard>
      </section>

      {/* Selected Cluster Deep Dive: Keywords + Titles */}
      {activeClusterProfile && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Cluster Profile & Top Keywords */}
          <div className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mb-1.5 ${
                    CLUSTER_BG_TINTS[activeClusterProfile.id % CLUSTER_BG_TINTS.length]
                  }`}
                >
                  Cluster {activeClusterProfile.id} Profile • Local sklearn 1.7.2
                </span>
                <h3 className="text-lg font-bold text-white">
                  {activeClusterProfile.theme}
                </h3>
              </div>
              <div className="text-right">
                <div className="text-xl font-mono font-bold text-white">
                  {formatNumber(activeClusterProfile.count)}
                </div>
                <div className="text-[11px] text-zinc-400">
                  {activeClusterProfile.movieCount}M / {activeClusterProfile.tvCount}TV
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Top Average TF-IDF Terms
              </h4>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activeClusterProfile.topKeywords.slice(0, 10)}
                    layout="vertical"
                    margin={{ top: 2, right: 14, left: 14, bottom: 2 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                    <XAxis type="number" stroke="#71717a" tick={{ fontSize: 10 }} />
                    <YAxis type="category" dataKey="term" width={130} stroke="#d4d4d8" tick={{ fontSize: 11 }} />
                    <Tooltip content={<MetricTooltip />} />
                    <Bar dataKey="score" name="Mean TF-IDF" radius={[0, 4, 4, 0]}>
                      {activeClusterProfile.topKeywords.slice(0, 10).map((k) => (
                        <Cell
                          key={k.term}
                          fill={CLUSTER_PALETTE[activeClusterProfile.id % CLUSTER_PALETTE.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10 text-xs">
              <div>
                <div className="text-zinc-400 font-medium mb-1.5">Top Genres</div>
                <ul className="space-y-1">
                  {activeClusterProfile.topGenres.slice(0, 4).map((g) => (
                    <li key={g.name} className="flex justify-between gap-2 text-zinc-300">
                      <span className="truncate">{g.name}</span>
                      <span className="font-mono text-zinc-400">{g.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-zinc-400 font-medium mb-1.5">Top Countries</div>
                <ul className="space-y-1">
                  {activeClusterProfile.topCountries.slice(0, 4).map((c) => (
                    <li key={c.name} className="flex justify-between gap-2 text-zinc-300">
                      <span className="truncate">{c.name}</span>
                      <span className="font-mono text-zinc-400">{c.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Titles Belonging to Selected Cluster */}
          <div className="lg:col-span-7 glass-card rounded-2xl p-5 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-white">
                    Titles in Cluster {activeClusterProfile.id}
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-zinc-300 border border-white/10">
                    Local sklearn 1.7.2
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Showing up to 60 matching records from the {formatNumber(activeClusterProfile.count)} titles assigned in the local export
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={clusterSearch}
                  onChange={(e) => setClusterSearch(e.target.value)}
                  placeholder="Filter cluster titles..."
                  aria-label="Filter titles in selected cluster"
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-zinc-500 focus:border-[#E50914] outline-none"
                />
              </div>
            </div>

            <div className="flex-1 max-h-[380px] overflow-y-auto space-y-2 pr-1">
              {!catalog ? (
                <div className="h-48 rounded-xl skeleton-shimmer" />
              ) : activeClusterTitles.length === 0 ? (
                <div className="text-center py-12 text-xs text-zinc-400">
                  No titles match &ldquo;{clusterSearch}&rdquo; inside Cluster {activeClusterProfile.id}.
                </div>
              ) : (
                activeClusterTitles.map((item) => (
                  <button
                    key={item.show_id}
                    type="button"
                    onClick={() => onSelectTitle && onSelectTitle(item)}
                    className="w-full text-left p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-[#E50914]/40 transition-all flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.07] text-zinc-400">
                          {item.show_id}
                        </span>
                        <span className="text-sm font-semibold text-white truncate group-hover:text-red-300 transition-colors">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                        {item.type} • {item.release_year} • {item.rating} • {item.listed_in}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {/* Evaluation Charts: Silhouette, Davies-Bouldin, Elbow */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard
          title="Silhouette Score (k=2..8)"
          subtitle="Sampled silhouette (n=1,000, random_state=42) — higher is better"
          badge={
            metricSource === 'notebook'
              ? 'Original Colab • Peak k=7 (0.1830)'
              : 'Local sklearn 1.7.2 • k=7 (0.1767)'
          }
          insight="In the original Colab notebook run, K-Means peaks cleanly at k=7 (0.1830) before dropping at k=8 (0.1668). Hierarchical peaks at k=8 (0.1703)."
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={combinedScores} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="k" stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip content={<MetricTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <ReferenceLine x="k=7" stroke="#E50914" strokeDasharray="4 4" />
              <Line
                type="monotone"
                dataKey="kmSilhouette"
                name="K-Means Silhouette"
                stroke="#E50914"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="hcSilhouette"
                name="Hierarchical Silhouette"
                stroke="#38BDF8"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Davies–Bouldin Index (k=2..8)"
          subtitle="Cluster scatter-to-separation ratio — lower is better"
          badge={
            metricSource === 'notebook'
              ? 'Original Colab • k=7: 2.2000'
              : 'Local sklearn 1.7.2 • k=7: 1.9991'
          }
          insight="Hierarchical k=8 achieves 2.0217 in the original Colab notebook (lowest DB), while K-Means hits 2.2000 at k=7 (1.9991 in local sklearn 1.7.2)."
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={combinedScores} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="k" stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip content={<MetricTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <ReferenceLine x="k=7" stroke="#E50914" strokeDasharray="4 4" />
              <Line
                type="monotone"
                dataKey="kmDb"
                name="K-Means DB"
                stroke="#F59E0B"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="hcDb"
                name="Hierarchical DB"
                stroke="#A855F7"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="K-Means Elbow Curve (Inertia)"
          subtitle="Within-cluster sum of squares across k=2..8"
          badge={
            metricSource === 'notebook'
              ? 'Original Colab • k=7: 4,728.5'
              : 'Local sklearn 1.7.2 • k=7: 4,728.5'
          }
          insight="Inertia decreases smoothly from 6,168.5 (k=2) to 4,728.5 (k=7) and flattens toward k=8 (4,642.3), reinforcing diminishing returns past 7 clusters."
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={combinedScores} margin={{ top: 10, right: 12, left: -4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="k" stroke="#a1a1aa" tick={{ fontSize: 11 }} />
              <YAxis stroke="#71717a" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip content={<MetricTooltip />} />
              <ReferenceLine x="k=7" stroke="#E50914" strokeDasharray="4 4" />
              <Line
                type="monotone"
                dataKey="inertia"
                name="K-Means Inertia"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      {/* Ward Hierarchical Dendrogram (Notebook Cell 272) */}
      <ChartCard
        title="Ward Hierarchical Clustering Dendrogram (Last 20 Merges)"
        subtitle="SciPy linkage(Z, method='ward') truncated to p=20 leaf clusters using locally regenerated 50-D SVD coordinates"
        badge="Locally Regenerated (SciPy / sklearn 1.7.2)"
        insight="Visualizes the top 20 agglomerative merges in 50-D SVD space. Higher vertical merge bars (red) reflect major thematic splits between broad content groups."
        heightClass="h-[360px]"
      >
        {dendrogramPlotData ? (
          <PlotlyChart data={dendrogramPlotData.data} layout={dendrogramPlotData.layout} />
        ) : (
          <div className="h-full rounded-xl skeleton-shimmer" />
        )}
      </ChartCard>

      {/* Notebook Saved 7-Cluster Reference Table */}
      <section className="glass-card rounded-2xl p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#E50914]" />
            <h3 className="text-base font-bold text-white">
              Original Colab Notebook Cluster Output Reference (Cell 308)
            </h3>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-[#E50914]/15 text-red-200 border border-[#E50914]/35">
            Original Colab Results (Saved)
          </span>
        </div>
        <p className="text-xs text-zinc-400">
          Exact cluster counts, top 8 terms, and first 4 example titles printed in the saved <code className="text-zinc-200">Netflix_Clustering_Final_P_Siddhartha.ipynb</code> cell outputs:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-zinc-400">
                <th className="py-2.5 px-3">Cluster</th>
                <th className="py-2.5 px-3">Notebook Count</th>
                <th className="py-2.5 px-3">Approximate Theme</th>
                <th className="py-2.5 px-3">Top 8 TF-IDF Terms</th>
                <th className="py-2.5 px-3">Sample Titles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {notebookClustersRef.map((nc) => (
                <tr key={nc.id} className="hover:bg-white/[0.03]">
                  <td className="py-2.5 px-3 font-mono font-bold text-white">#{nc.id}</td>
                  <td className="py-2.5 px-3 font-mono text-zinc-200">{formatNumber(nc.count)}</td>
                  <td className="py-2.5 px-3 font-medium text-zinc-200">{nc.theme}</td>
                  <td className="py-2.5 px-3 text-zinc-400">{nc.keywords.join(', ')}</td>
                  <td className="py-2.5 px-3 text-zinc-300">{nc.examples.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </motion.div>
  );
}

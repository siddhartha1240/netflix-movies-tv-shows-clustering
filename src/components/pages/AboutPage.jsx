import { motion } from 'framer-motion';
import {
  Github,
  User,
  GraduationCap,
  Cpu,
  Database,
  AlertTriangle,
  Layers,
  Workflow,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';

export default function AboutPage() {
  const stack = [
    { name: 'React 18 + Vite', role: 'Component architecture & fast ESM bundling' },
    { name: 'Tailwind CSS', role: 'Dark Netflix-inspired glassmorphic UI system' },
    { name: 'Framer Motion', role: 'Animated counters, page transitions & modals' },
    { name: 'Plotly.js & Recharts', role: '7,787-pt WebGL scatter, dendrogram & EDA charts' },
    { name: 'Python + scikit-learn', role: 'TF-IDF, Truncated SVD, K-Means & Ward export' },
    { name: 'Vercel Ready', role: 'Zero-backend static bundle with SPA routing' },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Data Auditing & Cleaning',
      desc: 'Verified 7,787 rows & 12 columns with 0 exact duplicates. Imputed missing director, cast, country, and rating as "Unknown"; kept 10 missing addition dates null.',
    },
    {
      step: '02',
      title: 'Feature Engineering & EDA',
      desc: 'Parsed date_added, separated movie minutes from TV seasons, extracted primary country & genre, computed release-to-addition lag, and ran 15 EDA charts + 3 Chi-square tests.',
    },
    {
      step: '03',
      title: 'NLP Preprocessing & Vectorization',
      desc: 'Combined listed_in + description, expanded contractions, lowercased, removed punctuation, digits, and English stop words, then built a 6,000-feature L2-normalized TF-IDF matrix (1–2 n-grams).',
    },
    {
      step: '04',
      title: 'Dimensionality Reduction & Clustering',
      desc: 'Reduced to 50 L2-normalized SVD components (~15.7% variance) and evaluated K-Means and Ward Hierarchical clustering across k=2..8, selecting K-Means (k=7).',
    },
    {
      step: '05',
      title: 'Static Precomputation & Web Dashboard',
      desc: 'Exported verified metrics, cluster assignments, Ward dendrogram geometry, 50-D SVD binary vectors, and TF-IDF cosine neighbors for instant client-side exploration.',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Hero Profile Card */}
      <section className="hero-gradient rounded-2xl p-6 sm:p-8 border border-white/10 shadow-cinematic">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E50914]/15 border border-[#E50914]/35 text-xs font-medium text-red-200">
              <GraduationCap className="w-3.5 h-3.5" />
              Labmentix Machine Learning Internship Capstone
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              About Netflix Content Intelligence
            </h1>
            <p className="text-sm text-zinc-300 leading-relaxed">
              This platform operationalizes the exploratory analytics, hypothesis testing, and unsupervised NLP clustering pipeline developed in{' '}
              <code className="text-zinc-100 bg-white/10 px-1.5 py-0.5 rounded text-xs">
                Netflix_Clustering_Final_P_Siddhartha.ipynb
              </code>{' '}
              into an interactive decision-support and catalogue discovery experience.
            </p>
          </div>

          <div className="rounded-2xl bg-black/50 border border-white/10 p-5 space-y-3 min-w-[260px]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#E50914]/20 border border-[#E50914]/40 flex items-center justify-center text-[#E50914]">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-zinc-400">Developed by</div>
                <div className="text-base font-bold text-white">P Siddhartha</div>
              </div>
            </div>
            <a
              href="https://github.com/siddhartha1240/netflix-movies-tv-shows-clustering"
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-[#E50914] text-white text-xs font-semibold border border-white/10 transition-colors"
            >
              <Github className="w-4 h-4" />
              View GitHub Repository
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Objective, Dataset & Methodology */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#E50914] font-semibold text-sm">
            <Layers className="w-4 h-4" />
            Project Objective
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed">
            Analyze historical Netflix catalogue composition across countries, ratings, genres, durations, and release/addition timelines, and group titles into coherent thematic clusters using text representations of genre labels and plot descriptions.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-sky-400 font-semibold text-sm">
            <Database className="w-4 h-4" />
            Dataset Description
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed">
            <strong className="text-white">7,787 records × 12 attributes</strong> (<code className="text-zinc-200">show_id</code>, <code className="text-zinc-200">type</code>, <code className="text-zinc-200">title</code>, <code className="text-zinc-200">director</code>, <code className="text-zinc-200">cast</code>, <code className="text-zinc-200">country</code>, <code className="text-zinc-200">date_added</code>, <code className="text-zinc-200">release_year</code>, <code className="text-zinc-200">rating</code>, <code className="text-zinc-200">duration</code>, <code className="text-zinc-200">listed_in</code>, <code className="text-zinc-200">description</code>). Covers <strong className="text-white">81 primary countries</strong> (117 total unique incl. co-productions) and <strong className="text-white">36 primary genres</strong> (42 total unique tags). Historical snapshot up to early 2021.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
            <Cpu className="w-4 h-4" />
            ML Methodology
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed">
            TF-IDF (<code className="text-zinc-200">max_features=6000, min_df=2, ngram_range=(1,2)</code>) + L2 normalization → Truncated SVD (<code className="text-zinc-200">50 components</code>) + L2 normalization → K-Means (<code className="text-zinc-200">k=7</code>) vs. Ward Hierarchical (<code className="text-zinc-200">k=8</code>) evaluated via Silhouette and Davies–Bouldin scores.
          </p>
        </div>
      </div>

      {/* Workflow */}
      <section className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Workflow className="w-5 h-5 text-[#E50914]" />
          <h2 className="text-lg font-bold text-white">End-to-End Project Workflow</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {workflowSteps.map((w) => (
            <div
              key={w.step}
              className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] space-y-2"
            >
              <span className="font-mono text-xs font-bold text-[#E50914]">
                STEP {w.step}
              </span>
              <h3 className="text-sm font-bold text-white">{w.title}</h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack + Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Technology Stack</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {stack.map((item) => (
              <div
                key={item.name}
                className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07] flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">{item.name}</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">{item.role}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Model Limitations &amp; Disclaimers</h2>
          </div>
          <ul className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-[#E50914] font-bold">•</span>
              <span>
                <strong className="text-white">Historical Snapshot Only:</strong> Represents a pre-2021 catalogue snapshot, not current Netflix availability, removals, watch hours, or revenue.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#E50914] font-bold">•</span>
              <span>
                <strong className="text-white">Overlapping Clusters:</strong> Low silhouette scores (0.1830 Colab / 0.1767 local) and 15.7% Truncated SVD variance indicate soft boundaries across multi-genre titles.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#E50914] font-bold">•</span>
              <span>
                <strong className="text-white">Non-Personalized Similarity:</strong> Similar Content Discovery relies purely on TF-IDF/SVD text proximity, not user viewing behavior.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#E50914] font-bold">•</span>
              <span>
                <strong className="text-white">Educational Affiliation Notice:</strong> Independent educational capstone project created for the Labmentix Machine Learning Internship. Not affiliated with, endorsed by, or representative of Netflix, Inc.
              </span>
            </li>
          </ul>
        </section>
      </div>
    </motion.div>
  );
}

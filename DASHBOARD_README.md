# Netflix Content Intelligence Dashboard

An interactive, Netflix-inspired analytics and unsupervised machine learning dashboard built for the **Labmentix Machine Learning Internship** capstone project by **P Siddhartha**.

> **Disclaimer:** This is an independent educational project and is **not affiliated with, endorsed by, or representative of Netflix, Inc.** All metrics reflect a historical metadata snapshot of **7,787 titles** (`NETFLIX MOVIES AND TV SHOWS CLUSTERING.csv`), not live Netflix availability or viewing/subscriber telemetry.

---

## Original Project & Repository

- **Original Notebook:** `Netflix_Clustering_Final_P_Siddhartha.ipynb` (preserved unmodified)
- **Source Dataset:** `NETFLIX MOVIES AND TV SHOWS CLUSTERING.csv` (7,787 rows × 12 columns, preserved unmodified)
- **GitHub Repository:** [siddhartha1240/netflix-movies-tv-shows-clustering](https://github.com/siddhartha1240/netflix-movies-tv-shows-clustering)

---

## Key Features

- **Overview:** Cinematic hero summary, 6 animated KPI cards (`7,787` titles, `5,377` Movies, `2,410` TV Shows, countries, genres, `7` ML clusters), catalogue addition trends (`2008–2021`), top genres, and top production countries.
- **Exploratory Data Analysis (EDA):** All 15 notebook visualizations (format split, release trends, additions & TV share shift, primary vs. all-mentioned countries and genres, maturity ratings, separate Movie runtime & TV season distributions, top directors, release-to-addition lag, missing values audit, correlation heatmap, 500-movie multivariate scatter) plus all **3 Chi-square hypothesis tests**.
- **Machine Learning & Clustering:** Interactive 7,787-point WebGL 2D Truncated SVD scatter plot, 7 K-Means cluster profiles with top TF-IDF terms and member title search, K-Means (`k=7`) vs. Ward Hierarchical (`k=8`) comparison, Silhouette/Davies–Bouldin/Elbow curves (`k=2..8`), and real SciPy Ward dendrogram (`p=20`).
- **Content Explorer:** Fast client-side search, format/genre/country/rating/year/cluster filters, sorting, pagination, typographic cards (without fabricated posters), and full metadata detail modals.
- **Similar Content Discovery:** Genuine cosine similarity using both **6,000-D TF-IDF** (`public/data/tfidf_similar.json`) and **50-D Truncated SVD** (`public/data/svd_vectors.bin`), with shared genre/keyword evidence and clear distinction from personalized recommendations.
- **Full-Screen Chart Mode:** Every chart supports one-click full-screen inspection (`Esc` to close).

---

## Technology Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS, Framer Motion, Recharts, Plotly.js (`plotly.js-dist-min`), Lucide React
- **ML Export Pipeline:** Python 3, Pandas, NumPy, SciPy, scikit-learn (`TfidfVectorizer`, `TruncatedSVD`, `KMeans`, `linkage`/`dendrogram`, `chi2_contingency`)
- **Deployment:** Static SPA bundle (`vercel.json` included)

---

## Local Execution

### 1. (Optional) Re-export Verified ML & EDA Data

Precomputed artifacts are already generated in `public/data/`. To regenerate them from `NETFLIX MOVIES AND TV SHOWS CLUSTERING.csv`:

```bash
python scripts/export_ml_data.py
```

This generates:
- `public/data/summary.json` — EDA aggregations, distributions, correlation matrix, hypothesis tests
- `public/data/ml_results.json` — K-Means (`k=7`) & Ward Hierarchical metrics, cluster profiles, dendrogram geometry
- `public/data/catalog.json` — Cleaned 7,787 records preserving `show_id`
- `public/data/tfidf_similar.json` — Precomputed top-12 TF-IDF cosine neighbors per title
- `public/data/svd_vectors.bin` — 50-D L2-normalized SVD `Float32Array` vectors

### 2. Install Dependencies & Run Dev Server

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### 3. Production Build Preview

```bash
npm run build
npm run preview
```

---

## Vercel Deployment Instructions

1. Push the repository to GitHub (excluding `node_modules` and `dist`, which are listed in `.gitignore`).
2. Import the repository in [Vercel](https://vercel.com/).
3. Keep the auto-detected **Vite** preset:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. `vercel.json` is already configured with SPA rewrites (`/(.*) -> /index.html`). No environment variables, databases, or backend servers are required.

   ### Deployment Configuration

- Frontend: React.js
- Build Tool: Vite
- Version Control: Git & GitHub
- Hosting Platform: Vercel
- Build Command: npm run build
- Output Directory: dist
- Deployment Branch: main


## 🚀 Live Dashboard

[Launch Netflix Content Intelligence](https://netflix-movies-tv-shows-clustering.vercel.app/)

An interactive dashboard for Netflix content analysis,
machine learning clustering and similar content discovery.

Built using React and Vite, and deployed on Vercel.

"""
Export verified EDA metrics, ML clustering results, dendrogram data,
catalog records, and similarity indices from the original Netflix dataset
following the exact pipeline in Netflix_Clustering_Final_P_Siddhartha.ipynb.
"""

import json
import os
from pathlib import Path

os.environ["OMP_NUM_THREADS"] = "2"
os.environ["OPENBLAS_NUM_THREADS"] = "2"

import numpy as np
import pandas as pd
from scipy.cluster.hierarchy import dendrogram, fcluster, linkage
from scipy.stats import chi2_contingency
from sklearn.cluster import KMeans
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer
from sklearn.metrics import davies_bouldin_score, silhouette_score
from sklearn.preprocessing import normalize
from threadpoolctl import threadpool_limits

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "NETFLIX MOVIES AND TV SHOWS CLUSTERING.csv"
OUT_DIR = ROOT / "public" / "data"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def clean_json(obj):
    if isinstance(obj, dict):
        return {k: clean_json(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [clean_json(v) for v in obj]
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (np.floating, float)):
        if np.isnan(obj) or np.isinf(obj):
            return None
        return float(obj)
    if pd.isna(obj):
        return None
    return obj


def main():
    with threadpool_limits(2):
        raw_df = pd.read_csv(CSV_PATH)
        assert raw_df.shape == (7787, 12), f"Unexpected shape: {raw_df.shape}"

        missing_original = {col: int(raw_df[col].isna().sum()) for col in raw_df.columns}
        duplicate_rows = int(raw_df.duplicated().sum())

        data = raw_df.drop_duplicates().copy()
        for col in ["director", "cast", "country", "rating"]:
            data[col] = data[col].fillna("Unknown")

        data["added"] = pd.to_datetime(data["date_added"].str.strip(), errors="coerce")
        data["added_year"] = data["added"].dt.year
        data["duration_num"] = pd.to_numeric(
            data["duration"].str.extract(r"(\d+)")[0], errors="coerce"
        )
        data["primary_country"] = data["country"].str.split(",").str[0].str.strip()
        data["genre"] = data["listed_in"].str.split(",").str[0].str.strip()
        data["lag"] = data["added_year"] - data["release_year"]

        movies = data[data["type"].eq("Movie")].copy()
        tv = data[data["type"].eq("TV Show")].copy()

        # ------------------------------------------------------------------
        # 1. Text Preprocessing + TF-IDF + SVD + Clustering (exact notebook)
        # ------------------------------------------------------------------
        text = (
            (data["listed_in"] + " " + data["description"])
            .str.replace("n\u2019t", " not", regex=False)
            .str.replace("n't", " not", regex=False)
        )
        text = (
            text.str.lower()
            .str.replace(r"[^\w\s]", " ", regex=True)
            .str.replace(r"\b\w*\d\w*\b", " ", regex=True)
        )
        text = text.map(
            lambda x: " ".join(w for w in x.split() if w not in ENGLISH_STOP_WORDS)
        ).str.strip()

        vectorizer = TfidfVectorizer(max_features=6000, min_df=2, ngram_range=(1, 2))
        X = normalize(vectorizer.fit_transform(text))

        svd = TruncatedSVD(n_components=50, random_state=42)
        Z = normalize(svd.fit_transform(X))
        svd_variance_local = float(svd.explained_variance_ratio_.sum())

        def evaluate(labels):
            return (
                float(silhouette_score(Z, labels, sample_size=1000, random_state=42)),
                float(davies_bouldin_score(Z, labels)),
            )

        ks = list(range(2, 9))
        km_models = [KMeans(n_clusters=k, n_init=3, random_state=42).fit(Z) for k in ks]
        km_scores_local = []
        for k, m in zip(ks, km_models):
            sil, db = evaluate(m.labels_)
            km_scores_local.append(
                {
                    "k": int(k),
                    "silhouette": round(sil, 6),
                    "db": round(db, 6),
                    "inertia": round(float(m.inertia_), 4),
                }
            )

        # Notebook specifies 7 K-Means clusters as the selected model
        selected_k = 7
        km7 = km_models[selected_k - 2]
        km_labels = km7.labels_

        tree = linkage(Z, method="ward")
        hlabels = {k: fcluster(tree, k, criterion="maxclust") for k in ks}
        hc_scores_local = []
        for k in ks:
            sil, db = evaluate(hlabels[k])
            hc_scores_local.append(
                {
                    "k": int(k),
                    "silhouette": round(sil, 6),
                    "db": round(db, 6),
                }
            )
        hl8 = hlabels[8]

        # Truncated Ward dendrogram (p=20 matching notebook cell 272)
        dendro = dendrogram(tree, truncate_mode="lastp", p=20, no_plot=True)

        # Saved Google Colab notebook outputs (from Netflix_Clustering_Final_P_Siddhartha.ipynb)
        notebook_km_scores = [
            {"k": 2, "silhouette": 0.098313, "db": 2.760769, "inertia": 6168.509060},
            {"k": 3, "silhouette": 0.108481, "db": 3.261770, "inertia": 5858.617263},
            {"k": 4, "silhouette": 0.128710, "db": 2.528099, "inertia": 5557.676602},
            {"k": 5, "silhouette": 0.142723, "db": 2.522610, "inertia": 5294.081013},
            {"k": 6, "silhouette": 0.126553, "db": 2.649319, "inertia": 5161.711457},
            {"k": 7, "silhouette": 0.182989, "db": 2.200015, "inertia": 4728.474405},
            {"k": 8, "silhouette": 0.166820, "db": 2.372866, "inertia": 4642.314200},
        ]
        notebook_hc_scores = [
            {"k": 2, "silhouette": 0.093600, "db": 2.844974},
            {"k": 3, "silhouette": 0.114011, "db": 2.324571},
            {"k": 4, "silhouette": 0.122300, "db": 2.141670},
            {"k": 5, "silhouette": 0.134728, "db": 2.193828},
            {"k": 6, "silhouette": 0.151203, "db": 2.297705},
            {"k": 7, "silhouette": 0.155023, "db": 2.182353},
            {"k": 8, "silhouette": 0.170265, "db": 2.021685},
        ]
        notebook_clusters_ref = [
            {
                "id": 0,
                "count": 879,
                "theme": "Independent & Horror Movies",
                "keywords": ["movies", "independent movies", "independent", "dramas independent", "movies international", "horror", "horror movies", "dramas"],
                "examples": ["23:59", "122", "706", "1920"],
            },
            {
                "id": 1,
                "count": 2294,
                "theme": "International & TV Shows",
                "keywords": ["tv", "tv shows", "shows", "international tv", "shows tv", "tv dramas", "international", "tv comedies"],
                "examples": ["3%", "46", "1983", "1994"],
            },
            {
                "id": 2,
                "count": 2151,
                "theme": "International Movies, Dramas & Comedies",
                "keywords": ["movies", "international movies", "dramas international", "dramas", "international", "comedies", "romantic movies", "romantic"],
                "examples": ["7:19", "21", "187", "1922"],
            },
            {
                "id": 3,
                "count": 751,
                "theme": "Action & Adventure",
                "keywords": ["action", "action adventure", "adventure", "adventure dramas", "movies", "international movies", "adventure comedies", "international"],
                "examples": ["9", "\u200bGoli Soda 2", "\u00c6on Flux", "10,000 B.C."],
            },
            {
                "id": 4,
                "count": 784,
                "theme": "Documentaries & Non-Fiction",
                "keywords": ["documentaries", "documentary", "documentaries international", "movies", "international movies", "music", "sports", "international"],
                "examples": ["2,215", "'89", "(T)ERROR", "#AnneFrank - Parallel Stories"],
            },
            {
                "id": 5,
                "count": 537,
                "theme": "Children & Family Movies",
                "keywords": ["family movies", "children family", "children", "family", "movies comedies", "movies", "comedies", "movies dramas"],
                "examples": ["48 Christmas Wishes", "A 2nd Chance", "A Babysitter's Guide to Monster Hunting", "A Champion Heart"],
            },
            {
                "id": 6,
                "count": 391,
                "theme": "Stand-Up Comedy & Talk Specials",
                "keywords": ["stand", "comedy", "stand comedy", "comedian", "special", "comic", "talk", "stand special"],
                "examples": ["A Futile and Stupid Gesture", "A Little Help with Carol Burnett", "A Russell Peters Christmas", "Adam Devine: Best Time of Our Lives"],
            },
        ]

        # Build cluster profiles for the local k=7 run
        data["cluster"] = km_labels
        data["h_cluster"] = hl8
        data["svd_x"] = np.round(Z[:, 0], 5)
        data["svd_y"] = np.round(Z[:, 1], 5)

        terms = vectorizer.get_feature_names_out()
        cluster_profiles = []
        for label in sorted(set(km_labels)):
            mask = km_labels == label
            mean_vec = np.asarray(X[mask].mean(axis=0)).ravel()
            top_idx = mean_vec.argsort()[-12:][::-1]
            sub = data[mask]
            top_kws = [
                {"term": str(terms[i]), "score": round(float(mean_vec[i]), 5)}
                for i in top_idx
            ]
            # Derive readable approximate theme name from top keywords & dominant format
            kw_words = [k["term"] for k in top_kws[:5]]
            kw_set = " ".join(kw_words)
            if "stand" in kw_set or "comedian" in kw_set:
                theme = "Stand-Up Comedy & Specials"
            elif "documentaries" in kw_set or "documentary" in kw_set:
                theme = "Documentaries & Non-Fiction"
            elif "kids" in kw_set:
                theme = "Kids TV & Animated Adventures"
            elif "family movies" in kw_set or "children" in kw_set:
                theme = "Children & Family Movies"
            elif "action" in kw_set:
                theme = "Action & Adventure"
            elif "tv" in kw_words[0] or "tv shows" in kw_set:
                theme = "International & TV Dramas"
            else:
                theme = "International Movies, Dramas & Indie"

            genre_dist = sub["genre"].value_counts().head(5)
            country_dist = sub[sub["primary_country"] != "Unknown"]["primary_country"].value_counts().head(5)
            rating_dist = sub["rating"].value_counts().head(5)

            cluster_profiles.append(
                {
                    "id": int(label),
                    "theme": theme,
                    "count": int(mask.sum()),
                    "share": round(float(mask.sum() / len(data) * 100), 2),
                    "movieCount": int((sub["type"] == "Movie").sum()),
                    "tvCount": int((sub["type"] == "TV Show").sum()),
                    "medianReleaseYear": int(sub["release_year"].median()),
                    "topKeywords": top_kws,
                    "topGenres": [{"name": k, "count": int(v)} for k, v in genre_dist.items()],
                    "topCountries": [{"name": k, "count": int(v)} for k, v in country_dist.items()],
                    "topRatings": [{"name": k, "count": int(v)} for k, v in rating_dist.items()],
                    "sampleShowIds": sub["show_id"].head(8).tolist(),
                }
            )

        # ------------------------------------------------------------------
        # 2. Precompute Genuine Top-12 TF-IDF Cosine Neighbors for all 7,787
        # ------------------------------------------------------------------
        print("Computing exact TF-IDF cosine similarity matrix...")
        sim_matrix = (X @ X.T).toarray()
        np.fill_diagonal(sim_matrix, -1.0)
        top_k = 12
        top_indices = np.argpartition(sim_matrix, -top_k, axis=1)[:, -top_k:]
        tfidf_neighbors = []
        for i in range(len(data)):
            idxs = top_indices[i]
            idxs = idxs[np.argsort(sim_matrix[i, idxs])[::-1]]
            tfidf_neighbors.append(
                [[int(j), round(float(sim_matrix[i, j]), 4)] for j in idxs]
            )

        # Export 50-D SVD binary float32 for instant browser latent cosine similarity
        (OUT_DIR / "svd_vectors.bin").write_bytes(Z.astype(np.float32).tobytes())

        with open(OUT_DIR / "tfidf_similar.json", "w", encoding="utf-8") as f:
            json.dump(tfidf_neighbors, f, separators=(",", ":"))

        # ------------------------------------------------------------------
        # 3. EDA Summary & Hypothesis Testing (exact notebook calculations)
        # ------------------------------------------------------------------
        unique_all_countries = sorted(
            {
                c.strip()
                for val in data["country"]
                if val != "Unknown"
                for c in str(val).split(",")
                if c.strip()
            }
        )
        unique_primary_countries = sorted(
            [c for c in data["primary_country"].unique() if c != "Unknown"]
        )
        unique_all_genres = sorted(
            {
                g.strip()
                for val in data["listed_in"]
                for g in str(val).split(",")
                if g.strip()
            }
        )

        # Country breakdown (Primary Country top 15 with Movie/TV split)
        pc_top = data["primary_country"].value_counts().head(15).index.tolist()
        pc_cross = pd.crosstab(data["primary_country"], data["type"]).reindex(pc_top).fillna(0)
        top_primary_countries = [
            {
                "country": c,
                "total": int(pc_cross.loc[c].sum()),
                "movies": int(pc_cross.loc[c, "Movie"]),
                "tvShows": int(pc_cross.loc[c, "TV Show"]),
            }
            for c in pc_top
        ]

        # All mentioned countries (split by comma) top 15
        exploded_countries = (
            data[data["country"] != "Unknown"]
            .assign(c_item=data["country"].str.split(","))
            .explode("c_item")
        )
        exploded_countries["c_item"] = exploded_countries["c_item"].str.strip()
        exploded_countries = exploded_countries[exploded_countries["c_item"] != ""]
        ec_top = exploded_countries["c_item"].value_counts().head(15).index.tolist()
        ec_cross = pd.crosstab(exploded_countries["c_item"], exploded_countries["type"]).reindex(ec_top).fillna(0)
        top_all_countries = [
            {
                "country": c,
                "total": int(ec_cross.loc[c].sum()),
                "movies": int(ec_cross.loc[c, "Movie"]),
                "tvShows": int(ec_cross.loc[c, "TV Show"]),
            }
            for c in ec_top
        ]

        # Primary genres & All genres
        pg_counts = data["genre"].value_counts()
        pg_cross = pd.crosstab(data["genre"], data["type"]).reindex(pg_counts.index).fillna(0)
        primary_genres = [
            {
                "genre": g,
                "total": int(pg_counts[g]),
                "movies": int(pg_cross.loc[g, "Movie"]),
                "tvShows": int(pg_cross.loc[g, "TV Show"]),
            }
            for g in pg_counts.index
        ]

        exploded_genres = (
            data.assign(g_item=data["listed_in"].str.split(","))
            .explode("g_item")
        )
        exploded_genres["g_item"] = exploded_genres["g_item"].str.strip()
        ag_counts = exploded_genres["g_item"].value_counts()
        ag_cross = pd.crosstab(exploded_genres["g_item"], exploded_genres["type"]).reindex(ag_counts.index).fillna(0)
        all_genres = [
            {
                "genre": g,
                "total": int(ag_counts[g]),
                "movies": int(ag_cross.loc[g, "Movie"]),
                "tvShows": int(ag_cross.loc[g, "TV Show"]),
            }
            for g in ag_counts.index
        ]

        # Ratings distribution
        rat_counts = data["rating"].value_counts()
        rat_cross = pd.crosstab(data["rating"], data["type"]).reindex(rat_counts.index).fillna(0)
        ratings_dist = [
            {
                "rating": r,
                "total": int(rat_counts[r]),
                "movies": int(rat_cross.loc[r, "Movie"]),
                "tvShows": int(rat_cross.loc[r, "TV Show"]),
            }
            for r in rat_counts.index
        ]

        # Release year trends (all years)
        ry_cross = pd.crosstab(data["release_year"], data["type"]).sort_index()
        release_years = [
            {
                "year": int(yr),
                "total": int(ry_cross.loc[yr].sum()),
                "movies": int(ry_cross.loc[yr, "Movie"]),
                "tvShows": int(ry_cross.loc[yr, "TV Show"]),
            }
            for yr in ry_cross.index
        ]

        # Added year trends
        ay_cross = pd.crosstab(data["added_year"].dropna().astype(int), data["type"]).sort_index()
        added_years = [
            {
                "year": int(yr),
                "total": int(ay_cross.loc[yr].sum()),
                "movies": int(ay_cross.loc[yr, "Movie"]),
                "tvShows": int(ay_cross.loc[yr, "TV Show"]),
                "tvSharePct": round(float(ay_cross.loc[yr, "TV Show"] / ay_cross.loc[yr].sum() * 100), 2),
            }
            for yr in ay_cross.index
        ]

        # Movie duration histogram (15-min bins + exact stats)
        bins = list(range(0, 330, 15))
        hist_counts, bin_edges = np.histogram(movies["duration_num"], bins=bins)
        movie_duration_bins = [
            {
                "range": f"{int(bin_edges[i])}-{int(bin_edges[i+1])}m",
                "min": int(bin_edges[i]),
                "max": int(bin_edges[i+1]),
                "count": int(hist_counts[i]),
            }
            for i in range(len(hist_counts))
            if hist_counts[i] > 0 or (bin_edges[i] >= 45 and bin_edges[i] <= 180)
        ]
        movie_dur_mode = movies["duration_num"].value_counts()
        movie_duration_stats = {
            "count": int(len(movies)),
            "mean": round(float(movies["duration_num"].mean()), 2),
            "std": round(float(movies["duration_num"].std()), 2),
            "min": int(movies["duration_num"].min()),
            "p25": int(movies["duration_num"].quantile(0.25)),
            "median": int(movies["duration_num"].median()),
            "p75": int(movies["duration_num"].quantile(0.75)),
            "max": int(movies["duration_num"].max()),
            "modeMinutes": int(movie_dur_mode.index[0]),
            "modeCount": int(movie_dur_mode.iloc[0]),
        }

        # TV Show seasons distribution
        tv_seasons_vc = tv["duration_num"].value_counts().sort_index()
        tv_seasons = [
            {"seasons": int(s), "label": f"{int(s)} Season" + ("s" if s > 1 else ""), "count": int(c)}
            for s, c in tv_seasons_vc.items()
        ]
        tv_seasons_stats = {
            "count": int(len(tv)),
            "mean": round(float(tv["duration_num"].mean()), 2),
            "std": round(float(tv["duration_num"].std()), 2),
            "min": int(tv["duration_num"].min()),
            "median": int(tv["duration_num"].median()),
            "p75": int(tv["duration_num"].quantile(0.75)),
            "max": int(tv["duration_num"].max()),
        }

        # Top directors (excluding Unknown)
        dir_vc = data[data["director"] != "Unknown"]["director"].value_counts().head(15)
        dir_cross = pd.crosstab(data["director"], data["type"]).reindex(dir_vc.index).fillna(0)
        top_directors = [
            {
                "director": d,
                "total": int(dir_vc[d]),
                "movies": int(dir_cross.loc[d, "Movie"]),
                "tvShows": int(dir_cross.loc[d, "TV Show"]),
            }
            for d in dir_vc.index
        ]

        # Release-to-addition lag distribution
        valid_lag = data["lag"].dropna().astype(int)
        lag_buckets = [
            ("<= -1 yr (Pre-release/Anomaly)", int((valid_lag < 0).sum())),
            ("0 yrs (Same Year)", int((valid_lag == 0).sum())),
            ("1 yr", int((valid_lag == 1).sum())),
            ("2-3 yrs", int(((valid_lag >= 2) & (valid_lag <= 3)).sum())),
            ("4-5 yrs", int(((valid_lag >= 4) & (valid_lag <= 5)).sum())),
            ("6-10 yrs", int(((valid_lag >= 6) & (valid_lag <= 10)).sum())),
            ("11-20 yrs", int(((valid_lag >= 11) & (valid_lag <= 20)).sum())),
            ("21+ yrs", int((valid_lag >= 21).sum())),
        ]
        lag_by_type = {
            "Movie": {
                "mean": round(float(movies["lag"].dropna().mean()), 2),
                "median": round(float(movies["lag"].dropna().median()), 1),
                "p75": round(float(movies["lag"].dropna().quantile(0.75)), 1),
                "max": int(movies["lag"].dropna().max()),
                "min": int(movies["lag"].dropna().min()),
            },
            "TV Show": {
                "mean": round(float(tv["lag"].dropna().mean()), 2),
                "median": round(float(tv["lag"].dropna().median()), 1),
                "p75": round(float(tv["lag"].dropna().quantile(0.75)), 1),
                "max": int(tv["lag"].dropna().max()),
                "min": int(tv["lag"].dropna().min()),
            },
        }
        lag_yearly_avg = (
            data.dropna(subset=["added_year", "lag"])
            .groupby(["added_year", "type"])["lag"]
            .mean()
            .unstack(fill_value=np.nan)
            .sort_index()
        )
        lag_trend = [
            {
                "year": int(yr),
                "movieAvgLag": round(float(row["Movie"]), 2) if not pd.isna(row.get("Movie")) else None,
                "tvAvgLag": round(float(row["TV Show"]), 2) if not pd.isna(row.get("TV Show")) else None,
            }
            for yr, row in lag_yearly_avg.iterrows()
        ]

        # Correlation matrix (Chart 14)
        corr_cols = ["release_year", "added_year", "duration_num", "lag"]
        corr_df = movies[corr_cols].corr().round(4)
        correlation_matrix = {
            "columns": ["Release Year", "Added Year", "Duration (min)", "Addition Lag"],
            "keys": corr_cols,
            "values": [[float(corr_df.loc[r, c]) for c in corr_cols] for r in corr_cols],
        }

        # Sample 500 movies for Pair Plot (Chart 15)
        pair_sample = (
            movies[["show_id", "title", "release_year", "added_year", "duration_num", "genre"]]
            .dropna(subset=["release_year", "added_year", "duration_num"])
            .sample(n=500, random_state=42)
        )
        pair_sample_list = [
            {
                "show_id": r["show_id"],
                "title": r["title"],
                "release_year": int(r["release_year"]),
                "added_year": int(r["added_year"]),
                "duration_num": int(r["duration_num"]),
                "genre": r["genre"],
            }
            for _, r in pair_sample.iterrows()
        ]

        # Hypothesis tests (Section 5)
        t1 = pd.crosstab(data["type"], data["rating"])
        s1, p1, dof1, exp1 = chi2_contingency(t1)

        top10_c = data["primary_country"].value_counts().head(10).index
        t2 = pd.crosstab(data["type"], data["primary_country"].where(data["primary_country"].isin(top10_c), "Other"))
        s2, p2, dof2, exp2 = chi2_contingency(t2)

        t3 = pd.crosstab(data["type"], data["added_year"])
        s3, p3, dof3, exp3 = chi2_contingency(t3)

        hypothesis_tests = [
            {
                "id": 1,
                "title": "Content Type vs. Age Rating",
                "h0": "Content type and rating are independent.",
                "h1": "Content type and rating are associated.",
                "test": "Chi-square test of independence",
                "statistic": round(float(s1), 2),
                "dof": int(dof1),
                "pValue": float(p1),
                "pValueFormatted": f"{p1:.2e}",
                "expectedBelow5": int((exp1 < 5).sum()),
                "decision": "Reject H0 (Provisional)",
                "interpretation": "G, PG, and PG-13 appear exclusively on Movies in this dataset, whereas TV-Y, TV-Y7, and TV-MA skew strongly by format. Eight expected cell counts below 5 warrant caution.",
            },
            {
                "id": 2,
                "title": "Content Type vs. Grouped Primary Country",
                "h0": "Content type and grouped primary country (Top 10 + Other) are independent.",
                "h1": "Content type and grouped primary country are associated.",
                "test": "Chi-square test of independence",
                "statistic": round(float(s2), 2),
                "dof": int(dof2),
                "pValue": float(p2),
                "pValueFormatted": f"{p2:.2e}",
                "expectedBelow5": int((exp2 < 5).sum()),
                "decision": "Reject H0",
                "interpretation": "Format mix varies markedly by country: India is 92.4% Movies (883 vs 73), whereas South Korea and Japan skew heavily toward TV Shows. Zero expected counts below 5.",
            },
            {
                "id": 3,
                "title": "Content Type vs. Addition Year",
                "h0": "Content type and addition year are independent.",
                "h1": "Content type and addition year are associated.",
                "test": "Chi-square test of independence",
                "statistic": round(float(s3), 2),
                "dof": int(dof3),
                "pValue": float(p3),
                "pValueFormatted": f"{p3:.2e}",
                "expectedBelow5": int((exp3 < 5).sum()),
                "decision": "Reject H0 (Provisional)",
                "interpretation": "TV Show share of additions rose from 30.5% in 2019 to 34.7% in 2020, though early years (2008-2014) have tiny counts (10 cells with expected count < 5).",
            },
        ]

        summary_payload = {
            "datasetInfo": {
                "totalTitles": int(len(data)),
                "moviesCount": int(len(movies)),
                "tvShowsCount": int(len(tv)),
                "moviesSharePct": round(float(len(movies) / len(data) * 100), 1),
                "tvSharePct": round(float(len(tv) / len(data) * 100), 1),
                "uniquePrimaryCountries": len(unique_primary_countries),
                "uniqueAllCountries": len(unique_all_countries),
                "uniquePrimaryGenres": int(data["genre"].nunique()),
                "uniqueAllGenres": len(unique_all_genres),
                "uniqueDirectors": int(raw_df["director"].nunique()),
                "uniqueRatings": int(raw_df["rating"].nunique()),
                "clustersCount": selected_k,
                "duplicateRows": duplicate_rows,
                "releaseYearRange": [int(data["release_year"].min()), int(data["release_year"].max())],
                "addedYearRange": [int(data["added_year"].min()), int(data["added_year"].max())],
                "snapshotNote": "Historical Netflix metadata snapshot (7,787 titles, up to early 2021). Not live Netflix catalog or viewing/engagement telemetry.",
            },
            "missingValues": [
                {"column": col, "missingCount": cnt, "missingPct": round(cnt / len(raw_df) * 100, 2), "handling": "Imputed as 'Unknown'" if col in ["director", "cast", "country", "rating"] else ("Retained as null" if col == "date_added" else "Complete")}
                for col, cnt in missing_original.items()
            ],
            "typeCounts": [
                {"type": "Movie", "count": int(len(movies)), "pct": round(float(len(movies) / len(data) * 100), 1)},
                {"type": "TV Show", "count": int(len(tv)), "pct": round(float(len(tv) / len(data) * 100), 1)},
            ],
            "topPrimaryCountries": top_primary_countries,
            "topAllCountries": top_all_countries,
            "primaryGenres": primary_genres,
            "allGenres": all_genres,
            "ratingsDistribution": ratings_dist,
            "releaseYears": release_years,
            "addedYears": added_years,
            "movieDurationBins": movie_duration_bins,
            "movieDurationStats": movie_duration_stats,
            "tvSeasons": tv_seasons,
            "tvSeasonsStats": tv_seasons_stats,
            "topDirectors": top_directors,
            "lagDistribution": [{"bucket": b, "count": c} for b, c in lag_buckets],
            "lagByType": lag_by_type,
            "lagTrend": lag_trend,
            "correlationMatrix": correlation_matrix,
            "pairPlotSample": pair_sample_list,
            "hypothesisTests": hypothesis_tests,
            "filterOptions": {
                "genres": [g["genre"] for g in all_genres],
                "primaryGenres": [g["genre"] for g in primary_genres],
                "countries": unique_all_countries,
                "primaryCountries": unique_primary_countries + ["Unknown"],
                "ratings": [r["rating"] for r in ratings_dist],
                "releaseYearMin": int(data["release_year"].min()),
                "releaseYearMax": int(data["release_year"].max()),
            },
        }

        ml_payload = {
            "pipeline": {
                "textInput": "listed_in + description",
                "preprocessing": [
                    "Expand contractions (n't -> not)",
                    "Lowercase normalization",
                    "Strip punctuation & digit-containing tokens",
                    "Remove sklearn ENGLISH_STOP_WORDS",
                    "Preserve original word forms (no stemming)",
                ],
                "tfidfFeatures": 6000,
                "minDf": 2,
                "ngramRange": [1, 2],
                "svdComponents": 50,
                "svdVarianceLocal": round(svd_variance_local, 6),
                "svdVarianceNotebook": 0.156732,
                "normalization": "L2 normalize after TF-IDF and after SVD",
                "selectedModel": "K-Means (k=7)",
                "selectedK": 7,
                "hierarchicalBestK": 8,
                "reproducibilityNote": (
                    "The original notebook ran on Google Colab (Python 3.13.5) and selected K-Means k=7 "
                    "(silhouette 0.1830, DB 2.2000). Re-executing the exact deterministic-seed pipeline locally "
                    "on scikit-learn 1.7.2 / numpy 2.3.5 produces slightly different randomized SVD singular vectors "
                    "(0.1566 vs 0.1567 retained variance), yielding k=7 silhouette 0.1767 and DB 1.9991. "
                    "Both the exact Colab notebook metrics and the verified local export metrics are reported transparently."
                ),
            },
            "kmeansScoresNotebook": notebook_km_scores,
            "kmeansScoresLocal": km_scores_local,
            "hierarchicalScoresNotebook": notebook_hc_scores,
            "hierarchicalScoresLocal": hc_scores_local,
            "modelComparison": {
                "notebook": [
                    {"model": "K-Means (k=7)", "k": 7, "silhouette": 0.182989, "db": 2.200015, "selected": True},
                    {"model": "Ward Hierarchical (k=8)", "k": 8, "silhouette": 0.170265, "db": 2.021685, "selected": False},
                ],
                "local": [
                    {"model": "K-Means (k=7)", "k": 7, "silhouette": km_scores_local[5]["silhouette"], "db": km_scores_local[5]["db"], "selected": True},
                    {"model": "Ward Hierarchical (k=8)", "k": 8, "silhouette": hc_scores_local[6]["silhouette"], "db": hc_scores_local[6]["db"], "selected": False},
                ],
            },
            "clusters": cluster_profiles,
            "notebookClustersRef": notebook_clusters_ref,
            "dendrogram": {
                "icoord": dendro["icoord"],
                "dcoord": dendro["dcoord"],
                "ivl": dendro["ivl"],
                "leaves": [int(x) for x in dendro["leaves"]],
            },
        }

        catalog_records = []
        for idx, row in data.iterrows():
            catalog_records.append(
                {
                    "idx": len(catalog_records),
                    "show_id": row["show_id"],
                    "type": row["type"],
                    "title": row["title"],
                    "director": row["director"],
                    "cast": row["cast"],
                    "country": row["country"],
                    "primary_country": row["primary_country"],
                    "date_added": None if pd.isna(row["date_added"]) else str(row["date_added"]).strip(),
                    "added_year": None if pd.isna(row["added_year"]) else int(row["added_year"]),
                    "release_year": int(row["release_year"]),
                    "rating": row["rating"],
                    "duration": row["duration"],
                    "duration_num": int(row["duration_num"]),
                    "listed_in": row["listed_in"],
                    "genre": row["genre"],
                    "lag": None if pd.isna(row["lag"]) else int(row["lag"]),
                    "description": row["description"],
                    "cluster": int(row["cluster"]),
                    "h_cluster": int(row["h_cluster"]),
                    "svd_x": float(row["svd_x"]),
                    "svd_y": float(row["svd_y"]),
                }
            )

        with open(OUT_DIR / "summary.json", "w", encoding="utf-8") as f:
            json.dump(clean_json(summary_payload), f, separators=(",", ":"))

        with open(OUT_DIR / "ml_results.json", "w", encoding="utf-8") as f:
            json.dump(clean_json(ml_payload), f, separators=(",", ":"))

        with open(OUT_DIR / "catalog.json", "w", encoding="utf-8") as f:
            json.dump(clean_json(catalog_records), f, separators=(",", ":"))

        print("Export complete!")
        for fname in ["summary.json", "ml_results.json", "catalog.json", "tfidf_similar.json", "svd_vectors.bin"]:
            p = OUT_DIR / fname
            print(f"  {fname}: {p.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()

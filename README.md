# 🎬 Netflix Movies and TV Shows Clustering

An end-to-end Machine Learning project developed as part of the Labmentix internship, using Exploratory Data Analysis (EDA), Natural Language Processing (NLP), and Unsupervised Machine Learning to analyze and cluster similar Netflix content.

## 📌 Project Overview

The objective of this project is to analyze Netflix movies and television shows, discover meaningful content patterns, and group similar titles using machine learning clustering techniques.

## 📊 Dataset

- Total records: 7,787
- Total original features: 12
- Dataset format: CSV
- Content types: Movies and TV Shows

[Download the Netflix Dataset](https://raw.githubusercontent.com/siddhartha1240/netflix-movies-tv-shows-clustering/refs/heads/main/NETFLIX%20MOVIES%20AND%20TV%20SHOWS%20CLUSTERING.csv)

## 🛠️ Technologies and Libraries Used

- Python
- Pandas
- NumPy
- Matplotlib
- Seaborn
- SciPy
- Scikit-learn
- Google Colab
- Jupyter Notebook
- GitHub

## ⚙️ Project Workflow

1. Dataset loading
2. Dataset understanding
3. Data cleaning and preprocessing
4. Missing value treatment
5. Exploratory Data Analysis
6. Data visualization
7. Hypothesis testing
8. Feature engineering
9. Natural Language Processing
10. TF-IDF vectorization
11. Dimensionality reduction using Truncated SVD
12. K-Means clustering
13. Hierarchical clustering
14. Model evaluation and comparison
15. Business insights and conclusion

## 📈 Exploratory Data Analysis

The project explores multiple aspects of the Netflix catalogue through visualizations, including:

- Movies vs. TV Shows distribution
- Country-wise content distribution
- Content ratings
- Popular genres
- Release year trends
- Content addition trends
- Movie duration analysis
- TV show seasons
- Correlation analysis
- Cluster visualization

## 🤖 Machine Learning Algorithms

### K-Means Clustering

Groups Netflix titles based on similarities in their genres and descriptions.

### Hierarchical Clustering

Uses Ward linkage to identify hierarchical relationships between similar content groups.

## 📋 Model Evaluation

| Model | Silhouette Score | Davies-Bouldin Index |
|---|---:|---:|
| K-Means | 0.1830 | 2.2000 |
| Hierarchical Clustering | 0.1703 | 2.0217 |

K-Means was selected based on its higher silhouette score, while hierarchical clustering achieved a better Davies-Bouldin index.

The relatively low silhouette scores indicate overlapping content groups and opportunities for further optimization.

## 🔍 Key Findings

- Movies represent approximately 69% of the supplied catalogue.
- Seven content clusters were identified using K-Means.
- The clusters represent different content themes, including drama, international television, action, documentaries, family entertainment, and comedy.
- Content metadata can be used to discover similarities between movies and television shows.

## 🚀 How to Run the Project

### Step 1: Download the dataset

[Click here to download the Netflix CSV dataset](https://raw.githubusercontent.com/siddhartha1240/netflix-movies-tv-shows-clustering/refs/heads/main/NETFLIX%20MOVIES%20AND%20TV%20SHOWS%20CLUSTERING.csv)

If the dataset opens as text in your browser, press Ctrl + S and save it as:

NETFLIX MOVIES AND TV SHOWS CLUSTERING.csv

### Step 2: Open the notebook

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/siddhartha1240/netflix-movies-tv-shows-clustering/blob/main/Netflix_Clustering_Final_P_Siddhartha.ipynb)

### Step 3: Upload the dataset

- Open the Files panel in Google Colab.
- Upload the downloaded CSV file.
- Select Runtime → Run all.
- Explore the charts, model performance, and clustering results.

## 📁 Repository Structure

- **Netflix_Clustering_Final_P_Siddhartha.ipynb** — Complete machine learning notebook.
- **NETFLIX MOVIES AND TV SHOWS CLUSTERING.csv** — Original dataset.
- **README.md** — Project documentation.

## 💡 Potential Business Applications

- Content catalogue organization
- Genre-based content discovery
- Similar content identification
- Content strategy analysis
- Foundation for future recommendation systems

## ⚠️ Project Limitations

- The dataset represents a historical Netflix catalogue.
- Subscriber viewing history and audience engagement data are unavailable.
- Some content metadata contains missing values.
- Clustering performance can be improved through further feature engineering and parameter optimization.
- This project is an exploratory clustering system, not a personalized recommendation engine.

## 👨‍💻 Author

**P. Siddhartha**

- Project Type: Individual
- Domain: Data Science and Machine Learning
- Internship: Labmentix
- Project Category: Unsupervised Machine Learning

**GitHub:** [siddhartha1240](https://github.com/siddhartha1240)

---

## 🚀 Live Dashboard

[Launch Netflix Content Intelligence](https://netflix-movies-tv-shows-clustering.vercel.app/)

An interactive dashboard for Netflix content analysis,
machine learning clustering and similar content discovery.

Built using React and Vite, and deployed on Vercel.

⭐ If you find this project useful, consider starring the repository.

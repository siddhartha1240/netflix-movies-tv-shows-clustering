import { useState, useEffect, useCallback, useRef } from 'react';

export function useDashboardData() {
  const [summary, setSummary] = useState(null);
  const [mlResults, setMlResults] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [tfidfSimilar, setTfidfSimilar] = useState(null);
  const [svdBuffer, setSvdBuffer] = useState(null);

  const [coreLoading, setCoreLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [similarityLoading, setSimilarityLoading] = useState(false);
  const [error, setError] = useState(null);

  const similarityFetchedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCore() {
      try {
        setCoreLoading(true);
        const [sumRes, mlRes] = await Promise.all([
          fetch('/data/summary.json'),
          fetch('/data/ml_results.json'),
        ]);
        if (!sumRes.ok || !mlRes.ok) {
          throw new Error('Failed to load precomputed analytics data.');
        }
        const [sumJson, mlJson] = await Promise.all([sumRes.json(), mlRes.json()]);
        if (!cancelled) {
          setSummary(sumJson);
          setMlResults(mlJson);
          setCoreLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load dashboard datasets.');
          setCoreLoading(false);
        }
      }
    }

    async function loadCatalog() {
      try {
        setCatalogLoading(true);
        const res = await fetch('/data/catalog.json');
        if (!res.ok) throw new Error('Failed to load catalog records.');
        const json = await res.json();
        if (!cancelled) {
          setCatalog(json);
          setCatalogLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError((prev) => prev || err.message || 'Unable to load catalog.');
          setCatalogLoading(false);
        }
      }
    }

    loadCore();
    loadCatalog();

    return () => {
      cancelled = true;
    };
  }, []);

  const ensureSimilarityData = useCallback(async () => {
    if (similarityFetchedRef.current) return;
    similarityFetchedRef.current = true;
    try {
      setSimilarityLoading(true);
      const [tfidfRes, svdRes] = await Promise.all([
        fetch('/data/tfidf_similar.json'),
        fetch('/data/svd_vectors.bin'),
      ]);
      if (!tfidfRes.ok || !svdRes.ok) {
        throw new Error('Failed to load similarity vectors.');
      }
      const [tfidfJson, svdArrayBuf] = await Promise.all([
        tfidfRes.json(),
        svdRes.arrayBuffer(),
      ]);
      setTfidfSimilar(tfidfJson);
      setSvdBuffer(svdArrayBuf);
    } catch (err) {
      similarityFetchedRef.current = false;
      setError((prev) => prev || err.message);
    } finally {
      setSimilarityLoading(false);
    }
  }, []);

  return {
    summary,
    mlResults,
    catalog,
    tfidfSimilar,
    svdBuffer,
    coreLoading,
    catalogLoading,
    similarityLoading,
    error,
    ensureSimilarityData,
  };
}

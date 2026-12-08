export const CLUSTER_PALETTE = [
  '#E50914', // Cluster 0 - Netflix Red
  '#38BDF8', // Cluster 1 - Sky Blue
  '#F59E0B', // Cluster 2 - Amber Gold
  '#10B981', // Cluster 3 - Emerald
  '#A855F7', // Cluster 4 - Violet
  '#F43F5E', // Cluster 5 - Rose
  '#22D3EE', // Cluster 6 - Cyan
];

export const CLUSTER_BG_TINTS = [
  'bg-red-500/15 text-red-300 border-red-500/30',
  'bg-sky-500/15 text-sky-300 border-sky-500/30',
  'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'bg-purple-500/15 text-purple-300 border-purple-500/30',
  'bg-rose-500/15 text-rose-300 border-rose-500/30',
  'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
];

export function formatNumber(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return new Intl.NumberFormat('en-US').format(n);
}

export function formatPct(n, digits = 1) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return `${Number(n).toFixed(digits)}%`;
}

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were',
  'will', 'with', 'his', 'her', 'their', 'this', 'they', 'them', 'who', 'when',
  'where', 'while', 'after', 'into', 'over', 'about', 'after', 'out', 'up', 'but',
  'not', 'one', 'two', 'new', 'life', 'world', 'young', 'series', 'shows', 'movies',
]);

export function extractTokens(text = '') {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !/\d/.test(w));
}

export function getSharedKeywords(itemA, itemB, maxTerms = 6) {
  if (!itemA || !itemB) return [];
  const textA = `${itemA.listed_in || ''} ${itemA.description || ''}`;
  const textB = `${itemB.listed_in || ''} ${itemB.description || ''}`;
  const setA = new Set(extractTokens(textA));
  const tokensB = extractTokens(textB);
  const shared = [];
  const seen = new Set();
  for (const t of tokensB) {
    if (setA.has(t) && !seen.has(t)) {
      seen.add(t);
      shared.push(t);
      if (shared.length >= maxTerms) break;
    }
  }
  return shared;
}

export function getSharedGenres(itemA, itemB) {
  if (!itemA || !itemB) return [];
  const gA = new Set((itemA.listed_in || '').split(',').map((s) => s.trim()));
  return (itemB.listed_in || '')
    .split(',')
    .map((s) => s.trim())
    .filter((g) => g && gA.has(g));
}

/**
 * Compute cosine similarity on the 50-D normalized SVD Float32Array.
 * Returns top-K indices & scores excluding targetIdx.
 */
export function computeSvdTopSimilar(svdBuffer, totalRows, targetIdx, topK = 12, filterType = 'ALL') {
  if (!svdBuffer || targetIdx < 0 || targetIdx >= totalRows) return [];
  const dims = 50;
  const vecs = new Float32Array(svdBuffer);
  const baseOffset = targetIdx * dims;

  const scores = [];
  for (let i = 0; i < totalRows; i++) {
    if (i === targetIdx) continue;
    const offset = i * dims;
    let dot = 0;
    for (let d = 0; d < dims; d++) {
      dot += vecs[baseOffset + d] * vecs[offset + d];
    }
    scores.push([i, dot]);
  }
  scores.sort((a, b) => b[1] - a[1]);
  if (filterType === 'ALL') {
    return scores.slice(0, topK);
  }
  return scores;
}

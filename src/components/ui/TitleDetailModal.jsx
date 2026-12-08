import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Film,
  Tv,
  Calendar,
  Clock,
  Globe2,
  UserCheck,
  Users,
  Sparkles,
  Layers,
  Tag,
} from 'lucide-react';
import { CLUSTER_BG_TINTS } from '../../utils/formatters';

export default function TitleDetailModal({
  item,
  clusters,
  onClose,
  onExploreSimilar,
}) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  const clusterInfo = item && clusters ? clusters[item.cluster] : null;
  const genres = item ? item.listed_in.split(',').map((g) => g.trim()) : [];

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title-heading"
            className="w-full max-w-2xl rounded-2xl overflow-hidden bg-[#16161b] border border-white/12 shadow-cinematic my-auto"
          >
            {/* Cinematic typographic banner */}
            <div className="relative p-6 sm:p-8 hero-gradient border-b border-white/10">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close title details"
                className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-[#E50914] text-zinc-200 hover:text-white border border-white/15 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                    item.type === 'Movie'
                      ? 'bg-[#E50914]/20 text-red-300 border border-[#E50914]/40'
                      : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  }`}
                >
                  {item.type === 'Movie' ? (
                    <Film className="w-3.5 h-3.5" />
                  ) : (
                    <Tv className="w-3.5 h-3.5" />
                  )}
                  {item.type}
                </span>

                <span className="px-2.5 py-1 rounded-md text-xs font-mono bg-white/[0.07] text-zinc-200 border border-white/10">
                  {item.show_id}
                </span>

                <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-white/[0.07] text-zinc-200 border border-white/10">
                  {item.rating}
                </span>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
                    CLUSTER_BG_TINTS[item.cluster % CLUSTER_BG_TINTS.length]
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  Cluster {item.cluster}
                </span>
              </div>

              <h2
                id="modal-title-heading"
                className="text-2xl sm:text-3xl font-bold text-white tracking-tight pr-8"
              >
                {item.title}
              </h2>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  Released {item.release_year}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  {item.duration}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5 text-zinc-400" />
                  {item.country}
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Synopsis
                </h4>
                <p className="text-sm text-zinc-200 leading-relaxed">{item.description}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <span
                    key={g}
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-white/[0.05] text-zinc-300 border border-white/10"
                  >
                    <Tag className="w-3 h-3 text-[#E50914]" />
                    {g}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10 text-xs">
                <div>
                  <span className="flex items-center gap-1.5 text-zinc-400 font-medium mb-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    Director
                  </span>
                  <p className="text-zinc-200 leading-relaxed">{item.director}</p>
                </div>

                <div>
                  <span className="flex items-center gap-1.5 text-zinc-400 font-medium mb-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Catalogue Addition
                  </span>
                  <p className="text-zinc-200">
                    {item.date_added ? `${item.date_added}` : 'Not recorded'}
                    {item.lag !== null && item.lag !== undefined && (
                      <span className="text-zinc-400 ml-1.5">
                        ({item.lag >= 0 ? `+${item.lag} yr lag` : `${item.lag} yr lag`})
                      </span>
                    )}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <span className="flex items-center gap-1.5 text-zinc-400 font-medium mb-1">
                    <Users className="w-3.5 h-3.5" />
                    Cast
                  </span>
                  <p className="text-zinc-200 leading-relaxed">{item.cast}</p>
                </div>

                {clusterInfo && (
                  <div className="sm:col-span-2 rounded-xl p-3.5 bg-white/[0.03] border border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="text-zinc-300 font-semibold">
                        ML Cluster {clusterInfo.id}: {clusterInfo.theme}{' '}
                        <span className="text-[10px] font-normal text-zinc-400">
                          (Local sklearn 1.7.2)
                        </span>
                      </span>
                      <span className="text-[11px] text-zinc-400 font-mono">
                        SVD ({item.svd_x.toFixed(3)}, {item.svd_y.toFixed(3)})
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Top cluster terms:{' '}
                      {clusterInfo.topKeywords
                        .slice(0, 6)
                        .map((k) => k.term)
                        .join(', ')}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 transition-colors"
                >
                  Close
                </button>
                {onExploreSimilar && (
                  <button
                    type="button"
                    onClick={() => {
                      onExploreSimilar(item);
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#E50914] hover:bg-[#F40612] text-white shadow-redGlow transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Find Similar Content
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

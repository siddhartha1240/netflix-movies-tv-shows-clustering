import { useState, useEffect } from 'react';
import { Maximize2, Minimize2, X, Lightbulb } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function ChartCard({
  title,
  subtitle,
  insight,
  badge,
  controls,
  children,
  className = '',
  heightClass = 'h-[320px]',
}) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  return (
    <>
      <div className={`glass-card-hover rounded-2xl p-5 flex flex-col ${className}`}>
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-semibold text-white tracking-tight">
                {title}
              </h3>
              {badge && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-300 border border-white/10">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {controls}
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label={`Expand ${title} to full screen`}
              title="Full-screen view"
              className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white border border-white/[0.07] transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className={`w-full ${heightClass} min-h-0`}>
          {typeof children === 'function' ? children({ isExpanded: false }) : children}
        </div>

        {insight && (
          <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed">
            <Lightbulb className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
            <span>{insight}</span>
          </div>
        )}
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
            onClick={() => setExpanded(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`${title} full-screen chart`}
              className="w-full max-w-6xl h-[86vh] glass-card rounded-2xl p-6 flex flex-col border border-white/15"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-xl font-bold text-white">{title}</h3>
                    {badge && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E50914]/20 text-red-300 border border-[#E50914]/30">
                        {badge}
                      </span>
                    )}
                  </div>
                  {subtitle && <p className="text-sm text-zinc-400 mt-1">{subtitle}</p>}
                </div>
                <div className="flex items-center gap-2">
                  {controls}
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    aria-label="Close full-screen chart"
                    className="p-2 rounded-lg bg-white/10 hover:bg-[#E50914] text-white transition-colors"
                  >
                    <Minimize2 className="w-4 h-4 hidden sm:block" />
                    <X className="w-4 h-4 sm:hidden" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 w-full">
                {typeof children === 'function' ? children({ isExpanded: true }) : children}
              </div>

              {insight && (
                <div className="mt-4 pt-3 border-t border-white/10 flex items-start gap-2.5 text-sm text-zinc-300">
                  <Lightbulb className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
                  <span>{insight}</span>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

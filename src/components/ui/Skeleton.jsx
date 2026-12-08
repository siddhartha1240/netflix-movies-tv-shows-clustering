export function SkeletonCard({ className = '' }) {
  return (
    <div className={`glass-card rounded-2xl p-5 ${className}`}>
      <div className="h-3 w-28 rounded skeleton-shimmer mb-3" />
      <div className="h-8 w-24 rounded skeleton-shimmer mb-2" />
      <div className="h-3 w-40 rounded skeleton-shimmer" />
    </div>
  );
}

export function SkeletonChart({ height = 'h-72', className = '' }) {
  return (
    <div className={`glass-card rounded-2xl p-5 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="h-4 w-44 rounded skeleton-shimmer mb-2" />
          <div className="h-3 w-64 rounded skeleton-shimmer" />
        </div>
        <div className="h-8 w-8 rounded-lg skeleton-shimmer" />
      </div>
      <div className={`w-full rounded-xl skeleton-shimmer ${height}`} />
    </div>
  );
}

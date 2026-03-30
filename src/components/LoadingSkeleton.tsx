// Optimized loading skeleton using CSS animations instead of JS
export default function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      {/* Header skeleton */}
      <div className="h-8 bg-primary/10 rounded-xl w-1/3 animate-shimmer"></div>
      
      {/* Stats cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-surface rounded-2xl shadow-lg p-5 border border-primary/10">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl animate-shimmer"></div>
              <div className="h-4 bg-primary/10 rounded w-16 animate-shimmer"></div>
            </div>
            <div className="h-8 bg-primary/10 rounded mb-1 animate-shimmer"></div>
            <div className="h-4 bg-primary/10 rounded w-2/3 animate-shimmer"></div>
          </div>
        ))}
      </div>
      
      {/* Quick actions skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
            <div className="h-6 bg-primary/10 rounded w-1/3 mb-6 animate-shimmer"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, j) => (
                <div key={j} className="h-12 bg-primary/10 rounded-xl animate-shimmer"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Card skeleton component for reusable loading states
export function CardSkeleton() {
  return (
    <div className="bg-surface rounded-2xl shadow-lg p-5 border border-primary/10 animate-shimmer">
      <div className="h-6 bg-primary/10 rounded w-1/3 mb-4"></div>
      <div className="h-4 bg-primary/10 rounded w-2/3 animate-shimmer"></div>
    </div>
  );
}

// Stats card skeleton
export function StatsCardSkeleton() {
  return (
    <div className="bg-surface rounded-2xl shadow-lg p-5 border border-primary/10">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-primary/10 rounded-xl animate-shimmer"></div>
        <div className="h-4 bg-primary/10 rounded w-16 animate-shimmer"></div>
      </div>
      <div className="h-8 bg-primary/10 rounded mb-1 animate-shimmer"></div>
      <div className="h-4 bg-primary/10 rounded w-2/3 animate-shimmer"></div>
    </div>
  );
}

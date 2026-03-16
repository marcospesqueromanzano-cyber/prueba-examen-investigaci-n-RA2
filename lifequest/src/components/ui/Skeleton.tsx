interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`bg-gaming-surface rounded-lg animate-pulse relative overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gaming-border/30 to-transparent animate-shimmer" style={{ backgroundSize: "200% 100%" }} />
    </div>
  );
}

export function QuestCardSkeleton() {
  return (
    <div className="bg-gaming-card border border-gaming-border rounded-xl p-4 flex items-start gap-3">
      <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
      </div>
      <Skeleton className="w-16 h-6 rounded-full flex-shrink-0" />
    </div>
  );
}

export function PlayerCardSkeleton() {
  return (
    <div className="bg-gaming-card border border-gaming-border rounded-xl p-4 flex items-center gap-3">
      <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-20" />
      </div>
      <Skeleton className="w-16 h-6" />
    </div>
  );
}

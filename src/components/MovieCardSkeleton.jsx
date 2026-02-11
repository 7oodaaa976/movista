export default function MovieCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden bg-[color:var(--bg-card)] border border-[color:var(--border)]">
      <div className="aspect-[2/3] bg-white/5 animate-pulse" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 bg-white/5 animate-pulse rounded" />
        <div className="h-3 w-1/2 bg-white/5 animate-pulse rounded" />
      </div>
    </div>
  );
}

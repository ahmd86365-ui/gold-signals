export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-surface-1 ${className}`} aria-hidden="true" />;
}

import { Skeleton } from "@/components/common/Skeleton";

/**
 * Instant loading state for the Dashboard route (/) while the live/demo
 * candle + quote fetch resolves server-side — see Next.js's loading.js
 * convention. Pure layout skeleton, no data or business logic.
 */
export default function Loading() {
  return (
    <div
      className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12"
      role="status"
      aria-label="Loading dashboard"
    >
      <Skeleton className="h-9 w-64" />

      <div className="mt-8 border-b border-line pb-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-12 w-72" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>

      <Skeleton className="mt-8 h-40 w-full" />
    </div>
  );
}

"use client";

import { Skeleton } from "@/components/common/Skeleton";
import { useTranslations } from "@/lib/i18n/useTranslations";

/** Instant loading state for /backtest-lab while the simulation runs — pure layout skeleton. */
export default function Loading() {
  const t = useTranslations();
  return (
    <div
      className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12"
      role="status"
      aria-label={t.loading.backtest}
    >
      <div className="border-b border-line pb-6">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-2 h-8 w-48" />
        <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
      </div>

      <Skeleton className="mt-6 h-48 w-full" />

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>

      <Skeleton className="mt-8 h-56 w-full" />
    </div>
  );
}

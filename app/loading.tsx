"use client";

import { Skeleton } from "@/components/common/Skeleton";
import { useTranslations } from "@/lib/i18n/useTranslations";

/**
 * Instant loading state for the Dashboard route (/) while the live/demo
 * candle + quote fetch resolves server-side — see Next.js's loading.js
 * convention. Shape loosely mirrors the real page (Hero, Market
 * Intelligence, Signal Engine) to minimize layout shift. Pure skeleton, no
 * data or business logic.
 */
export default function Loading() {
  const t = useTranslations();
  return (
    <div
      className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12"
      role="status"
      aria-label={t.loading.dashboard}
    >
      {/* Hero */}
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-4 h-12 w-full max-w-xl sm:h-16" />
      <Skeleton className="mt-3 h-4 w-full max-w-md" />
      <div className="mt-10 border-b border-line pb-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-14 w-72" />
      </div>
      <Skeleton className="mt-6 h-16 w-full max-w-md rounded-2xl" />

      {/* Market Intelligence */}
      <div className="mt-16 grid gap-4 border-t border-line pt-16 lg:grid-cols-2">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>

      {/* Signal Engine */}
      <div className="mt-16 grid gap-6 border-t border-line pt-16 lg:grid-cols-[1.4fr_0.6fr]">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    </div>
  );
}

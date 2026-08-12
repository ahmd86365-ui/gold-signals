"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const REFRESH_INTERVAL_MS = 45_000;

/**
 * Mounted only in Live Data mode. Periodically re-runs the server
 * component (router.refresh()) so the price/candles/signals pick up
 * fresh data from lib/live/liveQuote.ts and lib/live/liveCandles.ts
 * without a full page reload. Paused while the tab is hidden so an
 * unattended background tab doesn't keep burning Twelve Data requests.
 */
export function LiveRefresh() {
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.hidden) return;
      router.refresh();
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [router]);

  return null;
}

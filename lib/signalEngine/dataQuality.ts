import type { Candle, LiveQuote } from "@/types/trading";
import { isCandleDataStale, isQuoteStale } from "../live/freshness.ts";
import type { DataQuality } from "./types.ts";

export interface ResolveDataQualityInput {
  source: "DEMO" | "LIVE";
  /** True when the live fetch itself failed (missing key, rate limit, network, malformed). */
  hasError: boolean;
  quote: LiveQuote | null;
  primaryCandles: Candle[];
}

/**
 * Resolves the single DataQuality label the whole signal is built on,
 * reusing the same staleness rules already established in
 * lib/live/freshness.ts (Phase 6) rather than re-implementing them. DEMO
 * is always labeled DEMO — it is never allowed to read as LIVE.
 */
export function resolveDataQuality({ source, hasError, quote, primaryCandles }: ResolveDataQualityInput): DataQuality {
  if (source === "DEMO") return "DEMO";
  if (hasError || !quote) return "UNAVAILABLE";

  const stale = isQuoteStale(quote) || isCandleDataStale(primaryCandles, quote.isMarketOpen);
  return stale ? "STALE" : "LIVE";
}

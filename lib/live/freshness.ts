import type { Candle, LiveQuote } from "@/types/trading";

/**
 * Staleness thresholds for LIVE data display. Deliberately generous
 * relative to the refresh cadence (30-60s cache TTLs in liveQuote.ts /
 * liveCandles.ts, ~45s client poll in components/market/LiveRefresh.tsx)
 * so a normal refresh cycle is never mistaken for stale data — this only
 * fires when the provider has genuinely stopped updating.
 */
export const QUOTE_STALE_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes
export const CANDLE_STALE_THRESHOLD_MS = 2 * 60 * 60 * 1000; // 2x the 1H candle interval

/**
 * A quote is only considered "stale" while the market is reported open —
 * Twelve Data legitimately stops updating over weekends/holidays, which
 * is already surfaced as MARKET CLOSED (see components/market/MarketHeader.tsx),
 * not as stale data.
 */
export function isQuoteStale(quote: LiveQuote, now: number = Date.now()): boolean {
  if (!quote.isMarketOpen) return false;
  if (!Number.isFinite(quote.timestamp)) return true;
  return now - quote.timestamp > QUOTE_STALE_THRESHOLD_MS;
}

/**
 * Mirrors isQuoteStale for the most recent candle in a live series —
 * only meaningful while the market is open.
 */
export function isCandleDataStale(
  candles: Candle[],
  isMarketOpen: boolean,
  now: number = Date.now()
): boolean {
  if (!isMarketOpen) return false;
  const latest = candles[candles.length - 1];
  if (!latest || !Number.isFinite(latest.timestamp)) return false;
  return now - latest.timestamp > CANDLE_STALE_THRESHOLD_MS;
}

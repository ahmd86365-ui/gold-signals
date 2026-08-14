import type { Timeframe } from "@/types/trading";
import type { CandleFetchResult, ProviderErrorKind } from "@/types/backtest";
import { fetchTwelveDataTimeSeries, TWELVE_DATA_SYMBOL } from "../backtest/providers/twelveData/client.ts";
import { normalizeTwelveDataCandles } from "../backtest/providers/twelveData/normalize.ts";
import { TWELVE_DATA_INTERVAL } from "../backtest/providers/twelveData/timeframeMap.ts";
import { ProviderRequestError } from "../backtest/providers/twelveData/errors.ts";
import { validateAndCleanCandles } from "../backtest/dataQuality.ts";
import { readCache, writeCache } from "../backtest/cache.ts";

/** Native live timeframe — 4H/1D are derived from this via aggregateCandles, same as lib/demo/marketData.ts. */
const LIVE_TIMEFRAME: Timeframe = "1H";
/** Enough 1H candles to aggregate a meaningful 1D view (see app/page.tsx), without over-fetching. */
const LIVE_CANDLE_COUNT = 300;
/** Fewer bars needed for the signal engine's short-term multi-timeframe read (see lib/signalEngine/engine.ts) — 15M has no aggregated derivative to feed. */
const LIVE_SHORT_TIMEFRAME_CANDLE_COUNT = 200;

function cacheKey(timeframe: Timeframe): string {
  return `twelvedata_live_candles_${TWELVE_DATA_SYMBOL}_${timeframe}`;
}
/**
 * Short TTL — protects the free-tier rate limit across periodic
 * dashboard refreshes and concurrent viewers while still being "live"
 * in any meaningful sense for hourly candles.
 */
const CACHE_TTL_MS = 60_000;

function errorResult(timeframe: Timeframe, kind: ProviderErrorKind, message: string): CandleFetchResult {
  return {
    candles: [],
    quality: {
      symbol: TWELVE_DATA_SYMBOL,
      timeframe,
      candleCount: 0,
      coverageStart: null,
      coverageEnd: null,
      missingIntervals: 0,
      duplicateCount: 0,
      invalidCount: 0,
      status: "NO_DATA",
    },
    error: { kind, message },
  };
}

/**
 * Real, most-recent XAU/USD candles for any supported timeframe via
 * Twelve Data — no date range, just the latest `count` bars up to now.
 * Never falls back to demo data on failure: any error comes back as
 * `error`, unfetched and unfabricated, same contract as
 * historicalXAUUSDProvider.ts. Cached independently per timeframe.
 */
export async function getLiveCandles(timeframe: Timeframe, count: number): Promise<CandleFetchResult> {
  const key = cacheKey(timeframe);
  const cached = await readCache<CandleFetchResult>(key);
  if (cached) return cached;

  let result: CandleFetchResult;
  try {
    const apiKey = process.env.TWELVE_DATA_API_KEY ?? "";
    const raw = await fetchTwelveDataTimeSeries({
      interval: TWELVE_DATA_INTERVAL[timeframe],
      outputSize: count,
      apiKey,
    });
    const candles = normalizeTwelveDataCandles(raw);
    const { validCandles, quality } = validateAndCleanCandles(candles, TWELVE_DATA_SYMBOL, timeframe);

    result =
      validCandles.length === 0
        ? errorResult(timeframe, "NO_DATA", "Twelve Data returned no usable recent candles for this symbol.")
        : { candles: validCandles, quality, error: null };
  } catch (cause) {
    const kind = cause instanceof ProviderRequestError ? cause.kind : "NETWORK_ERROR";
    const message = cause instanceof Error ? cause.message : "Unknown provider error.";
    result = errorResult(timeframe, kind, message);
  }

  if (!result.error) {
    await writeCache(key, result, CACHE_TTL_MS);
  }
  return result;
}

/** Real, most-recent XAU/USD 1H candles — the dashboard's primary timeframe. */
export async function getLiveXAUUSDCandles(): Promise<CandleFetchResult> {
  return getLiveCandles(LIVE_TIMEFRAME, LIVE_CANDLE_COUNT);
}

/**
 * Real, most-recent XAU/USD 15-minute candles — short-term context for
 * the signal engine's multi-timeframe alignment (see
 * lib/signalEngine/marketCondition.ts). A second, independently cached
 * live request; if it fails the engine simply treats 15M as unavailable
 * rather than failing the whole dashboard (see app/page.tsx).
 */
export async function getLiveXAUUSDShortTermCandles(): Promise<CandleFetchResult> {
  return getLiveCandles("15M", LIVE_SHORT_TIMEFRAME_CANDLE_COUNT);
}

import type { Timeframe } from "@/types/trading";
import type { CandleFetchResult, DateRange, ProviderErrorKind } from "@/types/backtest";
import type { MarketDataProvider } from "../../dataProvider.ts";
import { validateAndCleanCandles } from "../../dataQuality.ts";
import { readCache, writeCache } from "../../cache.ts";
import { fetchTwelveDataTimeSeries, TWELVE_DATA_SYMBOL } from "./client.ts";
import { normalizeTwelveDataCandles } from "./normalize.ts";
import { TWELVE_DATA_INTERVAL } from "./timeframeMap.ts";
import { ProviderRequestError } from "./errors.ts";

const PROVIDER_ID = "twelve-data-xauusd";
const PROVIDER_NAME = "Historical XAU/USD (Twelve Data)";

function cacheKey(timeframe: Timeframe, range: DateRange): string {
  return `twelvedata_XAUUSD_${timeframe}_${range.startDate}_${range.endDate}`;
}

function errorResult(
  timeframe: Timeframe,
  kind: ProviderErrorKind,
  message: string
): CandleFetchResult {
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
 * Real historical XAU/USD candles via Twelve Data. Implements the same
 * MarketDataProvider interface as demoMarketDataProvider — the
 * backtesting engine, metrics, and ranking code never know which one
 * they're talking to.
 *
 * Never falls back to demo data on failure: any error (missing key,
 * rate limit, network failure, bad date range, empty response) comes
 * back as `error` on the result, unfetched and unfabricated.
 */
export const historicalXAUUSDProvider: MarketDataProvider = {
  id: PROVIDER_ID,
  name: PROVIDER_NAME,
  isLive: false,
  symbol: TWELVE_DATA_SYMBOL,
  supportsTimeframe(): boolean {
    // Twelve Data supports every timeframe in TWELVE_DATA_INTERVAL, i.e. every Timeframe we have.
    return true;
  },
  async getCandles(timeframe: Timeframe, range?: DateRange): Promise<CandleFetchResult> {
    if (!range) {
      return errorResult(
        timeframe,
        "INVALID_DATE_RANGE",
        "A start and end date are required for historical XAU/USD data."
      );
    }
    if (range.startDate >= range.endDate) {
      return errorResult(timeframe, "INVALID_DATE_RANGE", "Start date must be before end date.");
    }

    const key = cacheKey(timeframe, range);
    const cached = await readCache<CandleFetchResult>(key);
    if (cached) return cached;

    let result: CandleFetchResult;
    try {
      const apiKey = process.env.TWELVE_DATA_API_KEY ?? "";
      const raw = await fetchTwelveDataTimeSeries({
        interval: TWELVE_DATA_INTERVAL[timeframe],
        startDate: range.startDate,
        endDate: range.endDate,
        apiKey,
      });
      const candles = normalizeTwelveDataCandles(raw);
      const { validCandles, quality } = validateAndCleanCandles(candles, TWELVE_DATA_SYMBOL, timeframe);

      result =
        validCandles.length === 0
          ? errorResult(
              timeframe,
              "NO_DATA",
              "Twelve Data returned no usable candles for this symbol, timeframe and date range."
            )
          : { candles: validCandles, quality, error: null };
    } catch (cause) {
      const kind = cause instanceof ProviderRequestError ? cause.kind : "NETWORK_ERROR";
      const message = cause instanceof Error ? cause.message : "Unknown provider error.";
      result = errorResult(timeframe, kind, message);
    }

    if (!result.error) {
      await writeCache(key, result);
    }
    return result;
  },
};

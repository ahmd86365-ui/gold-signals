import type { LiveQuote } from "@/types/trading";
import type { ProviderError } from "@/types/backtest";
import { fetchTwelveDataQuote, TWELVE_DATA_SYMBOL } from "../backtest/providers/twelveData/client.ts";
import { normalizeTwelveDataQuote } from "../backtest/providers/twelveData/normalize.ts";
import { ProviderRequestError } from "../backtest/providers/twelveData/errors.ts";
import { readCache, writeCache } from "../backtest/cache.ts";

const CACHE_KEY = `twelvedata_live_quote_${TWELVE_DATA_SYMBOL}`;
/**
 * Short TTL — long enough that rapid page refreshes / concurrent
 * viewers don't multiply Twelve Data requests, short enough that the
 * "LIVE" price shown is still meaningfully current.
 */
const CACHE_TTL_MS = 30_000;

export interface QuoteFetchResult {
  quote: LiveQuote | null;
  error: ProviderError | null;
}

/**
 * Real XAU/USD quote via Twelve Data. Never falls back to a demo/stale
 * value on failure — any error (missing key, rate limit, network
 * failure, bad response) comes back as `error`, unfetched and
 * unfabricated, same contract as historicalXAUUSDProvider.ts.
 */
export async function getLiveQuote(): Promise<QuoteFetchResult> {
  const cached = await readCache<QuoteFetchResult>(CACHE_KEY);
  if (cached) return cached;

  let result: QuoteFetchResult;
  try {
    const apiKey = process.env.TWELVE_DATA_API_KEY ?? "";
    const raw = await fetchTwelveDataQuote(apiKey);
    result = { quote: normalizeTwelveDataQuote(raw), error: null };
  } catch (cause) {
    const kind = cause instanceof ProviderRequestError ? cause.kind : "NETWORK_ERROR";
    const message = cause instanceof Error ? cause.message : "Unknown provider error.";
    result = { quote: null, error: { kind, message } };
  }

  if (!result.error) {
    await writeCache(CACHE_KEY, result, CACHE_TTL_MS);
  }
  return result;
}

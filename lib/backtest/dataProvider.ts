import type { Candle, Timeframe } from "@/types/trading";
import type { CandleFetchResult, DateRange } from "@/types/backtest";
import { DEMO_CANDLES, aggregateCandles } from "../demo/marketData.ts";
import { validateAndCleanCandles } from "./dataQuality.ts";

/**
 * Abstracts where candles come from so the backtesting engine never has
 * to know. DemoMarketDataProvider (deterministic simulated data) and
 * HistoricalXAUUSDProvider (real Twelve Data historical candles — see
 * lib/backtest/providers/twelveData/) both implement this same
 * interface and plug into the engine, metrics, and ranking code
 * unchanged.
 *
 * getCandles is async: real providers perform network I/O. The
 * backtesting engine itself (lib/backtest/engine.ts) stays fully
 * synchronous and only ever receives an already-fetched Candle[] — the
 * async boundary lives entirely in this provider layer.
 */
export interface MarketDataProvider {
  id: string;
  name: string;
  /** False for demo/historical providers; true once a live feed exists. */
  isLive: boolean;
  symbol: string;
  supportsTimeframe(timeframe: Timeframe): boolean;
  /**
   * Fetches, validates and returns candles for a timeframe. `range` is
   * ignored by providers that don't support date selection (e.g. demo).
   * Never throws — failures come back as `error` on the result so
   * callers can show a clear message instead of a fallback.
   */
  getCandles(timeframe: Timeframe, range?: DateRange): Promise<CandleFetchResult>;
}

const DEMO_AGGREGATION_FACTOR: Partial<Record<Timeframe, number>> = {
  "1H": 1,
  "4H": 4,
  "1D": 24,
};

const DEMO_SYMBOL_LABEL = "XAUUSD (demo)";

export const demoMarketDataProvider: MarketDataProvider = {
  id: "demo",
  name: "Demo Simulated XAUUSD",
  isLive: false,
  symbol: DEMO_SYMBOL_LABEL,
  supportsTimeframe(timeframe: Timeframe): boolean {
    return DEMO_AGGREGATION_FACTOR[timeframe] !== undefined;
  },
  async getCandles(timeframe: Timeframe): Promise<CandleFetchResult> {
    const factor = DEMO_AGGREGATION_FACTOR[timeframe];

    if (factor === undefined) {
      const { quality } = validateAndCleanCandles([], DEMO_SYMBOL_LABEL, timeframe);
      return {
        candles: [],
        quality,
        error: {
          kind: "UNSUPPORTED_TIMEFRAME",
          message: `Demo data is only generated at 1H (aggregated to 4H/1D). ${timeframe} is not available — never fabricated.`,
        },
      };
    }

    const raw: Candle[] = factor === 1 ? DEMO_CANDLES : aggregateCandles(DEMO_CANDLES, factor);
    const { validCandles, quality } = validateAndCleanCandles(raw, DEMO_SYMBOL_LABEL, timeframe);
    return { candles: validCandles, quality, error: null };
  },
};

export async function isTimeframeAvailable(
  provider: MarketDataProvider,
  timeframe: Timeframe
): Promise<boolean> {
  if (!provider.supportsTimeframe(timeframe)) return false;
  const result = await provider.getCandles(timeframe);
  return result.error === null && result.candles.length > 0;
}

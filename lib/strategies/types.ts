import type { Candle, StrategyResult, Timeframe } from "@/types/trading";

/**
 * Common interface every strategy module implements so the dashboard can
 * plug in new strategies (Breakout, EMA Pullback, ...) without changing
 * how results are consumed.
 */
export interface StrategyModule {
  id: string;
  name: string;
  description: string;
  /** Strategies that are not implemented yet are marked COMING_SOON. */
  status: "ACTIVE" | "COMING_SOON";
  run?: (candles: Candle[], timeframe: Timeframe) => StrategyResult;
}

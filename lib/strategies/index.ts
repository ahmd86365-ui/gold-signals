import type { Candle, StrategyResult, Timeframe } from "@/types/trading";
import type { StrategyModule } from "@/lib/strategies/types";
import { trendFollowingStrategy } from "@/lib/strategies/trendFollowing";
import { breakoutStrategy } from "@/lib/strategies/breakout";
import { emaPullbackStrategy } from "@/lib/strategies/emaPullback";

/**
 * Registry of every strategy module the engine knows about. Adding a new
 * strategy (RSI Reversal, MACD Momentum, ...) only requires implementing
 * StrategyModule and appending it here — no changes to other strategies.
 */
export const STRATEGY_MODULES: StrategyModule[] = [
  trendFollowingStrategy,
  breakoutStrategy,
  emaPullbackStrategy,
];

/** Runs every ACTIVE strategy module against the given candles. */
export function runAllStrategies(
  candles: Candle[],
  timeframe: Timeframe
): StrategyResult[] {
  return STRATEGY_MODULES.filter(
    (module) => module.status === "ACTIVE" && module.run
  ).map((module) => module.run!(candles, timeframe));
}

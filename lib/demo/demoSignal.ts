import type { Candle, Signal, StrategyResult, Timeframe } from "@/types/trading";
import { biasToDirection } from "@/lib/strategies/shared";
import { DEMO_SYMBOL } from "@/lib/demo/marketData";
import { TIMEFRAME_MS } from "@/lib/timeframe";

const VOLATILITY_WINDOW = 14;
/** Demo signals are considered valid for this many candles of the selected timeframe. */
const VALIDITY_CANDLES = 4;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Builds a demo Signal from any strategy's result.
 *
 * Returns null when the result is NEUTRAL or based on insufficient data —
 * the UI must show "NO ACTIVE SIGNAL" / "NO TRADE" rather than fabricating
 * a BUY/SELL.
 *
 * DEMO ENTRY/SL/TP LOGIC (documented, not financial advice):
 *   entry          = latest demo close price
 *   riskDistance   = 1.5x the average high-low range of the last 14 candles
 *                    (a simple volatility proxy), floored at 0.1% of price
 *   stopLoss       = entry -/+ riskDistance
 *   takeProfit1    = entry +/- riskDistance * 1.5
 *   takeProfit2    = entry +/- riskDistance * 2.5
 *   validUntil     = createdAt + 4 candles of the strategy's timeframe
 */
export function buildDemoSignal(
  result: StrategyResult,
  candles: Candle[],
  timeframe: Timeframe
): Signal | null {
  if (result.status !== "OK" || result.direction === "NEUTRAL") {
    return null;
  }

  const latest = candles[candles.length - 1];
  const entry = latest.close;

  const window = candles.slice(-VOLATILITY_WINDOW);
  const avgRange =
    window.reduce((sum, candle) => sum + (candle.high - candle.low), 0) /
    window.length;
  const riskDistance = Math.max(avgRange * 1.5, entry * 0.001);

  const direction = biasToDirection(result.direction);
  const sign = direction === "BUY" ? 1 : -1;
  const createdAt = result.timestamp;

  return {
    id: `demo-${result.id}-${result.timestamp}`,
    symbol: DEMO_SYMBOL,
    direction,
    strategy: result.strategy,
    timeframe,
    entry: round2(entry),
    stopLoss: round2(entry - sign * riskDistance),
    takeProfit1: round2(entry + sign * riskDistance * 1.5),
    takeProfit2: round2(entry + sign * riskDistance * 2.5),
    score: result.score,
    status: "ACTIVE",
    createdAt,
    validUntil: createdAt + VALIDITY_CANDLES * TIMEFRAME_MS[timeframe],
    reason: result.reasons,
  };
}

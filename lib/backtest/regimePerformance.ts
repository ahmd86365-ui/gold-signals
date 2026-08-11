import type { MarketRegime } from "@/types/trading";
import type { BacktestTrade, EquityPoint, MarketRegimePerformance } from "@/types/backtest";
import { computeMetrics } from "./metrics";

const ALL_REGIMES: MarketRegime[] = [
  "TRENDING_BULLISH",
  "TRENDING_BEARISH",
  "RANGING",
  "HIGH_VOLATILITY",
  "NEUTRAL",
];

/**
 * Groups completed trades by the market regime that was in effect at
 * entry (classified from data available at that moment only — see
 * BacktestTrade.regimeAtEntry in the engine). For each regime, builds an
 * isolated equity curve (starting fresh from initialCapital, using only
 * that regime's trades in original order) so per-regime drawdown is
 * meaningful, then reuses the same computeMetrics used for the full
 * backtest. Regimes with zero trades are omitted.
 */
export function computeRegimePerformance(
  trades: BacktestTrade[],
  initialCapital: number
): MarketRegimePerformance[] {
  const performance: MarketRegimePerformance[] = [];

  for (const regime of ALL_REGIMES) {
    const regimeTrades = trades.filter((trade) => trade.regimeAtEntry === regime);
    if (regimeTrades.length === 0) continue;

    const equityCurve = buildIsolatedEquityCurve(regimeTrades, initialCapital);
    const metrics = computeMetrics(regimeTrades, equityCurve, initialCapital);
    performance.push({ regime, metrics });
  }

  return performance;
}

function buildIsolatedEquityCurve(trades: BacktestTrade[], initialCapital: number): EquityPoint[] {
  let equity = initialCapital;
  return trades.map((trade) => {
    equity += trade.pnl;
    return { timestamp: trade.exitTime, equity };
  });
}

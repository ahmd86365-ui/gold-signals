import type { BacktestTrade, EquityPoint, SessionPerformance, TradingSession } from "@/types/backtest";
import { computeMetrics } from "./metrics";

/**
 * Session performance architecture.
 *
 * CAVEAT: the demo candle series is anchored to a fixed synthetic UTC
 * timeline (see lib/demo/marketData.ts), not real calendar dates. Hour-of-
 * day session classification is a real, deterministic function of that
 * timestamp, but on synthetic data it demonstrates the mechanism only —
 * it does not reflect real trading-session behavior. This becomes
 * meaningful once real historical XAUUSD timestamps are used.
 */
export const SESSION_PERFORMANCE_CAVEAT =
  "Demo data uses a synthetic timeline — session performance shown here demonstrates the mechanism only and is not representative of real trading-session behavior.";

const ALL_SESSIONS: TradingSession[] = ["ASIA", "LONDON", "OVERLAP", "NEW_YORK"];

/** Deterministic UTC-hour based session classification. */
export function classifyTradingSession(timestamp: number): TradingSession {
  const hour = new Date(timestamp).getUTCHours();
  if (hour >= 8 && hour < 13) return "LONDON";
  if (hour >= 13 && hour < 17) return "OVERLAP";
  if (hour >= 17 && hour < 22) return "NEW_YORK";
  return "ASIA";
}

export function computeSessionPerformance(
  trades: BacktestTrade[],
  initialCapital: number
): SessionPerformance[] {
  const performance: SessionPerformance[] = [];

  for (const session of ALL_SESSIONS) {
    const sessionTrades = trades.filter(
      (trade) => classifyTradingSession(trade.entryTime) === session
    );
    if (sessionTrades.length === 0) continue;

    const equityCurve = buildIsolatedEquityCurve(sessionTrades, initialCapital);
    const metrics = computeMetrics(sessionTrades, equityCurve, initialCapital);
    performance.push({ session, metrics });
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

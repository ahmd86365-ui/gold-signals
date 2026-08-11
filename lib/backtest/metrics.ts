import type { BacktestMetrics, BacktestTrade, EquityPoint } from "@/types/backtest";

/**
 * Computes every core performance metric from a completed set of trades
 * and the equity curve produced alongside them. Every value here is
 * derived directly from the simulated trades — nothing is hardcoded.
 */
export function computeMetrics(
  trades: BacktestTrade[],
  equityCurve: EquityPoint[],
  initialCapital: number
): BacktestMetrics {
  const totalTrades = trades.length;
  const winningTrades = trades.filter((t) => t.pnl > 0);
  const losingTrades = trades.filter((t) => t.pnl < 0);
  const breakEvenTrades = trades.filter((t) => t.pnl === 0);

  const grossProfit = sum(winningTrades.map((t) => t.pnl));
  const grossLoss = Math.abs(sum(losingTrades.map((t) => t.pnl)));
  const netProfit = grossProfit - grossLoss;

  const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : null;

  const profitFactor =
    totalTrades === 0
      ? null
      : grossLoss > 0
        ? grossProfit / grossLoss
        : grossProfit > 0
          ? null // undefined — no losing trades to divide by, not "infinite edge"
          : null;

  const averageTrade = totalTrades > 0 ? netProfit / totalTrades : null;
  const averageR =
    totalTrades > 0 ? sum(trades.map((t) => t.rMultiple)) / totalTrades : null;

  const avgWin = winningTrades.length > 0 ? grossProfit / winningTrades.length : 0;
  const avgLoss = losingTrades.length > 0 ? grossLoss / losingTrades.length : 0;
  const expectancy =
    totalTrades > 0
      ? (winningTrades.length / totalTrades) * avgWin -
        (losingTrades.length / totalTrades) * avgLoss
      : null;

  const { maxDrawdown, maxDrawdownPct } = computeDrawdown(equityCurve);

  const pnls = trades.map((t) => t.pnl);
  const bestTrade = pnls.length > 0 ? Math.max(...pnls) : null;
  const worstTrade = pnls.length > 0 ? Math.min(...pnls) : null;

  const { winningStreak, losingStreak } = computeStreaks(trades);

  const finalCapital = initialCapital + netProfit;
  const totalReturnPct =
    initialCapital > 0 ? (netProfit / initialCapital) * 100 : 0;

  return {
    totalTrades,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    breakEvenTrades: breakEvenTrades.length,
    winRate,
    grossProfit,
    grossLoss,
    netProfit,
    profitFactor,
    averageTrade,
    averageR,
    expectancy,
    maxDrawdown,
    maxDrawdownPct,
    bestTrade,
    worstTrade,
    winningStreak,
    losingStreak,
    totalReturnPct,
    initialCapital,
    finalCapital,
  };
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** Peak-to-trough drawdown tracked across the full equity curve. */
export function computeDrawdown(equityCurve: EquityPoint[]): {
  maxDrawdown: number;
  maxDrawdownPct: number;
} {
  if (equityCurve.length === 0) {
    return { maxDrawdown: 0, maxDrawdownPct: 0 };
  }

  let peak = equityCurve[0].equity;
  let maxDrawdown = 0;
  let maxDrawdownPct = 0;

  for (const point of equityCurve) {
    if (point.equity > peak) peak = point.equity;
    const drawdown = peak - point.equity;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    const drawdownPct = peak > 0 ? (drawdown / peak) * 100 : 0;
    if (drawdownPct > maxDrawdownPct) maxDrawdownPct = drawdownPct;
  }

  return { maxDrawdown, maxDrawdownPct };
}

/** Longest consecutive run of winning trades and of losing trades, in trade order. */
export function computeStreaks(trades: BacktestTrade[]): {
  winningStreak: number;
  losingStreak: number;
} {
  let winningStreak = 0;
  let losingStreak = 0;
  let currentWinStreak = 0;
  let currentLossStreak = 0;

  for (const trade of trades) {
    if (trade.pnl > 0) {
      currentWinStreak += 1;
      currentLossStreak = 0;
    } else if (trade.pnl < 0) {
      currentLossStreak += 1;
      currentWinStreak = 0;
    } else {
      currentWinStreak = 0;
      currentLossStreak = 0;
    }
    winningStreak = Math.max(winningStreak, currentWinStreak);
    losingStreak = Math.max(losingStreak, currentLossStreak);
  }

  return { winningStreak, losingStreak };
}

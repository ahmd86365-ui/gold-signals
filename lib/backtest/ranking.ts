import type { BacktestMetrics, RankingStatus, StrategyRankingResult } from "@/types/backtest";

/**
 * Historical strategy ranking.
 *
 * IMPORTANT: this is a HISTORICAL PERFORMANCE score computed from
 * simulated backtest trades. It is a distinct concept from "Current
 * Market Alignment" (lib/alignment.ts), which measures how well a
 * strategy matches TODAY's conditions with no notion of past results.
 * Never mix the two.
 *
 * A strategy with fewer than `minimumTradesForRanking` completed trades
 * is always INSUFFICIENT_SAMPLE regardless of how good its numbers look
 * — a handful of trades is not evidence.
 *
 * COMPOSITE SCORE (documented, not claimed to be statistically optimal):
 * each component is normalized to 0..1 against a capped range, then
 * scaled by its weight. Weights sum to 100 so a strategy with maxed-out
 * components and zero drawdown scores 100; a strategy with no edge and
 * high drawdown scores near 0.
 *
 *   Profit Factor   (0..3 range)      -> up to 35 points
 *   Expectancy      (avg R, -1..2)    -> up to 30 points
 *   Total Return %  (-50%..100%)      -> up to 20 points
 *   Sample size     (0..100 trades)   -> up to 15 points
 *   Drawdown %      (0..50%)          -> up to 25 point PENALTY
 */
export const MINIMUM_TRADES_FOR_RANKING = 30;

export const RANKING_WEIGHTS = {
  profitFactor: 35,
  expectancy: 30,
  totalReturn: 20,
  sampleConfidence: 15,
  drawdownPenalty: 25,
};

const PROFIT_FACTOR_CAP = 3;
const EXPECTANCY_R_RANGE: [number, number] = [-1, 2];
const RETURN_RANGE_PCT: [number, number] = [-50, 100];
const DRAWDOWN_CAP_PCT = 50;
const SAMPLE_CONFIDENCE_TARGET_TRADES = 100;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function normalize(value: number, min: number, max: number): number {
  return clamp01((value - min) / (max - min));
}

export const RANKING_STATUS_THRESHOLDS = {
  strong: 75,
  good: 55,
  neutral: 35,
};

function statusFromScore(score: number): Exclude<RankingStatus, "INSUFFICIENT_SAMPLE"> {
  if (score >= RANKING_STATUS_THRESHOLDS.strong) return "STRONG";
  if (score >= RANKING_STATUS_THRESHOLDS.good) return "GOOD";
  if (score >= RANKING_STATUS_THRESHOLDS.neutral) return "NEUTRAL";
  return "WEAK";
}

/**
 * Computes the composite historical score, or null when there are no
 * trades at all (nothing to score). Sample size below the ranking
 * threshold still produces a score (useful for context) but the caller
 * must treat the strategy as INSUFFICIENT_SAMPLE regardless — see
 * scoreStrategy below.
 */
export function computeHistoricalScore(metrics: BacktestMetrics): number | null {
  if (metrics.totalTrades === 0) return null;

  const profitFactorComponent =
    metrics.profitFactor === null
      ? metrics.grossLoss === 0 && metrics.grossProfit > 0
        ? 1 // no losing trades at all — treat as the maximum component
        : 0
      : normalize(metrics.profitFactor, 0, PROFIT_FACTOR_CAP);

  const expectancyComponent =
    metrics.averageR === null ? 0 : normalize(metrics.averageR, EXPECTANCY_R_RANGE[0], EXPECTANCY_R_RANGE[1]);

  const returnComponent = normalize(metrics.totalReturnPct, RETURN_RANGE_PCT[0], RETURN_RANGE_PCT[1]);

  const sampleComponent = normalize(metrics.totalTrades, 0, SAMPLE_CONFIDENCE_TARGET_TRADES);

  const drawdownPenaltyRatio = normalize(metrics.maxDrawdownPct, 0, DRAWDOWN_CAP_PCT);

  const rawScore =
    profitFactorComponent * RANKING_WEIGHTS.profitFactor +
    expectancyComponent * RANKING_WEIGHTS.expectancy +
    returnComponent * RANKING_WEIGHTS.totalReturn +
    sampleComponent * RANKING_WEIGHTS.sampleConfidence -
    drawdownPenaltyRatio * RANKING_WEIGHTS.drawdownPenalty;

  return Math.round(Math.min(100, Math.max(0, rawScore)));
}

export function scoreStrategy(
  strategyId: string,
  strategyName: string,
  metrics: BacktestMetrics,
  minimumTradesForRanking: number = MINIMUM_TRADES_FOR_RANKING
): Omit<StrategyRankingResult, "rank"> {
  const historicalScore = computeHistoricalScore(metrics);
  const status: RankingStatus =
    metrics.totalTrades < minimumTradesForRanking
      ? "INSUFFICIENT_SAMPLE"
      : historicalScore === null
        ? "INSUFFICIENT_SAMPLE"
        : statusFromScore(historicalScore);

  return {
    strategyId,
    strategyName,
    historicalScore,
    status,
    metrics,
    minimumTradesForRanking,
  };
}

/**
 * Ranks multiple strategies' backtest metrics. Strategies with a
 * sufficient sample are ranked by score, highest first; strategies below
 * the minimum sample threshold are never presented as winners — they
 * sort after every sufficiently-sampled strategy, ordered by trade count
 * as a tie-breaker (more evidence first, even if still insufficient).
 */
export function rankStrategies(
  entries: { strategyId: string; strategyName: string; metrics: BacktestMetrics }[],
  minimumTradesForRanking: number = MINIMUM_TRADES_FOR_RANKING
): StrategyRankingResult[] {
  const scored = entries.map((entry) =>
    scoreStrategy(entry.strategyId, entry.strategyName, entry.metrics, minimumTradesForRanking)
  );

  const sorted = [...scored].sort((a, b) => {
    const aSufficient = a.status !== "INSUFFICIENT_SAMPLE";
    const bSufficient = b.status !== "INSUFFICIENT_SAMPLE";
    if (aSufficient !== bSufficient) return aSufficient ? -1 : 1;
    if (aSufficient && bSufficient) return (b.historicalScore ?? 0) - (a.historicalScore ?? 0);
    return b.metrics.totalTrades - a.metrics.totalTrades;
  });

  return sorted.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

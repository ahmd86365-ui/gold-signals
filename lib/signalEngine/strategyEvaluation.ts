import type { MarketBias, MarketRegime, StrategyResult, Timeframe } from "@/types/trading";
import { biasToDirection } from "../strategies/shared.ts";
import { classifyRiskLevel } from "./riskAssessment.ts";
import type {
  IndicatorResult,
  IndicatorState,
  MarketCondition,
  SignalQualityBreakdown,
  StrategyEvaluation,
  StrategyEvaluationState,
  TimeframeDirection,
} from "./types.ts";

/**
 * Deterministic 0-100 signal-quality rubric (see AGENTS.md Phase 7 §5):
 *   Trend alignment   0-25   how many available timeframes agree with this strategy's direction
 *   Momentum          0-20   RSI14 + MACD agreement with this strategy's direction
 *   Volatility        0-15   how tradeable current volatility is (not direction)
 *   Entry quality     0-15   the strategy's own condition-based alignment score, scaled down
 *   Higher timeframe  0-15   does the highest available timeframe agree
 *   Market regime     0-10   how suited the current regime is to this strategy
 * This is a quality/alignment measure, never a probability of profit.
 */
const WEIGHTS = {
  trendAlignment: 25,
  momentum: 20,
  volatility: 15,
  entryQuality: 15,
  higherTimeframe: 15,
  marketRegime: 10,
} as const;

/** Below this total score, a directional strategy result is downgraded to NO_TRADE rather than acted on. */
export const ACTIONABLE_SCORE_THRESHOLD = 55;

function directionToTimeframeDirection(direction: MarketBias): TimeframeDirection {
  if (direction === "BULLISH") return "BULLISH";
  if (direction === "BEARISH") return "BEARISH";
  return "NEUTRAL";
}

function scoreTrendAlignment(direction: MarketBias, condition: MarketCondition): number {
  if (direction === "NEUTRAL" || condition.total === 0) return 0;
  const target = directionToTimeframeDirection(direction);
  const agreeing = condition.timeframes.filter((tf) => tf.direction === target).length;
  return Math.round((agreeing / condition.total) * WEIGHTS.trendAlignment);
}

function indicatorAgreement(indicator: IndicatorResult | undefined, direction: MarketBias): number {
  if (!indicator || direction === "NEUTRAL") return 0;
  const target: IndicatorState = direction === "BULLISH" ? "BULLISH" : "BEARISH";
  if (indicator.state === target) return 1;
  if (indicator.state === "NEUTRAL") return 0.5;
  return 0;
}

function scoreMomentum(direction: MarketBias, indicators: IndicatorResult[]): number {
  if (direction === "NEUTRAL") return 0;
  const rsi = indicators.find((i) => i.id === "RSI14");
  const macd = indicators.find((i) => i.id === "MACD");
  const fraction = (indicatorAgreement(rsi, direction) + indicatorAgreement(macd, direction)) / 2;
  return Math.round(fraction * WEIGHTS.momentum);
}

function scoreVolatility(condition: MarketCondition): number {
  if (condition.volatility === "NORMAL") return WEIGHTS.volatility;
  if (condition.volatility === "LOW") return Math.round(WEIGHTS.volatility * (2 / 3));
  if (condition.volatility === "HIGH") return Math.round(WEIGHTS.volatility / 3); // tradeable but riskier
  return 0; // EXTREME — engine.ts hard-gates this to NO_TRADE regardless of score
}

function scoreEntryQuality(result: StrategyResult): number {
  return Math.round((result.score / 100) * WEIGHTS.entryQuality);
}

/** The highest-timeframe read available, preferring 1D, then 4H, then 1H. */
function highestAvailableTimeframe(condition: MarketCondition): TimeframeDirection {
  const priority: Timeframe[] = ["1D", "4H", "1H"];
  for (const timeframe of priority) {
    const match = condition.timeframes.find((tf) => tf.timeframe === timeframe);
    if (match && match.direction !== "UNAVAILABLE") return match.direction;
  }
  return "UNAVAILABLE";
}

function scoreHigherTimeframe(direction: MarketBias, condition: MarketCondition): number {
  if (direction === "NEUTRAL") return 0;
  const target = directionToTimeframeDirection(direction);
  const higher = highestAvailableTimeframe(condition);
  if (higher === target) return WEIGHTS.higherTimeframe;
  if (higher === "NEUTRAL" || higher === "UNAVAILABLE") return Math.round(WEIGHTS.higherTimeframe / 2);
  return 0;
}

/**
 * Per-strategy regime suitability (see AGENTS.md Phase 7 §7): trending
 * markets favor Trend Following and EMA Pullback, high volatility favors
 * Breakout, ranging markets favor none of them strongly.
 */
function scoreMarketRegime(strategyId: string, direction: MarketBias, regime: MarketRegime): number {
  const trendingMatchesDirection =
    (regime === "TRENDING_BULLISH" && direction === "BULLISH") ||
    (regime === "TRENDING_BEARISH" && direction === "BEARISH");

  switch (strategyId) {
    case "breakout":
    case "orb-15m":
    case "orb-30m":
    case "atr-volatility":
      // Volatility-breakout strategies: a genuine range expansion is most meaningful in a genuinely volatile market.
      if (regime === "HIGH_VOLATILITY") return WEIGHTS.marketRegime;
      if (regime === "TRENDING_BULLISH" || regime === "TRENDING_BEARISH") return 7;
      if (regime === "RANGING") return 3;
      return 5;

    case "support-resistance":
      // The inverse of a breakout strategy: a level rejection is most meaningful in a genuinely ranging market.
      if (regime === "RANGING") return WEIGHTS.marketRegime;
      if (regime === "HIGH_VOLATILITY") return 3;
      if (regime === "TRENDING_BULLISH" || regime === "TRENDING_BEARISH") return 4;
      return 5;

    case "trend-following":
    case "ema-pullback":
    case "rsi-momentum":
    case "macd-momentum":
    default:
      // Trend/momentum strategies: rely on an established trend in the same direction.
      if (trendingMatchesDirection) return WEIGHTS.marketRegime;
      if (regime === "RANGING") return 2;
      if (regime === "HIGH_VOLATILITY") return 4;
      return 5;
  }
}

function buildScoreBreakdown(
  result: StrategyResult,
  condition: MarketCondition,
  regime: MarketRegime,
  indicators: IndicatorResult[]
): SignalQualityBreakdown {
  const trendAlignment = scoreTrendAlignment(result.direction, condition);
  const momentum = scoreMomentum(result.direction, indicators);
  const volatility = scoreVolatility(condition);
  const entryQuality = scoreEntryQuality(result);
  const higherTimeframe = scoreHigherTimeframe(result.direction, condition);
  const marketRegime = scoreMarketRegime(result.id, result.direction, regime);

  return {
    trendAlignment,
    momentum,
    volatility,
    entryQuality,
    higherTimeframe,
    marketRegime,
    total: trendAlignment + momentum + volatility + entryQuality + higherTimeframe + marketRegime,
  };
}

function buildInvalidationReasons(result: StrategyResult): string[] {
  if (result.direction === "NEUTRAL") return [];
  const isBullish = result.direction === "BULLISH";

  switch (result.id) {
    case "trend-following":
      return [
        `Trend structure invalidated if EMA20 crosses back ${isBullish ? "below" : "above"} EMA50.`,
      ];
    case "breakout":
      return [`Invalidated if price closes back inside the prior breakout range.`];
    case "ema-pullback":
      return [
        `Invalidated if price closes back ${isBullish ? "below" : "above"} the EMA20 pullback level.`,
      ];
    case "orb-15m":
    case "orb-30m":
      return [`Invalidated if price closes back inside the opening range.`];
    case "rsi-momentum":
      return [
        `Invalidated if RSI14 crosses back ${isBullish ? "below" : "above"} the 50 midline.`,
      ];
    case "macd-momentum":
      return [`Invalidated if the MACD line crosses back ${isBullish ? "below" : "above"} its signal line.`];
    case "support-resistance":
      return [`Invalidated if price closes back through the tested support/resistance level.`];
    case "atr-volatility":
      return [`Invalidated if price closes back inside the pre-expansion range.`];
    default:
      return ["Invalidated if the underlying conditions that produced this direction no longer hold."];
  }
}

function determineState(
  result: StrategyResult,
  totalScore: number
): { state: StrategyEvaluationState; statusReason: string } {
  if (result.status !== "OK") {
    return { state: "NO_TRADE", statusReason: result.reasons[0] ?? "Insufficient data for this strategy." };
  }
  if (result.direction === "NEUTRAL") {
    return { state: "NO_TRADE", statusReason: "No directional setup currently meets this strategy's conditions." };
  }
  if (totalScore < ACTIONABLE_SCORE_THRESHOLD) {
    return {
      state: "NO_TRADE",
      statusReason: `Signal quality ${totalScore}/100 is below the ${ACTIONABLE_SCORE_THRESHOLD} actionable threshold.`,
    };
  }
  const mapped = biasToDirection(result.direction);
  if (mapped === "NEUTRAL") {
    // Unreachable given the NEUTRAL check above, but keeps this branch fully typed without a cast.
    return { state: "NO_TRADE", statusReason: "No directional setup currently meets this strategy's conditions." };
  }
  return { state: mapped, statusReason: "Conditions met." };
}

/**
 * Converts one strategy module's real StrategyResult (see
 * lib/strategies/*.ts) into a richer, explainable StrategyEvaluation —
 * never re-deriving direction independently, only adding quality
 * scoring, invalidation, and risk context on top of it.
 */
export function evaluateStrategy(
  result: StrategyResult,
  condition: MarketCondition,
  regime: MarketRegime,
  indicators: IndicatorResult[]
): StrategyEvaluation {
  const scoreBreakdown = buildScoreBreakdown(result, condition, regime, indicators);
  const { state, statusReason } = determineState(result, scoreBreakdown.total);
  const { level: riskLevel } = classifyRiskLevel(condition);

  return {
    strategyId: result.id,
    strategyName: result.strategy,
    direction: result.direction,
    state,
    score: scoreBreakdown.total,
    scoreBreakdown,
    timeframe: result.timeframe,
    reasons: result.reasons,
    invalidationReasons: state === "NO_TRADE" ? [] : buildInvalidationReasons(result),
    requiredConditions: result.conditions.filter((c) => !c.met).map((c) => c.detail),
    riskLevel,
    statusReason,
  };
}

export function evaluateStrategies(
  results: StrategyResult[],
  condition: MarketCondition,
  regime: MarketRegime,
  indicators: IndicatorResult[]
): StrategyEvaluation[] {
  return results.map((result) => evaluateStrategy(result, condition, regime, indicators));
}

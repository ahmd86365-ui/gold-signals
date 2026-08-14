import type {
  Candle,
  MarketBias,
  StrategyCondition,
  StrategyResult,
  Timeframe,
} from "@/types/trading";
import { calculateATR } from "../indicators.ts";
import { classifyMarketRegime } from "../marketRegime.ts";
import type { StrategyModule } from "./types.ts";

export const ATR_VOLATILITY_STRATEGY_ID = "atr-volatility";
export const ATR_VOLATILITY_MIN_CANDLES = 40;

const ATR_PERIOD = 14;
/** How many prior ATR14 readings form the "normal volatility" baseline a squeeze is measured against. */
const ATR_AVG_LOOKBACK = 10;
/** ATR must contract to below this fraction of its own recent average to count as a squeeze. */
const SQUEEZE_RATIO_THRESHOLD = 0.8;
/** A single candle's true range must exceed this multiple of the pre-expansion ATR14 to count as an expansion. */
const EXPANSION_MULTIPLE = 1.5;

function trueRange(current: Candle, previous: Candle): number {
  return Math.max(
    current.high - current.low,
    Math.abs(current.high - previous.close),
    Math.abs(current.low - previous.close)
  );
}

/**
 * ATR Volatility Expansion (demo strategy)
 *
 * Methodology (deterministic, no randomness):
 *   1. A "squeeze" is detected when ATR14 (as of the candle before the
 *      latest one) has contracted below SQUEEZE_RATIO_THRESHOLD of its own
 *      average over the ATR_AVG_LOOKBACK readings before that.
 *   2. An "expansion candle" is the latest candle's own true range
 *      exceeding EXPANSION_MULTIPLE times the pre-expansion ATR14 — a
 *      genuine breakout in range, not smoothed-away by the ATR average.
 *   3. Direction follows the expansion candle's own body (close vs open).
 *
 * A signal is only produced when a squeeze is immediately followed by a
 * directional expansion candle. This is a technical demonstration only,
 * not a profitable-strategy guarantee. The score reflects how strongly
 * the configured conditions align — it is not a probability of profit.
 */
export function runAtrVolatility(candles: Candle[], timeframe: Timeframe): StrategyResult {
  const timestamp = Date.now();
  const regime = classifyMarketRegime(candles);

  if (candles.length < ATR_VOLATILITY_MIN_CANDLES) {
    return {
      id: ATR_VOLATILITY_STRATEGY_ID,
      strategy: "ATR Volatility",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Insufficient market data for volatility-expansion analysis. Requires at least ${ATR_VOLATILITY_MIN_CANDLES} candles.`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const atrSeries = calculateATR(candles, ATR_PERIOD);
  const len = candles.length;
  const previousATR = atrSeries[len - 2] ?? null;
  const earlierAtrValues = atrSeries
    .slice(Math.max(0, len - 2 - ATR_AVG_LOOKBACK), len - 2)
    .filter((value): value is number => value !== null);

  if (previousATR === null || previousATR <= 0 || earlierAtrValues.length < ATR_AVG_LOOKBACK) {
    return {
      id: ATR_VOLATILITY_STRATEGY_ID,
      strategy: "ATR Volatility",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: ["Insufficient market data for volatility-expansion analysis."],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const avgEarlierATR = earlierAtrValues.reduce((sum, value) => sum + value, 0) / earlierAtrValues.length;
  const latest = candles[len - 1];
  const previous = candles[len - 2];
  const latestTR = trueRange(latest, previous);

  const squeeze = avgEarlierATR > 0 && previousATR < avgEarlierATR * SQUEEZE_RATIO_THRESHOLD;
  const expansionCandle = latestTR > previousATR * EXPANSION_MULTIPLE;
  const bullishBody = latest.close > latest.open;
  const bearishBody = latest.close < latest.open;

  const isBullish = squeeze && expansionCandle && bullishBody;
  const isBearish = squeeze && expansionCandle && bearishBody;

  const direction: MarketBias = isBullish ? "BULLISH" : isBearish ? "BEARISH" : "NEUTRAL";

  const conditions: StrategyCondition[] = [
    {
      label: "Volatility squeeze",
      met: squeeze,
      detail: squeeze
        ? `ATR14 (${previousATR.toFixed(2)}) had contracted below ${SQUEEZE_RATIO_THRESHOLD * 100}% of its ${ATR_AVG_LOOKBACK}-reading average (${avgEarlierATR.toFixed(2)}).`
        : `ATR14 (${previousATR.toFixed(2)}) is not contracted relative to its ${ATR_AVG_LOOKBACK}-reading average (${avgEarlierATR.toFixed(2)}).`,
    },
    {
      label: "Expansion candle",
      met: expansionCandle,
      detail: expansionCandle
        ? `Latest true range (${latestTR.toFixed(2)}) exceeds ${EXPANSION_MULTIPLE}x the pre-expansion ATR14 (${previousATR.toFixed(2)}).`
        : `Latest true range (${latestTR.toFixed(2)}) does not exceed ${EXPANSION_MULTIPLE}x the pre-expansion ATR14 (${previousATR.toFixed(2)}).`,
    },
    {
      label: "Directional candle body",
      met: isBullish ? bullishBody : isBearish ? bearishBody : false,
      detail: bullishBody
        ? "Expansion candle closed above its open (bullish body)."
        : bearishBody
          ? "Expansion candle closed below its open (bearish body)."
          : "Expansion candle closed at its open — no clear direction.",
    },
  ];

  const reasons: string[] = conditions.map((condition) => condition.detail);
  if (direction === "NEUTRAL") {
    reasons.push("No confirmed volatility-squeeze expansion right now.");
  }

  // Internal alignment score (0-100): reaching a direction already
  // requires all 3 conditions, so the score reflects how far the
  // expansion candle exceeded the threshold and how tight the preceding
  // squeeze was. Not a probability of profit.
  let score = 0;
  if (direction !== "NEUTRAL") {
    const expansionRatio = latestTR / previousATR;
    const expansionBonus = Math.max(0, Math.min(25, Math.round((expansionRatio - EXPANSION_MULTIPLE) * 20)));
    const squeezeRatio = previousATR / avgEarlierATR;
    const squeezeBonus = Math.max(0, Math.min(15, Math.round((SQUEEZE_RATIO_THRESHOLD - squeezeRatio) * 75)));
    score = Math.min(100, 60 + expansionBonus + squeezeBonus);
  }

  return {
    id: ATR_VOLATILITY_STRATEGY_ID,
    strategy: "ATR Volatility",
    direction,
    score,
    timeframe,
    reasons,
    conditions,
    marketRegime: regime.regime,
    status: "OK",
    timestamp,
  };
}

export const atrVolatilityStrategy: StrategyModule = {
  id: ATR_VOLATILITY_STRATEGY_ID,
  name: "ATR Volatility",
  description: "Detects a volatility squeeze followed by a directional expansion candle.",
  status: "ACTIVE",
  run: runAtrVolatility,
};

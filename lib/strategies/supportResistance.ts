import type {
  Candle,
  MarketBias,
  StrategyCondition,
  StrategyResult,
  Timeframe,
} from "@/types/trading";
import { classifyMarketRegime } from "../marketRegime.ts";
import type { StrategyModule } from "./types.ts";

export const SUPPORT_RESISTANCE_STRATEGY_ID = "support-resistance";

/** Candles used to establish the recent support/resistance range, excluding the latest (rejection) candle. */
export const SR_LOOKBACK_PERIOD = 20;
/** % beyond the level a rejection close must clear (filters marginal closes). */
export const SR_BUFFER_PCT = 0.05;
export const SR_MIN_CANDLES = SR_LOOKBACK_PERIOD + 5;

/**
 * Support/Resistance (demo strategy)
 *
 * The inverse thesis of strategies/breakout.ts: instead of trading a
 * confirmed close BEYOND a level, this fades a wick that TESTS a level
 * and gets rejected back inside the range — a classic bounce/rejection
 * read, most meaningful in a ranging market.
 *
 * Methodology (deterministic, no randomness):
 *   1. Take the SR_LOOKBACK_PERIOD candles immediately before the latest
 *      one as the recent range; the highest high is resistance, the
 *      lowest low is support.
 *   2. The latest candle's wick must reach the level (low at/below
 *      support, or high at/above resistance) — a genuine test.
 *   3. The latest candle must close back inside the range, beyond a small
 *      SR_BUFFER_PCT, and in the rejection's direction (a bullish body off
 *      support, a bearish body off resistance) — a real rejection, not
 *      just a random wick.
 *
 * This is a technical demonstration only, not a profitable-strategy
 * guarantee. The score reflects how strongly the configured conditions
 * align — it is not a probability of profit.
 */
export function runSupportResistance(candles: Candle[], timeframe: Timeframe): StrategyResult {
  const timestamp = Date.now();
  const regime = classifyMarketRegime(candles);

  if (candles.length < SR_MIN_CANDLES) {
    return {
      id: SUPPORT_RESISTANCE_STRATEGY_ID,
      strategy: "Support/Resistance",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Insufficient market data for support/resistance analysis. Requires at least ${SR_MIN_CANDLES} candles.`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const latest = candles[candles.length - 1];
  const lookbackWindow = candles.slice(-(SR_LOOKBACK_PERIOD + 1), -1);

  const resistance = Math.max(...lookbackWindow.map((candle) => candle.high));
  const support = Math.min(...lookbackWindow.map((candle) => candle.low));

  const touchedSupport = latest.low <= support;
  const touchedResistance = latest.high >= resistance;

  const closedAboveSupport = latest.close > support * (1 + SR_BUFFER_PCT / 100);
  const closedBelowResistance = latest.close < resistance * (1 - SR_BUFFER_PCT / 100);

  const bullishCandle = latest.close > latest.open;
  const bearishCandle = latest.close < latest.open;

  const isBullish = touchedSupport && closedAboveSupport && bullishCandle;
  const isBearish = touchedResistance && closedBelowResistance && bearishCandle;

  const direction: MarketBias = isBullish ? "BULLISH" : isBearish ? "BEARISH" : "NEUTRAL";

  const conditions: StrategyCondition[] = [
    {
      label: "Support/resistance level identified",
      met: true,
      detail: `Recent ${SR_LOOKBACK_PERIOD}-candle range: support ${support.toFixed(2)}, resistance ${resistance.toFixed(2)}.`,
    },
    {
      label: "Level tested by a wick",
      met: isBullish ? touchedSupport : isBearish ? touchedResistance : touchedSupport || touchedResistance,
      detail:
        touchedSupport && touchedResistance
          ? "Latest candle's wick tested both support and resistance."
          : touchedSupport
            ? `Latest candle's low (${latest.low.toFixed(2)}) tested support (${support.toFixed(2)}).`
            : touchedResistance
              ? `Latest candle's high (${latest.high.toFixed(2)}) tested resistance (${resistance.toFixed(2)}).`
              : "Latest candle's wick did not reach support or resistance.",
    },
    {
      label: "Rejection close back inside range",
      met: isBullish || isBearish,
      detail: isBullish
        ? `Latest candle closed back above support (${latest.close.toFixed(2)} > ${support.toFixed(2)}) with a bullish body.`
        : isBearish
          ? `Latest candle closed back below resistance (${latest.close.toFixed(2)} < ${resistance.toFixed(2)}) with a bearish body.`
          : "No confirmed rejection close back inside the range yet.",
    },
  ];

  const reasons: string[] = conditions.map((condition) => condition.detail);
  if (direction === "NEUTRAL") {
    reasons.push("No confirmed support/resistance rejection right now.");
  }

  // Internal alignment score (0-100): reaching a direction already
  // requires all 3 conditions, so the score reflects how decisive the
  // rejection candle's body is relative to its full range. Not a
  // probability of profit.
  let score = 0;
  if (direction !== "NEUTRAL") {
    const bodyRange = Math.abs(latest.close - latest.open);
    const candleRange = latest.high - latest.low || 1;
    const bodyStrengthPct = (bodyRange / candleRange) * 100;
    score = Math.min(100, 60 + Math.round(bodyStrengthPct * 0.4));
  }

  return {
    id: SUPPORT_RESISTANCE_STRATEGY_ID,
    strategy: "Support/Resistance",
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

export const supportResistanceStrategy: StrategyModule = {
  id: SUPPORT_RESISTANCE_STRATEGY_ID,
  name: "Support/Resistance",
  description: `Fades a wick that tests the ${SR_LOOKBACK_PERIOD}-candle support/resistance range and closes back inside it.`,
  status: "ACTIVE",
  run: runSupportResistance,
};

import type {
  Candle,
  MarketBias,
  StrategyCondition,
  StrategyResult,
  Timeframe,
} from "@/types/trading";
import { calculateMACD, lastValue } from "../indicators.ts";
import { classifyMarketRegime } from "../marketRegime.ts";
import type { StrategyModule } from "./types.ts";

export const MACD_MOMENTUM_STRATEGY_ID = "macd-momentum";
export const MACD_MOMENTUM_MIN_CANDLES = 60;
/** MACD line must clear this % of price to count — filters noise-level crosses on a near-flat market (MACD near zero crosses its near-zero signal line constantly on pure noise). */
export const MACD_MIN_LINE_PCT = 0.02;

/**
 * MACD Momentum (demo strategy)
 *
 * Methodology (deterministic, no randomness), standard MACD(12,26,9):
 *   1. Detect a fresh crossover of the MACD line through its signal line
 *      (the prior reading was on the opposite side) — a momentum SHIFT,
 *      not just a static "MACD above/below signal" read.
 *   2. Require the histogram (MACD minus signal) to be growing in the
 *      cross's direction versus the prior reading — momentum building,
 *      not immediately fading.
 *   3. Require the MACD line itself to be on the matching side of the
 *      zero line AND to clear MACD_MIN_LINE_PCT of price — a
 *      trend-confirming cross with real magnitude, not a jittery
 *      near-zero wiggle that a flat market produces constantly.
 *
 * A signal is only produced when all conditions hold. This is a
 * technical demonstration only. The score reflects how strongly the
 * configured conditions align — it is not a probability of profit.
 */
export function runMacdMomentum(candles: Candle[], timeframe: Timeframe): StrategyResult {
  const timestamp = Date.now();
  const regime = classifyMarketRegime(candles);

  if (candles.length < MACD_MOMENTUM_MIN_CANDLES) {
    return {
      id: MACD_MOMENTUM_STRATEGY_ID,
      strategy: "MACD Momentum",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Insufficient market data for MACD momentum analysis. Requires at least ${MACD_MOMENTUM_MIN_CANDLES} candles.`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const closes = candles.map((candle) => candle.close);
  const { macd, signal, histogram } = calculateMACD(closes);

  const currentMACD = lastValue(macd);
  const currentSignal = lastValue(signal);
  const currentHistogram = lastValue(histogram);
  const previousMACD = macd[macd.length - 2] ?? null;
  const previousSignal = signal[signal.length - 2] ?? null;
  const previousHistogram = histogram[histogram.length - 2] ?? null;

  if (
    currentMACD === null ||
    currentSignal === null ||
    currentHistogram === null ||
    previousMACD === null ||
    previousSignal === null ||
    previousHistogram === null
  ) {
    return {
      id: MACD_MOMENTUM_STRATEGY_ID,
      strategy: "MACD Momentum",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: ["Insufficient market data for MACD momentum analysis."],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const lastClose = closes[closes.length - 1];
  const minLineMagnitude = lastClose * (MACD_MIN_LINE_PCT / 100);

  const bullishCross = previousMACD <= previousSignal && currentMACD > currentSignal;
  const bearishCross = previousMACD >= previousSignal && currentMACD < currentSignal;
  const histogramAcceleratingBullish = currentHistogram > previousHistogram;
  const histogramAcceleratingBearish = currentHistogram < previousHistogram;
  const macdAboveZero = currentMACD > minLineMagnitude;
  const macdBelowZero = currentMACD < -minLineMagnitude;

  const isBullish = bullishCross && histogramAcceleratingBullish && macdAboveZero;
  const isBearish = bearishCross && histogramAcceleratingBearish && macdBelowZero;

  const direction: MarketBias = isBullish ? "BULLISH" : isBearish ? "BEARISH" : "NEUTRAL";

  const conditions: StrategyCondition[] = [
    {
      label: "MACD crosses signal line",
      met: isBullish ? bullishCross : isBearish ? bearishCross : false,
      detail: `MACD (${currentMACD.toFixed(3)}) is ${currentMACD > currentSignal ? "above" : "below"} its signal line (${currentSignal.toFixed(3)})${
        bullishCross ? ", a fresh bullish cross" : bearishCross ? ", a fresh bearish cross" : ""
      }.`,
    },
    {
      label: "Histogram accelerating",
      met: isBullish ? histogramAcceleratingBullish : isBearish ? histogramAcceleratingBearish : false,
      detail: `Histogram moved from ${previousHistogram.toFixed(3)} to ${currentHistogram.toFixed(3)}.`,
    },
    {
      label: "MACD line vs zero, with real magnitude",
      met: isBullish ? macdAboveZero : isBearish ? macdBelowZero : false,
      detail: `MACD line (${currentMACD.toFixed(3)}) is ${
        macdAboveZero ? "above" : macdBelowZero ? "below" : "too close to"
      } zero to clear ${MACD_MIN_LINE_PCT}% of price (±${minLineMagnitude.toFixed(3)}).`,
    },
  ];

  const reasons: string[] = conditions.map((condition) => condition.detail);
  if (direction === "NEUTRAL") {
    reasons.push("No fresh, zero-line-confirmed MACD crossover right now.");
  }

  // Internal alignment score (0-100): reaching a direction already
  // requires all 3 conditions, so the score reflects the histogram's
  // magnitude relative to the MACD line — a proxy for how decisive the
  // crossover is. Not a probability of profit.
  let score = 0;
  if (direction !== "NEUTRAL") {
    const macdMagnitude = Math.abs(currentMACD) || 1;
    const histogramRatio = Math.min(1, Math.abs(currentHistogram) / macdMagnitude);
    score = Math.min(100, 65 + Math.round(histogramRatio * 35));
  }

  return {
    id: MACD_MOMENTUM_STRATEGY_ID,
    strategy: "MACD Momentum",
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

export const macdMomentumStrategy: StrategyModule = {
  id: MACD_MOMENTUM_STRATEGY_ID,
  name: "MACD Momentum",
  description: "Detects a fresh, zero-line-confirmed MACD(12,26,9) crossover with accelerating histogram.",
  status: "ACTIVE",
  run: runMacdMomentum,
};

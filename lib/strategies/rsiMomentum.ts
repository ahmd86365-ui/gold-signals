import type {
  Candle,
  MarketBias,
  StrategyCondition,
  StrategyResult,
  Timeframe,
} from "@/types/trading";
import { calculateEMA, calculateRSI, lastValue } from "../indicators.ts";
import { classifyMarketRegime } from "../marketRegime.ts";
import type { StrategyModule } from "./types.ts";

export const RSI_MOMENTUM_STRATEGY_ID = "rsi-momentum";
export const RSI_MOMENTUM_MIN_CANDLES = 60;

const RSI_PERIOD = 14;
const TREND_EMA_PERIOD = 50;
const RSI_MIDLINE = 50;
/** RSI must clear the midline by this many points to count as a cross, filtering boundary noise. */
const RSI_CROSS_BUFFER = 3;
/** A cross into already-overbought/oversold territory is exhaustion, not fresh momentum. */
const RSI_EXTREME_OVERBOUGHT = 70;
const RSI_EXTREME_OVERSOLD = 30;

/**
 * RSI Momentum (demo strategy)
 *
 * Methodology (deterministic, no randomness):
 *   1. Detect a fresh RSI14 cross through the 50 midline (the prior reading
 *      was at or below/above 50, the current one clears it by
 *      RSI_CROSS_BUFFER points) — a momentum SHIFT, not just a static
 *      "RSI is above/below 50" read.
 *   2. Require the cross to land short of overbought/oversold territory,
 *      so this is fresh momentum, not an already-exhausted extreme.
 *   3. Confirm with price vs EMA50 — the broader trend must agree.
 *
 * A signal is only produced when all three conditions hold. This is a
 * technical demonstration only. The score reflects how strongly the
 * configured conditions align — it is not a probability of profit.
 */
export function runRsiMomentum(candles: Candle[], timeframe: Timeframe): StrategyResult {
  const timestamp = Date.now();
  const regime = classifyMarketRegime(candles);

  if (candles.length < RSI_MOMENTUM_MIN_CANDLES) {
    return {
      id: RSI_MOMENTUM_STRATEGY_ID,
      strategy: "RSI Momentum",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Insufficient market data for RSI momentum analysis. Requires at least ${RSI_MOMENTUM_MIN_CANDLES} candles.`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const closes = candles.map((candle) => candle.close);
  const rsiSeries = calculateRSI(closes, RSI_PERIOD);
  const ema50 = lastValue(calculateEMA(closes, TREND_EMA_PERIOD));
  const currentRSI = lastValue(rsiSeries);
  const previousRSI = rsiSeries[rsiSeries.length - 2] ?? null;

  if (currentRSI === null || previousRSI === null || ema50 === null) {
    return {
      id: RSI_MOMENTUM_STRATEGY_ID,
      strategy: "RSI Momentum",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: ["Insufficient market data for RSI momentum analysis."],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const lastClose = closes[closes.length - 1];

  const bullishCross = previousRSI <= RSI_MIDLINE && currentRSI > RSI_MIDLINE + RSI_CROSS_BUFFER;
  const bearishCross = previousRSI >= RSI_MIDLINE && currentRSI < RSI_MIDLINE - RSI_CROSS_BUFFER;
  const freshBullish = currentRSI < RSI_EXTREME_OVERBOUGHT;
  const freshBearish = currentRSI > RSI_EXTREME_OVERSOLD;
  const trendBullish = lastClose > ema50;
  const trendBearish = lastClose < ema50;

  const isBullish = bullishCross && freshBullish && trendBullish;
  const isBearish = bearishCross && freshBearish && trendBearish;

  const direction: MarketBias = isBullish ? "BULLISH" : isBearish ? "BEARISH" : "NEUTRAL";

  const conditions: StrategyCondition[] = [
    {
      label: "RSI14 momentum cross",
      met: isBullish ? bullishCross : isBearish ? bearishCross : false,
      detail: `RSI14 moved from ${previousRSI.toFixed(1)} to ${currentRSI.toFixed(1)}${
        bullishCross ? ", crossing above" : bearishCross ? ", crossing below" : ", without clearing"
      } the ${RSI_MIDLINE} midline by ${RSI_CROSS_BUFFER} points.`,
    },
    {
      label: "Fresh momentum, not an extreme",
      met: isBullish ? freshBullish : isBearish ? freshBearish : false,
      detail:
        currentRSI >= RSI_EXTREME_OVERBOUGHT
          ? `RSI14 (${currentRSI.toFixed(1)}) is already overbought — momentum may be exhausted.`
          : currentRSI <= RSI_EXTREME_OVERSOLD
            ? `RSI14 (${currentRSI.toFixed(1)}) is already oversold — momentum may be exhausted.`
            : `RSI14 (${currentRSI.toFixed(1)}) is within tradeable range, not yet overbought or oversold.`,
    },
    {
      label: "Price vs EMA50 trend filter",
      met: isBullish ? trendBullish : isBearish ? trendBearish : false,
      detail: `Price (${lastClose.toFixed(2)}) is ${trendBullish ? "above" : "below"} EMA50 (${ema50.toFixed(2)}).`,
    },
  ];

  const reasons: string[] = conditions.map((condition) => condition.detail);
  if (direction === "NEUTRAL") {
    reasons.push("No fresh RSI14 momentum cross confirmed by trend right now.");
  }

  // Internal alignment score (0-100): reaching a direction already
  // requires all 3 conditions, so the score reflects how far RSI14 has
  // moved past the midline — a proxy for how decisive the momentum shift
  // is. Not a probability of profit.
  let score = 0;
  if (direction !== "NEUTRAL") {
    const distanceFromMid = Math.abs(currentRSI - RSI_MIDLINE);
    score = Math.min(100, 65 + Math.round(distanceFromMid * 0.7));
  }

  return {
    id: RSI_MOMENTUM_STRATEGY_ID,
    strategy: "RSI Momentum",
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

export const rsiMomentumStrategy: StrategyModule = {
  id: RSI_MOMENTUM_STRATEGY_ID,
  name: "RSI Momentum",
  description: "Detects a fresh RSI14 cross through 50, confirmed by the EMA50 trend filter.",
  status: "ACTIVE",
  run: runRsiMomentum,
};

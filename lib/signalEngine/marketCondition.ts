import type { Candle, Timeframe } from "@/types/trading";
import { calculateADX, calculateATR, calculateEMA, lastValue } from "../indicators.ts";
import type { MarketCondition, TimeframeCondition, TimeframeDirection } from "./types.ts";

/**
 * Multi-timeframe directional alignment + volatility/trend-strength
 * classification. Every timeframe is classified independently and
 * deterministically from its own candles — no percentages are invented,
 * only counts of how many available timeframes agree.
 */

/** Needs EMA200, so this mirrors the same floor used by strategies/trendFollowing.ts and marketRegime.ts. */
export const TIMEFRAME_MIN_CANDLES = 200;

/** Roughly double the "merely high" threshold — an outright NO_TRADE guard, not just a lower score. */
export const ATR_EXTREME_VOLATILITY_THRESHOLD_PCT = 2.2;
const ATR_HIGH_VOLATILITY_THRESHOLD_PCT = 1.1;
const ATR_LOW_VOLATILITY_THRESHOLD_PCT = 0.35;
const ADX_STRONG_TREND_THRESHOLD = 25;
const ADX_WEAK_TREND_THRESHOLD = 20;

function classifyTimeframeDirection(
  candles: Candle[] | undefined,
  timeframe: Timeframe
): TimeframeCondition {
  if (!candles || candles.length === 0) {
    return { timeframe, direction: "UNAVAILABLE", reason: `No ${timeframe} candle data available.` };
  }
  if (candles.length < TIMEFRAME_MIN_CANDLES) {
    return {
      timeframe,
      direction: "UNAVAILABLE",
      reason: `Only ${candles.length} ${timeframe} candles available; ${TIMEFRAME_MIN_CANDLES} needed for a reliable EMA200 read.`,
    };
  }

  const closes = candles.map((candle) => candle.close);
  const ema20 = lastValue(calculateEMA(closes, 20));
  const ema50 = lastValue(calculateEMA(closes, 50));
  const ema200 = lastValue(calculateEMA(closes, 200));

  if (ema20 === null || ema50 === null || ema200 === null) {
    return { timeframe, direction: "UNAVAILABLE", reason: `Could not compute EMA structure for ${timeframe}.` };
  }

  if (ema20 > ema50 && ema50 > ema200) {
    return { timeframe, direction: "BULLISH", reason: `${timeframe}: EMA20 > EMA50 > EMA200.` };
  }
  if (ema20 < ema50 && ema50 < ema200) {
    return { timeframe, direction: "BEARISH", reason: `${timeframe}: EMA20 < EMA50 < EMA200.` };
  }
  return { timeframe, direction: "NEUTRAL", reason: `${timeframe}: EMA20/EMA50/EMA200 not fully aligned.` };
}

function classifyVolatility(candles: Candle[]): Pick<MarketCondition, "volatility" | "volatilityReason"> {
  const atr = lastValue(calculateATR(candles, 14));
  const price = candles[candles.length - 1]?.close ?? 0;

  if (atr === null || price <= 0) {
    return { volatility: "NORMAL", volatilityReason: "ATR14 unavailable; volatility treated as normal by default." };
  }

  const atrPct = (atr / price) * 100;
  if (atrPct >= ATR_EXTREME_VOLATILITY_THRESHOLD_PCT) {
    return {
      volatility: "EXTREME",
      volatilityReason: `ATR14 is ${atrPct.toFixed(2)}% of price, at or above the ${ATR_EXTREME_VOLATILITY_THRESHOLD_PCT}% abnormal-volatility threshold.`,
    };
  }
  if (atrPct >= ATR_HIGH_VOLATILITY_THRESHOLD_PCT) {
    return {
      volatility: "HIGH",
      volatilityReason: `ATR14 is ${atrPct.toFixed(2)}% of price, at or above the ${ATR_HIGH_VOLATILITY_THRESHOLD_PCT}% high-volatility threshold.`,
    };
  }
  if (atrPct <= ATR_LOW_VOLATILITY_THRESHOLD_PCT) {
    return {
      volatility: "LOW",
      volatilityReason: `ATR14 is ${atrPct.toFixed(2)}% of price, at or below the ${ATR_LOW_VOLATILITY_THRESHOLD_PCT}% low-volatility threshold.`,
    };
  }
  return {
    volatility: "NORMAL",
    volatilityReason: `ATR14 is ${atrPct.toFixed(2)}% of price, within the normal range.`,
  };
}

function classifyTrendStrength(candles: Candle[]): Pick<MarketCondition, "trendStrength" | "trendStrengthReason"> {
  const adxValue = lastValue(calculateADX(candles, 14).adx);

  if (adxValue === null) {
    return { trendStrength: "WEAK", trendStrengthReason: "ADX14 unavailable; trend strength treated as weak by default." };
  }
  if (adxValue >= ADX_STRONG_TREND_THRESHOLD) {
    return {
      trendStrength: "STRONG",
      trendStrengthReason: `ADX14 is ${adxValue.toFixed(1)}, at or above ${ADX_STRONG_TREND_THRESHOLD} (strong trend).`,
    };
  }
  if (adxValue < ADX_WEAK_TREND_THRESHOLD) {
    return {
      trendStrength: "WEAK",
      trendStrengthReason: `ADX14 is ${adxValue.toFixed(1)}, below ${ADX_WEAK_TREND_THRESHOLD} (weak or no trend).`,
    };
  }
  return {
    trendStrength: "MODERATE",
    trendStrengthReason: `ADX14 is ${adxValue.toFixed(1)}, between ${ADX_WEAK_TREND_THRESHOLD} and ${ADX_STRONG_TREND_THRESHOLD} (moderate trend).`,
  };
}

/**
 * Classifies every requested timeframe independently, then summarizes how
 * many of the AVAILABLE ones agree on a direction. Volatility and trend
 * strength are read from `primaryCandles` (the strategy engine's working
 * timeframe), since those are single-timeframe volatility/momentum reads,
 * not cross-timeframe alignment.
 */
export function analyzeMarketCondition(
  candlesByTimeframe: Partial<Record<Timeframe, Candle[]>>,
  timeframes: Timeframe[],
  primaryCandles: Candle[]
): MarketCondition {
  const timeframeConditions = timeframes.map((timeframe) =>
    classifyTimeframeDirection(candlesByTimeframe[timeframe], timeframe)
  );

  const available = timeframeConditions.filter((c) => c.direction !== "UNAVAILABLE");
  const unavailableTimeframes = timeframeConditions
    .filter((c) => c.direction === "UNAVAILABLE")
    .map((c) => c.timeframe);

  const bullishCount = available.filter((c) => c.direction === "BULLISH").length;
  const bearishCount = available.filter((c) => c.direction === "BEARISH").length;
  const neutralCount = available.length - bullishCount - bearishCount;

  let dominant: TimeframeDirection = "NEUTRAL";
  let aligned = neutralCount;
  if (available.length > 0) {
    if (bullishCount > bearishCount && bullishCount > neutralCount) {
      dominant = "BULLISH";
      aligned = bullishCount;
    } else if (bearishCount > bullishCount && bearishCount > neutralCount) {
      dominant = "BEARISH";
      aligned = bearishCount;
    }
  } else {
    dominant = "UNAVAILABLE";
    aligned = 0;
  }

  const volatility = classifyVolatility(primaryCandles);
  const trendStrength = classifyTrendStrength(primaryCandles);

  return {
    timeframes: timeframeConditions,
    unavailableTimeframes,
    aligned,
    total: available.length,
    dominant,
    ...volatility,
    ...trendStrength,
  };
}

import type { Candle, MarketBias, MarketRegime } from "@/types/trading";
import { calculateEMA, lastValue } from "./indicators.ts";

/**
 * Deterministic, explainable market-regime classification based on demo
 * technical data only. This is NOT a sophisticated AI market-regime model.
 *
 * Priority order (first match wins):
 *   1. HIGH_VOLATILITY — recent candle ranges are unusually wide.
 *   2. TRENDING_BULLISH / TRENDING_BEARISH — EMA20 vs EMA200 spread exceeds
 *      the trending threshold.
 *   3. RANGING — price has stayed within a tight recent range.
 *   4. NEUTRAL — no condition is clearly dominant.
 */
export const REGIME_LOOKBACK = 20;
export const REGIME_MIN_CANDLES = 200;
export const REGIME_HIGH_VOLATILITY_THRESHOLD_PCT = 1.1;
export const REGIME_TREND_SPREAD_THRESHOLD_PCT = 0.5;
export const REGIME_RANGING_THRESHOLD_PCT = 1.5;

export interface MarketRegimeResult {
  regime: MarketRegime;
  reasons: string[];
}

export function classifyMarketRegime(candles: Candle[]): MarketRegimeResult {
  if (candles.length < REGIME_MIN_CANDLES) {
    return {
      regime: "NEUTRAL",
      reasons: ["Insufficient market data to classify the market regime."],
    };
  }

  const window = candles.slice(-REGIME_LOOKBACK);
  const lastClose = candles[candles.length - 1].close;

  const avgRangePct =
    (window.reduce((sum, candle) => sum + (candle.high - candle.low), 0) /
      window.length /
      lastClose) *
    100;

  if (avgRangePct >= REGIME_HIGH_VOLATILITY_THRESHOLD_PCT) {
    return {
      regime: "HIGH_VOLATILITY",
      reasons: [
        `Average candle range over the last ${REGIME_LOOKBACK} candles is ${avgRangePct.toFixed(2)}% of price, at or above the ${REGIME_HIGH_VOLATILITY_THRESHOLD_PCT}% high-volatility threshold.`,
      ],
    };
  }

  const closes = candles.map((candle) => candle.close);
  const ema20 = lastValue(calculateEMA(closes, 20));
  const ema200 = lastValue(calculateEMA(closes, 200));

  if (ema20 !== null && ema200 !== null) {
    const spreadPct = ((ema20 - ema200) / ema200) * 100;

    if (spreadPct >= REGIME_TREND_SPREAD_THRESHOLD_PCT) {
      return {
        regime: "TRENDING_BULLISH",
        reasons: [
          `EMA20 is ${spreadPct.toFixed(2)}% above EMA200, at or above the ${REGIME_TREND_SPREAD_THRESHOLD_PCT}% trending threshold.`,
        ],
      };
    }

    if (spreadPct <= -REGIME_TREND_SPREAD_THRESHOLD_PCT) {
      return {
        regime: "TRENDING_BEARISH",
        reasons: [
          `EMA20 is ${Math.abs(spreadPct).toFixed(2)}% below EMA200, at or above the ${REGIME_TREND_SPREAD_THRESHOLD_PCT}% trending threshold.`,
        ],
      };
    }
  }

  const rangeHigh = Math.max(...window.map((candle) => candle.high));
  const rangeLow = Math.min(...window.map((candle) => candle.low));
  const rangePct = ((rangeHigh - rangeLow) / lastClose) * 100;

  if (rangePct <= REGIME_RANGING_THRESHOLD_PCT) {
    return {
      regime: "RANGING",
      reasons: [
        `Price has stayed within a ${rangePct.toFixed(2)}% range over the last ${REGIME_LOOKBACK} candles, at or below the ${REGIME_RANGING_THRESHOLD_PCT}% ranging threshold.`,
      ],
    };
  }

  return {
    regime: "NEUTRAL",
    reasons: [
      "No single regime condition (trend, range, or high volatility) is clearly dominant.",
    ],
  };
}

/** Simplified directional bias for the top-level dashboard badge. */
export function regimeToMarketBias(regime: MarketRegime): MarketBias {
  if (regime === "TRENDING_BULLISH") return "BULLISH";
  if (regime === "TRENDING_BEARISH") return "BEARISH";
  return "NEUTRAL";
}

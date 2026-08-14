import type { Candle } from "@/types/trading";
import { calculateATR, lastValue } from "../indicators.ts";
import type { MarketCondition, RiskAssessment, RiskLevel } from "./types.ts";

/**
 * ATR-based trade levels — the same 1.5x/2.5x risk-multiple structure
 * already established by lib/demo/demoSignal.ts and
 * lib/backtest/engine.ts's computeTradeLevels(), but with a real ATR14
 * reading as the volatility proxy instead of a raw average high-low
 * range. Never a fixed percentage of price.
 */
const STOP_ATR_MULTIPLE = 1.5;
const TP1_RISK_MULTIPLE = 1.5;
const TP2_RISK_MULTIPLE = 2.5;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function classifyRiskLevel(condition: Pick<MarketCondition, "volatility" | "trendStrength">): {
  level: RiskLevel;
  reasons: string[];
} {
  if (condition.volatility === "EXTREME" || condition.volatility === "HIGH") {
    return { level: "HIGH", reasons: ["Volatility is elevated (ATR14 above the high-volatility threshold)."] };
  }
  if (condition.volatility === "LOW" && condition.trendStrength === "STRONG") {
    return { level: "LOW", reasons: ["Volatility is low and the trend is strong."] };
  }
  if (condition.trendStrength === "WEAK") {
    return { level: "MEDIUM", reasons: ["Trend strength is weak (ADX14 below the trending threshold)."] };
  }
  return { level: "MEDIUM", reasons: ["Volatility and trend strength are within normal ranges."] };
}

/**
 * Computes ATR-based entry/stop-loss/take-profit levels for an
 * actionable BUY/SELL direction. Returns all-null levels for a
 * NO_TRADE/NEUTRAL direction or when ATR can't be computed — never a
 * fabricated fallback price.
 */
export function computeRiskAssessment(
  candles: Candle[],
  direction: "BUY" | "SELL" | "NEUTRAL",
  condition: Pick<MarketCondition, "volatility" | "trendStrength">
): RiskAssessment {
  const { level, reasons } = classifyRiskLevel(condition);

  if (direction === "NEUTRAL" || candles.length === 0) {
    return { level, reasons, entry: null, stopLoss: null, takeProfit1: null, takeProfit2: null, atr: null };
  }

  const atr = lastValue(calculateATR(candles, 14));
  if (atr === null || atr <= 0) {
    return {
      level,
      reasons: [...reasons, "ATR14 unavailable — no trade levels calculated."],
      entry: null,
      stopLoss: null,
      takeProfit1: null,
      takeProfit2: null,
      atr: null,
    };
  }

  const entry = candles[candles.length - 1].close;
  const stopDistance = atr * STOP_ATR_MULTIPLE;
  const sign = direction === "BUY" ? 1 : -1;

  return {
    level,
    reasons,
    entry: round2(entry),
    stopLoss: round2(entry - sign * stopDistance),
    takeProfit1: round2(entry + sign * stopDistance * TP1_RISK_MULTIPLE),
    takeProfit2: round2(entry + sign * stopDistance * TP2_RISK_MULTIPLE),
    atr: round2(atr),
  };
}

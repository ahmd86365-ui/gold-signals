import type {
  Candle,
  MarketBias,
  StrategyCondition,
  StrategyResult,
  Timeframe,
} from "@/types/trading";
import { calculateEMA, lastValue } from "@/lib/indicators";
import { classifyMarketRegime } from "@/lib/marketRegime";
import type { StrategyModule } from "@/lib/strategies/types";

export const TREND_FOLLOWING_STRATEGY_ID = "trend-following";
export const TREND_FOLLOWING_MIN_CANDLES = 200;

const EMA_SHORT = 20;
const EMA_MID = 50;
const EMA_LONG = 200;

/**
 * Trend Following (demo strategy)
 *
 * BULLISH -> EMA20 > EMA50 > EMA200
 * BEARISH -> EMA20 < EMA50 < EMA200
 * otherwise NEUTRAL
 *
 * This is a technical demonstration only, not a profitable-strategy
 * guarantee. The score reflects how strongly the configured EMA
 * conditions align — it is not a probability of profit.
 */
export function runTrendFollowing(
  candles: Candle[],
  timeframe: Timeframe
): StrategyResult {
  const timestamp = Date.now();
  const regime = classifyMarketRegime(candles);

  if (candles.length < TREND_FOLLOWING_MIN_CANDLES) {
    return {
      id: TREND_FOLLOWING_STRATEGY_ID,
      strategy: "Trend Following",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Insufficient market data for trend analysis. Requires at least ${TREND_FOLLOWING_MIN_CANDLES} candles.`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const closes = candles.map((candle) => candle.close);
  const ema20 = lastValue(calculateEMA(closes, EMA_SHORT));
  const ema50 = lastValue(calculateEMA(closes, EMA_MID));
  const ema200 = lastValue(calculateEMA(closes, EMA_LONG));

  if (ema20 === null || ema50 === null || ema200 === null) {
    return {
      id: TREND_FOLLOWING_STRATEGY_ID,
      strategy: "Trend Following",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: ["Insufficient market data for trend analysis."],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const lastClose = closes[closes.length - 1];

  const shortAboveMid = ema20 > ema50;
  const midAboveLong = ema50 > ema200;
  const priceAboveShort = lastClose > ema20;

  const isBullish = shortAboveMid && midAboveLong;
  const isBearish = !shortAboveMid && !midAboveLong;

  const direction: MarketBias = isBullish
    ? "BULLISH"
    : isBearish
      ? "BEARISH"
      : "NEUTRAL";

  const conditions: StrategyCondition[] = [
    {
      label: "EMA20 vs EMA50",
      met: isBullish ? shortAboveMid : isBearish ? !shortAboveMid : false,
      detail: `EMA20 (${ema20.toFixed(2)}) is ${shortAboveMid ? "above" : "below"} EMA50 (${ema50.toFixed(2)}).`,
    },
    {
      label: "EMA50 vs EMA200",
      met: isBullish ? midAboveLong : isBearish ? !midAboveLong : false,
      detail: `EMA50 (${ema50.toFixed(2)}) is ${midAboveLong ? "above" : "below"} EMA200 (${ema200.toFixed(2)}).`,
    },
    {
      label: "Price vs EMA20",
      met: isBullish ? priceAboveShort : isBearish ? !priceAboveShort : false,
      detail: `Price (${lastClose.toFixed(2)}) is ${priceAboveShort ? "above" : "below"} EMA20 (${ema20.toFixed(2)}).`,
    },
  ];

  const reasons: string[] = conditions.map((condition) => condition.detail);

  if (direction === "NEUTRAL") {
    reasons.push(
      "EMA20, EMA50 and EMA200 are not fully aligned in the same direction."
    );
  }

  // Internal alignment score (0-100): each of the 3 EMA conditions that
  // agrees with the resulting bias contributes 30 points, plus up to 10
  // bonus points for the EMA20-to-EMA200 spread strength. This is not a
  // probability of profit.
  let score = 0;
  if (direction !== "NEUTRAL") {
    const bullishBias = direction === "BULLISH";
    const conditionsMet = [
      shortAboveMid === bullishBias,
      midAboveLong === bullishBias,
      priceAboveShort === bullishBias,
    ].filter(Boolean).length;

    const spreadPct = Math.abs((ema20 - ema200) / ema200) * 100;
    const spreadBonus = Math.min(10, Math.round(spreadPct * 4));

    score = Math.min(100, conditionsMet * 30 + spreadBonus);
  }

  return {
    id: TREND_FOLLOWING_STRATEGY_ID,
    strategy: "Trend Following",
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

export const trendFollowingStrategy: StrategyModule = {
  id: TREND_FOLLOWING_STRATEGY_ID,
  name: "Trend Following",
  description: "Compares EMA20, EMA50 and EMA200 to determine market bias.",
  status: "ACTIVE",
  run: runTrendFollowing,
};

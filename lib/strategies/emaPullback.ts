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

export const EMA_PULLBACK_STRATEGY_ID = "ema-pullback";

/** EMA periods used to establish the overall directional trend. */
export const EMA_PULLBACK_TREND_MID = 50;
export const EMA_PULLBACK_TREND_LONG = 200;
/** EMA the pullback is measured against. */
export const EMA_PULLBACK_LEVEL_PERIOD = 20;
/** Candles searched for a pullback touch, excluding the latest confirmation candle. */
export const EMA_PULLBACK_LOOKBACK = 5;
/** % distance from EMA20 counted as a "touch". */
export const EMA_PULLBACK_TOLERANCE_PCT = 0.2;
export const EMA_PULLBACK_MIN_CANDLES = 200;

/**
 * EMA Pullback (demo strategy)
 *
 * Methodology (deterministic, no randomness):
 *   1. Establish the overall trend from EMA50 vs EMA200.
 *   2. Look across the last EMA_PULLBACK_LOOKBACK candles (excluding the
 *      latest) for a candle that touched or dipped within
 *      EMA_PULLBACK_TOLERANCE_PCT of EMA20 — a pullback toward the EMA.
 *   3. Require the latest candle to close back in the trend direction,
 *      beyond EMA20 — a resumption/confirmation candle.
 *
 * A signal is only produced when all three conditions hold; an incomplete
 * pullback or missing confirmation yields NEUTRAL. This is a technical
 * demonstration only. The score reflects how strongly the configured
 * conditions align — it is not a probability of profit.
 */
export function runEmaPullback(
  candles: Candle[],
  timeframe: Timeframe
): StrategyResult {
  const timestamp = Date.now();
  const regime = classifyMarketRegime(candles);

  if (candles.length < EMA_PULLBACK_MIN_CANDLES) {
    return {
      id: EMA_PULLBACK_STRATEGY_ID,
      strategy: "EMA Pullback",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Insufficient market data for EMA pullback analysis. Requires at least ${EMA_PULLBACK_MIN_CANDLES} candles.`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const closes = candles.map((candle) => candle.close);
  const ema20Series = calculateEMA(closes, EMA_PULLBACK_LEVEL_PERIOD);
  const ema50 = lastValue(calculateEMA(closes, EMA_PULLBACK_TREND_MID));
  const ema200 = lastValue(calculateEMA(closes, EMA_PULLBACK_TREND_LONG));

  const trendBullish = ema50 !== null && ema200 !== null && ema50 > ema200;
  const trendBearish = ema50 !== null && ema200 !== null && ema50 < ema200;

  const lookbackCandles = candles.slice(-(EMA_PULLBACK_LOOKBACK + 1), -1);
  const lookbackEma20 = ema20Series.slice(-(EMA_PULLBACK_LOOKBACK + 1), -1);

  let pullbackTouched = false;
  for (let i = 0; i < lookbackCandles.length; i++) {
    const ema20AtIndex = lookbackEma20[i];
    if (ema20AtIndex === null) continue;
    const tolerance = ema20AtIndex * (EMA_PULLBACK_TOLERANCE_PCT / 100);
    if (trendBullish && lookbackCandles[i].low <= ema20AtIndex + tolerance) {
      pullbackTouched = true;
    }
    if (trendBearish && lookbackCandles[i].high >= ema20AtIndex - tolerance) {
      pullbackTouched = true;
    }
  }

  const latest = candles[candles.length - 1];
  const latestEma20 = lastValue(ema20Series);
  const bullishResumption =
    latestEma20 !== null && latest.close > latest.open && latest.close > latestEma20;
  const bearishResumption =
    latestEma20 !== null && latest.close < latest.open && latest.close < latestEma20;

  let direction: MarketBias = "NEUTRAL";
  if (trendBullish && pullbackTouched && bullishResumption) direction = "BULLISH";
  else if (trendBearish && pullbackTouched && bearishResumption) direction = "BEARISH";

  const resumptionMet = trendBullish
    ? bullishResumption
    : trendBearish
      ? bearishResumption
      : false;

  const conditions: StrategyCondition[] = [
    {
      label: "Directional trend",
      met: trendBullish || trendBearish,
      detail: trendBullish
        ? "Overall trend is bullish (EMA50 above EMA200)."
        : trendBearish
          ? "Overall trend is bearish (EMA50 below EMA200)."
          : "No clear overall trend (EMA50 and EMA200 are not aligned).",
    },
    {
      label: "Pullback to EMA20",
      met: pullbackTouched,
      detail: pullbackTouched
        ? `Price pulled back toward EMA20 within the last ${EMA_PULLBACK_LOOKBACK} candles.`
        : `No pullback toward EMA20 detected within the last ${EMA_PULLBACK_LOOKBACK} candles.`,
    },
    {
      label: "Resumption confirmation",
      met: resumptionMet,
      detail:
        trendBullish || trendBearish
          ? resumptionMet
            ? `Latest candle resumed ${trendBullish ? "bullish" : "bearish"} momentum, closing ${trendBullish ? "above" : "below"} EMA20.`
            : "Latest candle has not yet confirmed a resumption of the trend."
          : "No trend to confirm resumption against.",
    },
  ];

  const reasons = conditions.map((condition) => condition.detail);

  // Internal alignment score (0-100): reaching a direction already
  // requires all 3 conditions, so the score reflects how decisive the
  // confirmation candle's body is relative to its full range. Not a
  // probability of profit.
  let score = 0;
  if (direction !== "NEUTRAL") {
    const bodyRange = Math.abs(latest.close - latest.open);
    const candleRange = latest.high - latest.low || 1;
    const bodyStrengthPct = (bodyRange / candleRange) * 100;
    score = Math.min(100, 65 + Math.round(bodyStrengthPct * 0.35));
  }

  return {
    id: EMA_PULLBACK_STRATEGY_ID,
    strategy: "EMA Pullback",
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

export const emaPullbackStrategy: StrategyModule = {
  id: EMA_PULLBACK_STRATEGY_ID,
  name: "EMA Pullback",
  description:
    "Looks for a pullback to EMA20 within an EMA50/EMA200 trend, followed by a resumption candle.",
  status: "ACTIVE",
  run: runEmaPullback,
};

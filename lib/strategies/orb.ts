import type {
  Candle,
  MarketBias,
  StrategyCondition,
  StrategyResult,
  Timeframe,
} from "@/types/trading";
import { classifyMarketRegime } from "../marketRegime.ts";
import { timeframeToMinutes } from "../timeframe.ts";
import type { StrategyModule } from "./types.ts";

export type OrbDuration = 15 | 30;

/** % beyond the opening range required to count as a breakout (filters level noise) — same buffer convention as strategies/breakout.ts. */
export const ORB_BUFFER_PCT = 0.05;
/** A single confirmed close beyond the buffered level is enough — opening-range breakouts are typically acted on fast, unlike the multi-candle confirmation used for the broader lookback in strategies/breakout.ts. */
export const ORB_CONFIRMATION_CANDLES = 1;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function utcDayKey(timestampMs: number): number {
  return Math.floor(timestampMs / MS_PER_DAY);
}

/** Candles belonging to the most recent calendar day (UTC) present in the series — the "current session" the opening range is measured against. */
function mostRecentSessionCandles(candles: Candle[]): Candle[] {
  const lastDay = utcDayKey(candles[candles.length - 1].timestamp);
  let startIndex = candles.length - 1;
  while (startIndex > 0 && utcDayKey(candles[startIndex - 1].timestamp) === lastDay) {
    startIndex--;
  }
  return candles.slice(startIndex);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function orbStrategyId(durationMinutes: OrbDuration): string {
  return `orb-${durationMinutes}m`;
}

function orbStrategyName(durationMinutes: OrbDuration): string {
  return `ORB ${durationMinutes}m`;
}

/**
 * Opening Range Breakout (demo strategy)
 *
 * Methodology (deterministic, no randomness):
 *   1. The "opening range" is the first N candles of the most recent
 *      calendar day (UTC) present in the given series, where N is derived
 *      from the requested duration and the candle series' own resolution
 *      (e.g. a 15-minute range on 5-minute candles is 3 candles). A
 *      calendar-day (UTC midnight) session boundary is used rather than a
 *      specific market-open hour, since XAU/USD has no single universal
 *      open time — this is a documented simplification, the same spirit
 *      as the UTC-hour session buckets in lib/backtest/sessionPerformance.ts.
 *   2. The opening high/low from that range defines the breakout levels.
 *   3. A small ORB_BUFFER_PCT beyond each level filters marginal noise,
 *      and the latest candle must close beyond the buffered level to
 *      count as a confirmed breakout — a single wick is not enough.
 *
 * Requires candles at the requested resolution or finer: a 15-minute
 * opening range cannot be measured from 1-hour candles, so that case
 * returns INSUFFICIENT_DATA rather than approximating one from coarser
 * data. This is a technical demonstration only, not a profitable-strategy
 * guarantee. The score reflects how strongly the configured conditions
 * align — it is not a probability of profit.
 */
export function runOrb(
  candles: Candle[],
  timeframe: Timeframe,
  durationMinutes: OrbDuration
): StrategyResult {
  const timestamp = Date.now();
  const id = orbStrategyId(durationMinutes);
  const name = orbStrategyName(durationMinutes);
  const regime = classifyMarketRegime(candles);

  if (candles.length === 0) {
    return {
      id,
      strategy: name,
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: ["No candle data available for opening-range analysis."],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const candleMinutes = timeframeToMinutes(timeframe);
  if (candleMinutes > durationMinutes) {
    return {
      id,
      strategy: name,
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `ORB ${durationMinutes}m requires candles at ${durationMinutes}-minute resolution or finer; the current ${timeframe} candles are ${candleMinutes} minutes each.`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const openingRangeCandleCount = Math.max(1, Math.round(durationMinutes / candleMinutes));
  const sessionCandles = mostRecentSessionCandles(candles);

  if (sessionCandles.length < openingRangeCandleCount) {
    return {
      id,
      strategy: name,
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Opening range still forming for the current session (${sessionCandles.length} of ${openingRangeCandleCount} candles).`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "OK",
      timestamp,
    };
  }

  const openingRangeCandles = sessionCandles.slice(0, openingRangeCandleCount);
  const breakoutWindow = sessionCandles.slice(openingRangeCandleCount);

  const openingHigh = Math.max(...openingRangeCandles.map((c) => c.high));
  const openingLow = Math.min(...openingRangeCandles.map((c) => c.low));

  if (breakoutWindow.length === 0) {
    return {
      id,
      strategy: name,
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Opening range established (${round2(openingLow)} - ${round2(openingHigh)}); no candles yet after it to test for a breakout.`,
      ],
      conditions: [
        {
          label: "Opening range established",
          met: true,
          detail: `Opening range from the first ${openingRangeCandleCount} candle(s) of the session: ${round2(openingLow)} - ${round2(openingHigh)}.`,
        },
      ],
      marketRegime: regime.regime,
      status: "OK",
      timestamp,
    };
  }

  const bufferedHigh = openingHigh * (1 + ORB_BUFFER_PCT / 100);
  const bufferedLow = openingLow * (1 - ORB_BUFFER_PCT / 100);

  const confirmationCandles = breakoutWindow.slice(-ORB_CONFIRMATION_CANDLES);
  const allCloseAboveHigh = confirmationCandles.every((c) => c.close > bufferedHigh);
  const allCloseBelowLow = confirmationCandles.every((c) => c.close < bufferedLow);

  let direction: MarketBias = "NEUTRAL";
  if (allCloseAboveHigh) direction = "BULLISH";
  else if (allCloseBelowLow) direction = "BEARISH";

  const lastConfirm = confirmationCandles[confirmationCandles.length - 1];

  const conditions: StrategyCondition[] = [
    {
      label: "Opening range established",
      met: true,
      detail: `Opening range from the first ${openingRangeCandleCount} candle(s) of the session: ${round2(openingLow)} - ${round2(openingHigh)}.`,
    },
    {
      label: "Breakout above opening range high",
      met: allCloseAboveHigh,
      detail: `Last ${ORB_CONFIRMATION_CANDLES} candle(s) ${allCloseAboveHigh ? "closed" : "did not close"} above the opening range high (${round2(bufferedHigh)}).`,
    },
    {
      label: "Breakdown below opening range low",
      met: allCloseBelowLow,
      detail: `Last ${ORB_CONFIRMATION_CANDLES} candle(s) ${allCloseBelowLow ? "closed" : "did not close"} below the opening range low (${round2(bufferedLow)}).`,
    },
  ];

  const reasons: string[] = [];
  if (direction === "BULLISH") {
    reasons.push(`Price closed above the ${durationMinutes}-minute opening range high (${round2(bufferedHigh)}).`);
    reasons.push(
      `Opening range: ${round2(openingLow)} - ${round2(openingHigh)}, from the first ${openingRangeCandleCount} candle(s) of the session.`
    );
  } else if (direction === "BEARISH") {
    reasons.push(`Price closed below the ${durationMinutes}-minute opening range low (${round2(bufferedLow)}).`);
    reasons.push(
      `Opening range: ${round2(openingLow)} - ${round2(openingHigh)}, from the first ${openingRangeCandleCount} candle(s) of the session.`
    );
  } else {
    reasons.push(
      `Price has not closed beyond the ${durationMinutes}-minute opening range (${round2(openingLow)} - ${round2(openingHigh)}).`
    );
  }

  // Internal alignment score (0-100): a confirmed breakout is worth 60
  // points, up to 25 bonus points reward a tighter (cleaner) opening
  // range, and up to 15 bonus points reflect how far price has moved
  // beyond the level. Not a probability of profit.
  let score = 0;
  if (direction !== "NEUTRAL") {
    const level = direction === "BULLISH" ? bufferedHigh : bufferedLow;
    const magnitudePct = Math.abs((lastConfirm.close - level) / level) * 100;
    const magnitudeBonus = Math.min(15, Math.round(magnitudePct * 20));

    const rangeWidthPct = ((openingHigh - openingLow) / openingLow) * 100;
    const rangeQualityBonus = Math.max(0, Math.min(25, Math.round(25 - rangeWidthPct * 10)));

    score = Math.min(100, 60 + rangeQualityBonus + magnitudeBonus);
  }

  return {
    id,
    strategy: name,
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

export function createOrbStrategy(durationMinutes: OrbDuration): StrategyModule {
  return {
    id: orbStrategyId(durationMinutes),
    name: orbStrategyName(durationMinutes),
    description: `Detects a confirmed breakout beyond the first ${durationMinutes} minutes' high/low range of the current session.`,
    status: "ACTIVE",
    run: (candles, timeframe) => runOrb(candles, timeframe, durationMinutes),
  };
}

export const ORB_15M_STRATEGY_ID = orbStrategyId(15);
export const ORB_30M_STRATEGY_ID = orbStrategyId(30);
export const orb15Strategy: StrategyModule = createOrbStrategy(15);
export const orb30Strategy: StrategyModule = createOrbStrategy(30);

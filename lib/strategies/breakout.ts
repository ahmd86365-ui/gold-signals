import type {
  Candle,
  MarketBias,
  StrategyCondition,
  StrategyResult,
  Timeframe,
} from "@/types/trading";
import { classifyMarketRegime } from "@/lib/marketRegime";
import type { StrategyModule } from "@/lib/strategies/types";

export const BREAKOUT_STRATEGY_ID = "breakout";

/** Candles used to establish the recent support/resistance range. */
export const BREAKOUT_LOOKBACK_PERIOD = 20;
/** % beyond the level required to count as a breakout (filters level noise). */
export const BREAKOUT_BUFFER_PCT = 0.05;
/** Consecutive candles that must close beyond the level to confirm it. */
export const BREAKOUT_CONFIRMATION_CANDLES = 2;
export const BREAKOUT_MIN_CANDLES =
  BREAKOUT_LOOKBACK_PERIOD + BREAKOUT_CONFIRMATION_CANDLES + 1;

/**
 * Breakout (demo strategy)
 *
 * Methodology (deterministic, no randomness):
 *   1. Take the BREAKOUT_LOOKBACK_PERIOD candles immediately before the
 *      confirmation window as the recent range; the highest high is
 *      resistance, the lowest low is support.
 *   2. Apply a small BREAKOUT_BUFFER_PCT beyond each level so a single
 *      marginal close doesn't register as a breakout.
 *   3. Require BREAKOUT_CONFIRMATION_CANDLES consecutive closes beyond the
 *      buffered level — a single wick is not enough.
 *   4. A simple momentum check (did closes keep moving the same direction
 *      across the confirmation window) supports or weakens the score.
 *
 * These parameters are illustrative defaults, not claimed to be optimal.
 * This is a technical demonstration only, not a profitable-strategy
 * guarantee. The score reflects how strongly the configured conditions
 * align — it is not a probability of profit.
 */
export function runBreakout(
  candles: Candle[],
  timeframe: Timeframe
): StrategyResult {
  const timestamp = Date.now();
  const regime = classifyMarketRegime(candles);

  if (candles.length < BREAKOUT_MIN_CANDLES) {
    return {
      id: BREAKOUT_STRATEGY_ID,
      strategy: "Breakout",
      direction: "NEUTRAL",
      score: 0,
      timeframe,
      reasons: [
        `Insufficient market data for breakout analysis. Requires at least ${BREAKOUT_MIN_CANDLES} candles.`,
      ],
      conditions: [],
      marketRegime: regime.regime,
      status: "INSUFFICIENT_DATA",
      timestamp,
    };
  }

  const confirmationWindow = candles.slice(-BREAKOUT_CONFIRMATION_CANDLES);
  const rangeWindow = candles.slice(
    -(BREAKOUT_LOOKBACK_PERIOD + BREAKOUT_CONFIRMATION_CANDLES),
    -BREAKOUT_CONFIRMATION_CANDLES
  );

  const resistance = Math.max(...rangeWindow.map((candle) => candle.high));
  const support = Math.min(...rangeWindow.map((candle) => candle.low));

  const resistanceLevel = resistance * (1 + BREAKOUT_BUFFER_PCT / 100);
  const supportLevel = support * (1 - BREAKOUT_BUFFER_PCT / 100);

  const allCloseAboveResistance = confirmationWindow.every(
    (candle) => candle.close > resistanceLevel
  );
  const allCloseBelowSupport = confirmationWindow.every(
    (candle) => candle.close < supportLevel
  );

  const firstConfirm = confirmationWindow[0];
  const lastConfirm = confirmationWindow[confirmationWindow.length - 1];
  const bullishMomentum = lastConfirm.close > firstConfirm.close;
  const bearishMomentum = lastConfirm.close < firstConfirm.close;

  let direction: MarketBias = "NEUTRAL";
  if (allCloseAboveResistance) direction = "BULLISH";
  else if (allCloseBelowSupport) direction = "BEARISH";

  const momentumMet =
    direction === "BULLISH"
      ? bullishMomentum
      : direction === "BEARISH"
        ? bearishMomentum
        : false;

  const conditions: StrategyCondition[] = [
    {
      label: "Breakout above resistance",
      met: allCloseAboveResistance,
      detail: `Last ${BREAKOUT_CONFIRMATION_CANDLES} candle close(s) ${allCloseAboveResistance ? "closed" : "did not close"} above resistance (${resistanceLevel.toFixed(2)}), based on the prior ${BREAKOUT_LOOKBACK_PERIOD}-candle range.`,
    },
    {
      label: "Breakdown below support",
      met: allCloseBelowSupport,
      detail: `Last ${BREAKOUT_CONFIRMATION_CANDLES} candle close(s) ${allCloseBelowSupport ? "closed" : "did not close"} below support (${supportLevel.toFixed(2)}), based on the prior ${BREAKOUT_LOOKBACK_PERIOD}-candle range.`,
    },
    {
      label: "Momentum confirmation",
      met: momentumMet,
      detail:
        direction === "NEUTRAL"
          ? "No breakout or breakdown detected; momentum not evaluated."
          : `Confirmation candles closed ${momentumMet ? "further in" : "against"} the breakout direction, ${momentumMet ? "supporting" : "not yet supporting"} the move.`,
    },
  ];

  const reasons: string[] = [];
  if (direction === "BULLISH") {
    reasons.push(`Price closed above recent resistance (${resistanceLevel.toFixed(2)}).`);
    reasons.push(
      `Breakout confirmed across the last ${BREAKOUT_CONFIRMATION_CANDLES} candles above the ${BREAKOUT_LOOKBACK_PERIOD}-candle lookback range.`
    );
    reasons.push(
      bullishMomentum
        ? "Momentum condition supports the breakout."
        : "Momentum has not yet confirmed the breakout; treat with caution."
    );
  } else if (direction === "BEARISH") {
    reasons.push(`Price closed below recent support (${supportLevel.toFixed(2)}).`);
    reasons.push(
      `Breakdown confirmed across the last ${BREAKOUT_CONFIRMATION_CANDLES} candles below the ${BREAKOUT_LOOKBACK_PERIOD}-candle lookback range.`
    );
    reasons.push(
      bearishMomentum
        ? "Momentum condition supports the breakdown."
        : "Momentum has not yet confirmed the breakdown; treat with caution."
    );
  } else {
    reasons.push(
      `Price has not closed beyond the recent range (support ${supportLevel.toFixed(2)} / resistance ${resistanceLevel.toFixed(2)}) for ${BREAKOUT_CONFIRMATION_CANDLES} consecutive candles.`
    );
  }

  // Internal alignment score (0-100): a confirmed breakout/breakdown is
  // worth 60 points, momentum agreement adds 25, and up to 15 bonus points
  // reflect how far price has moved beyond the level. Not a probability
  // of profit.
  let score = 0;
  if (direction !== "NEUTRAL") {
    const level = direction === "BULLISH" ? resistanceLevel : supportLevel;
    const magnitudePct = Math.abs((lastConfirm.close - level) / level) * 100;
    const magnitudeBonus = Math.min(15, Math.round(magnitudePct * 20));
    score = Math.min(100, 60 + (momentumMet ? 25 : 0) + magnitudeBonus);
  }

  return {
    id: BREAKOUT_STRATEGY_ID,
    strategy: "Breakout",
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

export const breakoutStrategy: StrategyModule = {
  id: BREAKOUT_STRATEGY_ID,
  name: "Breakout",
  description: `Detects a confirmed close beyond a ${BREAKOUT_LOOKBACK_PERIOD}-candle support/resistance range.`,
  status: "ACTIVE",
  run: runBreakout,
};

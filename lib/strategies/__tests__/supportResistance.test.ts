import { test } from "node:test";
import assert from "node:assert/strict";
import {
  runSupportResistance,
  supportResistanceStrategy,
  SR_MIN_CANDLES,
} from "../supportResistance.ts";
import type { Candle } from "../../../types/trading.ts";

const HOUR_MS = 60 * 60 * 1000;
const START = Date.UTC(2026, 0, 1, 0, 0, 0);

/** SR_MIN_CANDLES flat candles (support 1990, resistance 2010) followed by one crafted latest candle. */
function withRangeAnd(latest: Omit<Candle, "timestamp">): Candle[] {
  const candles: Candle[] = [];
  for (let i = 0; i < SR_MIN_CANDLES - 1; i++) {
    candles.push({ timestamp: START + i * HOUR_MS, open: 2000, high: 2010, low: 1990, close: 2000 });
  }
  candles.push({ timestamp: START + (SR_MIN_CANDLES - 1) * HOUR_MS, ...latest });
  return candles;
}

test("supportResistance: wick pierces support and closes back above with a bullish body is BULLISH", () => {
  const candles = withRangeAnd({ open: 1988, high: 1996, low: 1985, close: 1995 });

  const result = runSupportResistance(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BULLISH");
  assert.ok(result.score > 0);
  assert.ok(result.conditions.every((c) => c.met));
});

test("supportResistance: wick pierces resistance and closes back below with a bearish body is BEARISH", () => {
  const candles = withRangeAnd({ open: 2012, high: 2015, low: 2004, close: 2005 });

  const result = runSupportResistance(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BEARISH");
  assert.ok(result.score > 0);
  assert.ok(result.conditions.every((c) => c.met));
});

test("supportResistance: no level tested is NEUTRAL, not fabricated", () => {
  const candles = withRangeAnd({ open: 2000, high: 2005, low: 1995, close: 2002 });

  const result = runSupportResistance(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("supportResistance: wick pierces support but closes back inside without a bullish body stays NEUTRAL", () => {
  // Low pierces support, but the candle closed lower than it opened (bearish body) — no confirmed rejection.
  const candles = withRangeAnd({ open: 1995, high: 1996, low: 1985, close: 1992 });

  const result = runSupportResistance(candles, "1H");

  assert.equal(result.direction, "NEUTRAL");
});

test("supportResistance: insufficient data never fabricates a signal", () => {
  const candles = withRangeAnd({ open: 1988, high: 1996, low: 1985, close: 1995 }).slice(
    0,
    SR_MIN_CANDLES - 1
  );

  const result = runSupportResistance(candles, "1H");

  assert.equal(result.status, "INSUFFICIENT_DATA");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("supportResistanceStrategy is a wired StrategyModule", () => {
  assert.equal(supportResistanceStrategy.id, "support-resistance");
  assert.equal(supportResistanceStrategy.status, "ACTIVE");
  assert.ok(supportResistanceStrategy.run);
});

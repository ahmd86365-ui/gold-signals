import { test } from "node:test";
import assert from "node:assert/strict";
import { runRsiMomentum, rsiMomentumStrategy, RSI_MOMENTUM_MIN_CANDLES } from "../rsiMomentum.ts";
import type { Candle } from "../../../types/trading.ts";

const HOUR_MS = 60 * 60 * 1000;
const START = Date.UTC(2026, 0, 1, 0, 0, 0);

/** A flat, alternating series with no net directional drift — RSI14 oscillates near 50. */
function choppyCandles(count: number, basePrice = 2000, amplitude = 2): Candle[] {
  const candles: Candle[] = [];
  for (let i = 0; i < count; i++) {
    const direction = i % 2 === 0 ? 1 : -1;
    const open = basePrice + direction * amplitude * 0.3;
    const close = basePrice - direction * amplitude * 0.3;
    candles.push({
      timestamp: START + i * HOUR_MS,
      open,
      close,
      high: basePrice + amplitude,
      low: basePrice - amplitude,
    });
  }
  return candles;
}

function withExtra(base: Candle[], extra: Omit<Candle, "timestamp">): Candle[] {
  return [...base, { timestamp: base[base.length - 1].timestamp + HOUR_MS, ...extra }];
}

test("rsiMomentum: fresh bullish cross through 50, confirmed by trend, is BULLISH", () => {
  // 59 choppy candles hold RSI14 just below 50, then one rally candle pushes it to ~62 with price above EMA50.
  const candles = withExtra(choppyCandles(59), { open: 2000, high: 2008, low: 1999, close: 2005 });
  const result = runRsiMomentum(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BULLISH");
  assert.ok(result.score > 0);
  assert.ok(result.conditions.every((c) => c.met));
  assert.ok(result.reasons.length > 0);
});

test("rsiMomentum: fresh bearish cross through 50, confirmed by trend, is BEARISH", () => {
  // 60 choppy candles hold RSI14 just above 50, then one decline candle pushes it to ~38 with price below EMA50.
  const candles = withExtra(choppyCandles(60), { open: 2000, high: 2001, low: 1992, close: 1995 });
  const result = runRsiMomentum(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BEARISH");
  assert.ok(result.score > 0);
  assert.ok(result.conditions.every((c) => c.met));
});

test("rsiMomentum: no fresh cross is NEUTRAL, not fabricated", () => {
  const candles = choppyCandles(60);
  const result = runRsiMomentum(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("rsiMomentum: insufficient data never fabricates a signal", () => {
  const candles = choppyCandles(RSI_MOMENTUM_MIN_CANDLES - 1);
  const result = runRsiMomentum(candles, "1H");

  assert.equal(result.status, "INSUFFICIENT_DATA");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("rsiMomentumStrategy is a wired StrategyModule", () => {
  assert.equal(rsiMomentumStrategy.id, "rsi-momentum");
  assert.equal(rsiMomentumStrategy.status, "ACTIVE");
  assert.ok(rsiMomentumStrategy.run);
});

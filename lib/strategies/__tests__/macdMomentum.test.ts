import { test } from "node:test";
import assert from "node:assert/strict";
import { runMacdMomentum, macdMomentumStrategy, MACD_MOMENTUM_MIN_CANDLES } from "../macdMomentum.ts";
import type { Candle } from "../../../types/trading.ts";

const HOUR_MS = 60 * 60 * 1000;
const START = Date.UTC(2026, 0, 1, 0, 0, 0);

/** A flat, alternating series with no net directional drift — MACD oscillates in tiny noise around zero. */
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

test("macdMomentum: fresh, zero-line-confirmed bullish crossover is BULLISH", () => {
  // 59 choppy candles keep MACD near zero, then one sharp jump candle crosses the signal line and clears the zero-line magnitude filter in the same step.
  const base = choppyCandles(59);
  const last = base[base.length - 1];
  const candles = withExtra(base, { open: last.close, high: last.close + 10, low: last.close - 1, close: last.close + 8 });

  const result = runMacdMomentum(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BULLISH");
  assert.ok(result.score > 0);
  assert.ok(result.conditions.every((c) => c.met));
});

test("macdMomentum: fresh, zero-line-confirmed bearish crossover is BEARISH", () => {
  const base = choppyCandles(60);
  const last = base[base.length - 1];
  const candles = withExtra(base, { open: last.close, high: last.close + 1, low: last.close - 10, close: last.close - 8 });

  const result = runMacdMomentum(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BEARISH");
  assert.ok(result.score > 0);
  assert.ok(result.conditions.every((c) => c.met));
});

test("macdMomentum: noise-level MACD wiggle on flat data is NEUTRAL, not fabricated", () => {
  // Pure choppy data crosses the (near-zero) signal line almost every candle — the zero-line magnitude filter must reject it.
  const candles = choppyCandles(60);
  const result = runMacdMomentum(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("macdMomentum: insufficient data never fabricates a signal", () => {
  const candles = choppyCandles(MACD_MOMENTUM_MIN_CANDLES - 1);
  const result = runMacdMomentum(candles, "1H");

  assert.equal(result.status, "INSUFFICIENT_DATA");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("macdMomentumStrategy is a wired StrategyModule", () => {
  assert.equal(macdMomentumStrategy.id, "macd-momentum");
  assert.equal(macdMomentumStrategy.status, "ACTIVE");
  assert.ok(macdMomentumStrategy.run);
});

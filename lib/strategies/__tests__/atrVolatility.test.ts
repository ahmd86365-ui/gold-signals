import { test } from "node:test";
import assert from "node:assert/strict";
import { runAtrVolatility, atrVolatilityStrategy, ATR_VOLATILITY_MIN_CANDLES } from "../atrVolatility.ts";
import type { Candle } from "../../../types/trading.ts";

const HOUR_MS = 60 * 60 * 1000;
const START = Date.UTC(2026, 0, 1, 0, 0, 0);

/** A flat-close candle with a fixed high/low range, centered on basePrice — isolates true-range/ATR behavior from any directional drift. */
function rangeCandles(count: number, basePrice: number, rangeSize: number, startIndex = 0): Candle[] {
  const candles: Candle[] = [];
  for (let i = 0; i < count; i++) {
    candles.push({
      timestamp: START + (startIndex + i) * HOUR_MS,
      open: basePrice,
      close: basePrice,
      high: basePrice + rangeSize / 2,
      low: basePrice - rangeSize / 2,
    });
  }
  return candles;
}

/** 40 moderate-range candles (a stable ATR baseline) followed by 8 tight-range candles (a genuine squeeze). */
function squeezedBase(): Candle[] {
  return [...rangeCandles(40, 2000, 8), ...rangeCandles(8, 2000, 1, 40)];
}

function withExtra(base: Candle[], extra: Omit<Candle, "timestamp">): Candle[] {
  return [...base, { timestamp: base[base.length - 1].timestamp + HOUR_MS, ...extra }];
}

test("atrVolatility: squeeze followed by a bullish expansion candle is BULLISH", () => {
  const candles = withExtra(squeezedBase(), { open: 2000, high: 2020, low: 1999, close: 2018 });

  const result = runAtrVolatility(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BULLISH");
  assert.ok(result.score > 0);
  assert.ok(result.conditions.every((c) => c.met));
});

test("atrVolatility: squeeze followed by a bearish expansion candle is BEARISH", () => {
  const candles = withExtra(squeezedBase(), { open: 2000, high: 2001, low: 1980, close: 1982 });

  const result = runAtrVolatility(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BEARISH");
  assert.ok(result.score > 0);
  assert.ok(result.conditions.every((c) => c.met));
});

test("atrVolatility: no squeeze beforehand is NEUTRAL, not fabricated", () => {
  // Stable moderate-range candles the whole way through, then a would-be expansion candle — but with no preceding squeeze, the setup is invalid.
  const stable = rangeCandles(48, 2000, 8);
  const candles = withExtra(stable, { open: 2000, high: 2020, low: 1999, close: 2018 });

  const result = runAtrVolatility(candles, "1H");

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("atrVolatility: squeeze without a decisive expansion candle stays NEUTRAL", () => {
  const candles = withExtra(squeezedBase(), { open: 2000, high: 2001.5, low: 1999.5, close: 2000.5 });

  const result = runAtrVolatility(candles, "1H");

  assert.equal(result.direction, "NEUTRAL");
});

test("atrVolatility: insufficient data never fabricates a signal", () => {
  const candles = rangeCandles(ATR_VOLATILITY_MIN_CANDLES - 1, 2000, 8);

  const result = runAtrVolatility(candles, "1H");

  assert.equal(result.status, "INSUFFICIENT_DATA");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("atrVolatilityStrategy is a wired StrategyModule", () => {
  assert.equal(atrVolatilityStrategy.id, "atr-volatility");
  assert.equal(atrVolatilityStrategy.status, "ACTIVE");
  assert.ok(atrVolatilityStrategy.run);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateADX, calculateATR, calculateMACD, calculateRSI, lastValue } from "../indicators.ts";
import type { Candle } from "../../types/trading.ts";

const HOUR_MS = 60 * 60 * 1000;

function trendCandles(count: number, drift: number, startPrice = 100): Candle[] {
  const candles: Candle[] = [];
  let price = startPrice;
  for (let i = 0; i < count; i++) {
    const open = price;
    const close = open + drift;
    const high = Math.max(open, close) + 0.1;
    const low = Math.min(open, close) - 0.1;
    candles.push({ timestamp: i * HOUR_MS, open, high, low, close });
    price = close;
  }
  return candles;
}

function choppyCandles(count: number, base = 100, amplitude = 1): Candle[] {
  const candles: Candle[] = [];
  for (let i = 0; i < count; i++) {
    const direction = i % 2 === 0 ? 1 : -1;
    const open = base + direction * amplitude * 0.5;
    const close = base - direction * amplitude * 0.5;
    candles.push({
      timestamp: i * HOUR_MS,
      open,
      close,
      high: base + amplitude,
      low: base - amplitude,
    });
  }
  return candles;
}

test("calculateRSI: sustained gains push RSI toward the overbought end, never above 100", () => {
  const closes = trendCandles(60, 1).map((c) => c.close);
  const rsi = lastValue(calculateRSI(closes, 14));
  assert.ok(rsi !== null);
  assert.ok(rsi! > 60);
  assert.ok(rsi! <= 100);
});

test("calculateRSI: sustained losses push RSI toward the oversold end, never below 0", () => {
  const closes = trendCandles(60, -1).map((c) => c.close);
  const rsi = lastValue(calculateRSI(closes, 14));
  assert.ok(rsi !== null);
  assert.ok(rsi! < 40);
  assert.ok(rsi! >= 0);
});

test("calculateRSI: not enough closes returns an all-null series", () => {
  const rsi = calculateRSI([1, 2, 3], 14);
  assert.ok(rsi.every((v) => v === null));
});

/** A constant per-candle drift makes both EMAs (and MACD/signal) converge to the same steady-state constant, flattening the histogram to 0 — accelerating drift keeps MACD genuinely leading the signal line, as it would on a real (non-linear) price series. */
function acceleratingCloses(count: number, baseDrift: number, acceleration: number, startPrice = 100): number[] {
  const closes: number[] = [];
  let price = startPrice;
  for (let i = 0; i < count; i++) {
    price += baseDrift + i * acceleration;
    closes.push(price);
  }
  return closes;
}

test("calculateMACD: accelerating uptrend produces a positive histogram (MACD leading signal)", () => {
  const closes = acceleratingCloses(80, 0.3, 0.04);
  const value = lastValue(calculateMACD(closes).histogram);
  assert.ok(value !== null);
  assert.ok(value! > 0);
});

test("calculateMACD: accelerating downtrend produces a negative histogram", () => {
  const closes = acceleratingCloses(80, -0.3, -0.04);
  const value = lastValue(calculateMACD(closes).histogram);
  assert.ok(value !== null);
  assert.ok(value! < 0);
});

test("calculateMACD: a perfectly linear trend converges MACD and signal to the same constant (zero histogram)", () => {
  const closes = trendCandles(80, 1.5).map((c) => c.close);
  const value = lastValue(calculateMACD(closes).histogram);
  assert.ok(value !== null);
  assert.ok(Math.abs(value!) < 1e-6);
});

test("calculateATR: measures volatility only, always non-negative", () => {
  const candles = trendCandles(40, 1);
  const atr = lastValue(calculateATR(candles, 14));
  assert.ok(atr !== null);
  assert.ok(atr! > 0);
});

test("calculateATR: wider ranges produce a larger ATR than tighter ranges", () => {
  const tight = trendCandles(40, 0.2);
  const wide = trendCandles(40, 3);
  const tightAtr = lastValue(calculateATR(tight, 14));
  const wideAtr = lastValue(calculateATR(wide, 14));
  assert.ok(tightAtr !== null && wideAtr !== null);
  assert.ok(wideAtr! > tightAtr!);
});

test("calculateADX: a sustained one-directional trend produces higher ADX than a choppy series", () => {
  const trending = trendCandles(80, 2);
  const choppy = choppyCandles(80, 100, 2);
  const trendingAdx = lastValue(calculateADX(trending, 14).adx);
  const choppyAdx = lastValue(calculateADX(choppy, 14).adx);
  assert.ok(trendingAdx !== null && choppyAdx !== null);
  assert.ok(trendingAdx! > choppyAdx!);
});

test("calculateADX: +DI leads -DI in an uptrend", () => {
  const candles = trendCandles(80, 2);
  const { plusDI, minusDI } = calculateADX(candles, 14);
  const plus = lastValue(plusDI);
  const minus = lastValue(minusDI);
  assert.ok(plus !== null && minus !== null);
  assert.ok(plus! > minus!);
});

test("calculateADX: insufficient candles returns an all-null series", () => {
  const { adx } = calculateADX(trendCandles(10, 1), 14);
  assert.ok(adx.every((v) => v === null));
});

test("determinism: identical inputs always produce identical indicator series", () => {
  const closes = trendCandles(80, 1.2).map((c) => c.close);
  const candles = trendCandles(80, 1.2);
  assert.deepEqual(calculateRSI(closes, 14), calculateRSI(closes, 14));
  assert.deepEqual(calculateMACD(closes), calculateMACD(closes));
  assert.deepEqual(calculateATR(candles, 14), calculateATR(candles, 14));
  assert.deepEqual(calculateADX(candles, 14), calculateADX(candles, 14));
});

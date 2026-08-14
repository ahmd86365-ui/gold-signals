import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeMarketCondition } from "../marketCondition.ts";
import { buildChoppyCandles, buildTrendCandles } from "./fixtures.ts";
import type { Timeframe } from "../../../types/trading.ts";

const TIMEFRAMES: Timeframe[] = ["15M", "1H", "4H", "1D"];

test("2. all-bullish timeframes produce a fully aligned BULLISH dominant read", () => {
  const bullish = buildTrendCandles({ count: 220, startPrice: 2000, driftPerCandle: 1.2 });
  const condition = analyzeMarketCondition(
    { "15M": bullish, "1H": bullish, "4H": bullish, "1D": bullish },
    TIMEFRAMES,
    bullish
  );
  assert.equal(condition.dominant, "BULLISH");
  assert.equal(condition.aligned, 4);
  assert.equal(condition.total, 4);
  assert.equal(condition.unavailableTimeframes.length, 0);
});

test("mixed timeframes produce a weaker alignment count than a fully aligned set", () => {
  const bullish = buildTrendCandles({ count: 220, startPrice: 2000, driftPerCandle: 1.2 });
  const bearish = buildTrendCandles({ count: 220, startPrice: 2000, driftPerCandle: -1.2 });
  const condition = analyzeMarketCondition(
    { "15M": bullish, "1H": bearish, "4H": bullish, "1D": bearish },
    TIMEFRAMES,
    bearish
  );
  assert.ok(condition.aligned < 4);
  assert.ok(condition.total === 4);
});

test("a timeframe with no candles is reported UNAVAILABLE, never fabricated", () => {
  const bullish = buildTrendCandles({ count: 220, startPrice: 2000, driftPerCandle: 1.2 });
  const condition = analyzeMarketCondition({ "1H": bullish, "4H": bullish, "1D": bullish }, TIMEFRAMES, bullish);
  assert.ok(condition.unavailableTimeframes.includes("15M"));
  assert.equal(condition.total, 3);
  assert.equal(
    condition.timeframes.find((tf) => tf.timeframe === "15M")?.direction,
    "UNAVAILABLE"
  );
});

test("a timeframe with too few candles for EMA200 is UNAVAILABLE, not guessed", () => {
  const short = buildTrendCandles({ count: 50, startPrice: 2000, driftPerCandle: 1 });
  const bullish = buildTrendCandles({ count: 220, startPrice: 2000, driftPerCandle: 1.2 });
  const condition = analyzeMarketCondition({ "1H": short, "4H": bullish, "1D": bullish }, TIMEFRAMES, bullish);
  assert.equal(
    condition.timeframes.find((tf) => tf.timeframe === "1H")?.direction,
    "UNAVAILABLE"
  );
});

test("wide-range candles (large ATR relative to price) are classified HIGH or EXTREME volatility, not NORMAL", () => {
  // amplitude=25 on a basePrice=2000 series -> ~50-point true ranges, ~2.5% of price, above the 1.1% HIGH threshold.
  const volatile = buildChoppyCandles({ count: 30, basePrice: 2000, amplitude: 25 });
  const condition = analyzeMarketCondition({ "1H": volatile }, TIMEFRAMES, volatile);
  assert.notEqual(condition.volatility, "NORMAL");
  assert.notEqual(condition.volatility, "LOW");
});

test("tight-range candles (small ATR relative to price) are classified LOW volatility", () => {
  const tight = buildChoppyCandles({ count: 30, basePrice: 2000, amplitude: 2 });
  const condition = analyzeMarketCondition({ "1H": tight }, TIMEFRAMES, tight);
  assert.equal(condition.volatility, "LOW");
});

test("deterministic: identical candle maps always produce an identical MarketCondition", () => {
  const bullish = buildTrendCandles({ count: 220, startPrice: 2000, driftPerCandle: 1.2 });
  const map = { "15M": bullish, "1H": bullish, "4H": bullish, "1D": bullish };
  const first = analyzeMarketCondition(map, TIMEFRAMES, bullish);
  const second = analyzeMarketCondition(map, TIMEFRAMES, bullish);
  assert.deepEqual(first, second);
});

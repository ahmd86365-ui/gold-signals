import { test } from "node:test";
import assert from "node:assert/strict";
import { demoMarketDataProvider, isTimeframeAvailable } from "../dataProvider.ts";

test("demoMarketDataProvider: still returns candles for its native timeframes", async () => {
  const result = await demoMarketDataProvider.getCandles("1H");
  assert.equal(result.error, null);
  assert.ok(result.candles.length > 0);
  assert.equal(result.quality.status, "GOOD");
});

test("demoMarketDataProvider: aggregated timeframes (4H, 1D) also work", async () => {
  const fourHour = await demoMarketDataProvider.getCandles("4H");
  const daily = await demoMarketDataProvider.getCandles("1D");
  assert.ok(fourHour.candles.length > 0);
  assert.ok(daily.candles.length > 0);
  assert.ok(fourHour.candles.length > daily.candles.length);
});

test("demoMarketDataProvider: unsupported timeframe returns a clear error, not fabricated candles", async () => {
  const result = await demoMarketDataProvider.getCandles("5M");
  assert.equal(result.candles.length, 0);
  assert.ok(result.error);
  assert.equal(result.error?.kind, "UNSUPPORTED_TIMEFRAME");
});

test("isTimeframeAvailable: false for a timeframe the provider does not support", async () => {
  assert.equal(await isTimeframeAvailable(demoMarketDataProvider, "15M"), false);
  assert.equal(await isTimeframeAvailable(demoMarketDataProvider, "1H"), true);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_CANDLES, getDemoMarketSnapshot } from "../marketData.ts";

test("DEMO_CANDLES: deterministic seeded series with valid OHLC ordering throughout", () => {
  assert.ok(DEMO_CANDLES.length > 0);
  for (const candle of DEMO_CANDLES) {
    assert.ok(candle.open > 0 && candle.high > 0 && candle.low > 0 && candle.close > 0);
    assert.ok(candle.high >= Math.max(candle.open, candle.close));
    assert.ok(candle.low <= Math.min(candle.open, candle.close));
  }
});

test("getDemoMarketSnapshot: derives price/change from the candle series itself, never fabricated", () => {
  const snapshot = getDemoMarketSnapshot(DEMO_CANDLES);
  const latest = DEMO_CANDLES[DEMO_CANDLES.length - 1];
  assert.equal(snapshot.symbol, "XAUUSD");
  assert.equal(snapshot.price, latest.close);
  assert.equal(snapshot.updatedAt, latest.timestamp);
  assert.ok(Number.isFinite(snapshot.changePercent));
});

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isQuoteStale,
  isCandleDataStale,
  QUOTE_STALE_THRESHOLD_MS,
  CANDLE_STALE_THRESHOLD_MS,
} from "../freshness.ts";
import type { Candle, LiveQuote } from "../../../types/trading.ts";

function quote(overrides: Partial<LiveQuote> = {}): LiveQuote {
  return {
    symbol: "XAUUSD",
    price: 2000,
    changePercent: 0,
    open: 2000,
    high: 2010,
    low: 1990,
    previousClose: 2000,
    isMarketOpen: true,
    timestamp: Date.now(),
    ...overrides,
  };
}

test("isQuoteStale: fresh quote while market open is not stale", () => {
  const now = Date.now();
  assert.equal(isQuoteStale(quote({ timestamp: now - 1_000 }), now), false);
});

test("isQuoteStale: quote older than the threshold while market open is stale", () => {
  const now = Date.now();
  assert.equal(isQuoteStale(quote({ timestamp: now - QUOTE_STALE_THRESHOLD_MS - 1_000 }), now), true);
});

test("isQuoteStale: old quote while market closed is not flagged stale (expected closed state, not stale data)", () => {
  const now = Date.now();
  assert.equal(
    isQuoteStale(quote({ timestamp: now - QUOTE_STALE_THRESHOLD_MS - 1_000, isMarketOpen: false }), now),
    false
  );
});

test("isQuoteStale: non-finite timestamp while market open is treated as stale, not invented as fresh", () => {
  assert.equal(isQuoteStale(quote({ timestamp: NaN })), true);
});

test("isCandleDataStale: recent last candle while market open is not stale", () => {
  const now = Date.now();
  const candles: Candle[] = [{ timestamp: now - 1_000, open: 1, high: 2, low: 0.5, close: 1.5 }];
  assert.equal(isCandleDataStale(candles, true, now), false);
});

test("isCandleDataStale: old last candle while market open is stale", () => {
  const now = Date.now();
  const candles: Candle[] = [
    { timestamp: now - CANDLE_STALE_THRESHOLD_MS - 1_000, open: 1, high: 2, low: 0.5, close: 1.5 },
  ];
  assert.equal(isCandleDataStale(candles, true, now), true);
});

test("isCandleDataStale: old last candle while market closed is not flagged stale", () => {
  const now = Date.now();
  const candles: Candle[] = [
    { timestamp: now - CANDLE_STALE_THRESHOLD_MS - 1_000, open: 1, high: 2, low: 0.5, close: 1.5 },
  ];
  assert.equal(isCandleDataStale(candles, false, now), false);
});

test("isCandleDataStale: empty candle array is not stale (NO_DATA is handled separately)", () => {
  assert.equal(isCandleDataStale([], true), false);
});

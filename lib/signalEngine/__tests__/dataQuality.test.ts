import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveDataQuality } from "../dataQuality.ts";
import type { LiveQuote } from "../../../types/trading.ts";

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

test("demo source is always DEMO regardless of quote/error state", () => {
  assert.equal(
    resolveDataQuality({ source: "DEMO", hasError: false, quote: null, primaryCandles: [] }),
    "DEMO"
  );
  assert.equal(
    resolveDataQuality({ source: "DEMO", hasError: true, quote: quote(), primaryCandles: [] }),
    "DEMO"
  );
});

test("live source with a fetch error is UNAVAILABLE", () => {
  assert.equal(
    resolveDataQuality({ source: "LIVE", hasError: true, quote: null, primaryCandles: [] }),
    "UNAVAILABLE"
  );
});

test("live source with no quote (defensive case) is UNAVAILABLE", () => {
  assert.equal(
    resolveDataQuality({ source: "LIVE", hasError: false, quote: null, primaryCandles: [] }),
    "UNAVAILABLE"
  );
});

test("live source with a fresh quote and fresh candles is LIVE", () => {
  const q = quote({ timestamp: Date.now() });
  const candles = [{ timestamp: Date.now(), open: 1, high: 2, low: 0.5, close: 1.5 }];
  assert.equal(
    resolveDataQuality({ source: "LIVE", hasError: false, quote: q, primaryCandles: candles }),
    "LIVE"
  );
});

test("live source with a stale quote is STALE", () => {
  const q = quote({ timestamp: Date.now() - 60 * 60 * 1000 });
  assert.equal(
    resolveDataQuality({ source: "LIVE", hasError: false, quote: q, primaryCandles: [] }),
    "STALE"
  );
});

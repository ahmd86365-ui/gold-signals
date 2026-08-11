import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeTwelveDataCandles } from "../providers/twelveData/normalize.ts";

test("normalizeTwelveDataCandles: converts string OHLCV fields to numbers", () => {
  const [candle] = normalizeTwelveDataCandles([
    { datetime: "2024-01-01 13:30:00", open: "2050.10", high: "2055.40", low: "2048.00", close: "2052.75", volume: "1234" },
  ]);
  assert.equal(candle.open, 2050.1);
  assert.equal(candle.high, 2055.4);
  assert.equal(candle.low, 2048);
  assert.equal(candle.close, 2052.75);
  assert.equal(candle.volume, 1234);
});

test("normalizeTwelveDataCandles: intraday datetime is parsed as UTC", () => {
  const [candle] = normalizeTwelveDataCandles([
    { datetime: "2024-01-01 13:30:00", open: "1", high: "1", low: "1", close: "1" },
  ]);
  assert.equal(candle.timestamp, Date.UTC(2024, 0, 1, 13, 30, 0));
});

test("normalizeTwelveDataCandles: date-only datetime (daily interval) is parsed as UTC midnight", () => {
  const [candle] = normalizeTwelveDataCandles([
    { datetime: "2024-01-01", open: "1", high: "1", low: "1", close: "1" },
  ]);
  assert.equal(candle.timestamp, Date.UTC(2024, 0, 1, 0, 0, 0));
});

test("normalizeTwelveDataCandles: missing volume stays undefined, not fabricated", () => {
  const [candle] = normalizeTwelveDataCandles([
    { datetime: "2024-01-01", open: "1", high: "1", low: "1", close: "1" },
  ]);
  assert.equal(candle.volume, undefined);
});

test("normalizeTwelveDataCandles: malformed datetime produces a non-finite timestamp (caught by validation, not silently dropped here)", () => {
  const [candle] = normalizeTwelveDataCandles([
    { datetime: "not-a-date", open: "1", high: "1", low: "1", close: "1" },
  ]);
  assert.equal(Number.isFinite(candle.timestamp), false);
});

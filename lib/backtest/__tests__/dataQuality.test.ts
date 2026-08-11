import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAndCleanCandles } from "../dataQuality.ts";
import type { Candle } from "../../../types/trading.ts";

const HOUR_MS = 60 * 60 * 1000;

function candle(overrides: Partial<Candle> = {}): Candle {
  return { timestamp: 0, open: 100, high: 101, low: 99, close: 100, ...overrides };
}

test("validateAndCleanCandles: empty input reports NO_DATA", () => {
  const { validCandles, quality } = validateAndCleanCandles([], "XAU/USD", "1H");
  assert.equal(validCandles.length, 0);
  assert.equal(quality.status, "NO_DATA");
  assert.equal(quality.coverageStart, null);
  assert.equal(quality.coverageEnd, null);
});

test("validateAndCleanCandles: clean sequential data is GOOD with zero issues", () => {
  const candles = Array.from({ length: 10 }, (_, i) =>
    candle({ timestamp: i * HOUR_MS, open: 100, high: 101, low: 99, close: 100 })
  );
  const { validCandles, quality } = validateAndCleanCandles(candles, "XAU/USD", "1H");
  assert.equal(validCandles.length, 10);
  assert.equal(quality.status, "GOOD");
  assert.equal(quality.invalidCount, 0);
  assert.equal(quality.duplicateCount, 0);
  assert.equal(quality.missingIntervals, 0);
});

test("validateAndCleanCandles: rejects non-positive OHLC values", () => {
  const candles = [
    candle({ timestamp: 0 }),
    candle({ timestamp: HOUR_MS, open: -5 }),
    candle({ timestamp: 2 * HOUR_MS, close: 0 }),
  ];
  const { validCandles, quality } = validateAndCleanCandles(candles, "XAU/USD", "1H");
  assert.equal(validCandles.length, 1);
  assert.equal(quality.invalidCount, 2);
});

test("validateAndCleanCandles: rejects high below max(open, close) and low above min(open, close)", () => {
  const candles = [
    candle({ timestamp: 0 }),
    candle({ timestamp: HOUR_MS, open: 100, close: 105, high: 102 }), // high < close
    candle({ timestamp: 2 * HOUR_MS, open: 100, close: 95, low: 97 }), // low > close
  ];
  const { validCandles, quality } = validateAndCleanCandles(candles, "XAU/USD", "1H");
  assert.equal(validCandles.length, 1);
  assert.equal(quality.invalidCount, 2);
});

test("validateAndCleanCandles: detects and drops duplicate timestamps, keeping the first", () => {
  const first = candle({ timestamp: 0, close: 100, high: 101, low: 99 });
  const duplicate = candle({ timestamp: 0, close: 100.5, high: 101, low: 99 }); // still valid OHLC, same timestamp
  const { validCandles, quality } = validateAndCleanCandles(
    [first, duplicate, candle({ timestamp: HOUR_MS })],
    "XAU/USD",
    "1H"
  );
  assert.equal(validCandles.length, 2);
  assert.equal(quality.duplicateCount, 1);
  assert.equal(validCandles[0].close, 100); // first occurrence kept, not the duplicate's value
});

test("validateAndCleanCandles: sorts out-of-order input chronologically", () => {
  const candles = [
    candle({ timestamp: 2 * HOUR_MS }),
    candle({ timestamp: 0 }),
    candle({ timestamp: HOUR_MS }),
  ];
  const { validCandles } = validateAndCleanCandles(candles, "XAU/USD", "1H");
  assert.deepEqual(
    validCandles.map((c) => c.timestamp),
    [0, HOUR_MS, 2 * HOUR_MS]
  );
});

test("validateAndCleanCandles: detects gaps as missing intervals without inventing candles", () => {
  const candles = [
    candle({ timestamp: 0 }),
    candle({ timestamp: HOUR_MS }),
    candle({ timestamp: 5 * HOUR_MS }), // gap of 4 intervals -> 3 missing candles between
  ];
  const { validCandles, quality } = validateAndCleanCandles(candles, "XAU/USD", "1H");
  assert.equal(validCandles.length, 3); // no candles invented
  assert.equal(quality.missingIntervals, 3);
});

test("validateAndCleanCandles: status degrades from GOOD to FAIR to POOR as issues accumulate", () => {
  const clean = Array.from({ length: 100 }, (_, i) => candle({ timestamp: i * HOUR_MS }));

  const mostlyClean = [...clean, candle({ timestamp: -1, open: -5 })]; // 1 invalid out of 101
  const { quality: fair } = validateAndCleanCandles(mostlyClean, "XAU/USD", "1H");
  assert.equal(fair.status, "FAIR");

  const heavilyInvalid = [
    ...clean.slice(0, 10),
    ...Array.from({ length: 20 }, (_, i) => candle({ timestamp: 1000 + i, open: -1 })),
  ];
  const { quality: poor } = validateAndCleanCandles(heavilyInvalid, "XAU/USD", "1H");
  assert.equal(poor.status, "POOR");
});

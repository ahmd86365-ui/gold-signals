import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeTwelveDataCandles, normalizeTwelveDataQuote } from "../providers/twelveData/normalize.ts";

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

test("normalizeTwelveDataQuote: converts string fields to numbers", () => {
  const quote = normalizeTwelveDataQuote({
    symbol: "XAU/USD",
    close: "2050.10",
    open: "2040.00",
    high: "2055.40",
    low: "2038.00",
    previous_close: "2042.00",
    percent_change: "0.40",
    datetime: "2024-01-01 13:30:00",
    is_market_open: true,
  });
  assert.equal(quote.symbol, "XAUUSD");
  assert.equal(quote.price, 2050.1);
  assert.equal(quote.open, 2040);
  assert.equal(quote.high, 2055.4);
  assert.equal(quote.low, 2038);
  assert.equal(quote.previousClose, 2042);
  assert.equal(quote.changePercent, 0.4);
  assert.equal(quote.isMarketOpen, true);
  assert.equal(quote.timestamp, Date.UTC(2024, 0, 1, 13, 30, 0));
});

test("normalizeTwelveDataQuote: is_market_open is read as-is, not defaulted to open", () => {
  const quote = normalizeTwelveDataQuote({
    symbol: "XAU/USD",
    close: "1",
    open: "1",
    high: "1",
    low: "1",
    previous_close: "1",
    percent_change: "0",
    datetime: "2024-01-01",
    is_market_open: false,
  });
  assert.equal(quote.isMarketOpen, false);
});

test("normalizeTwelveDataQuote: prefers last_quote_at (Unix seconds) over the day-only datetime field", () => {
  // Real Twelve Data /quote responses for XAU/USD return `datetime` as a bare
  // date ("2026-08-14", no time) but a precise `last_quote_at` epoch-seconds
  // field — using `datetime` alone made every live quote parse to midnight
  // UTC and read as stale for the rest of the day regardless of freshness.
  const lastQuoteAtSeconds = 1_786_715_220;
  const quote = normalizeTwelveDataQuote({
    symbol: "XAU/USD",
    close: "1",
    open: "1",
    high: "1",
    low: "1",
    previous_close: "1",
    percent_change: "0",
    datetime: "2026-08-14",
    last_quote_at: lastQuoteAtSeconds,
    is_market_open: true,
  });
  assert.equal(quote.timestamp, lastQuoteAtSeconds * 1000);
});

test("normalizeTwelveDataQuote: falls back to the datetime field when last_quote_at is absent", () => {
  const quote = normalizeTwelveDataQuote({
    symbol: "XAU/USD",
    close: "1",
    open: "1",
    high: "1",
    low: "1",
    previous_close: "1",
    percent_change: "0",
    datetime: "2024-01-01 13:30:00",
    is_market_open: true,
  });
  assert.equal(quote.timestamp, Date.UTC(2024, 0, 1, 13, 30, 0));
});

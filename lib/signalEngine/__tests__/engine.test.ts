import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateMarketSignal } from "../engine.ts";
import { buildBearishCandlesByTimeframe, buildBullishCandlesByTimeframe, buildTrendCandles } from "./fixtures.ts";
import type { LiveQuote } from "../../../types/trading.ts";

function freshQuote(overrides: Partial<LiveQuote> = {}): LiveQuote {
  return {
    symbol: "XAUUSD",
    price: 2000,
    changePercent: 0.1,
    open: 1998,
    high: 2005,
    low: 1995,
    previousClose: 1997,
    isMarketOpen: true,
    timestamp: Date.now(),
    ...overrides,
  };
}

test("1. strong bullish alignment across timeframes produces a BUY", () => {
  const candlesByTimeframe = buildBullishCandlesByTimeframe();
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: false,
    quote: freshQuote(),
    candlesByTimeframe,
  });
  assert.equal(signal.direction, "BUY");
  assert.ok(signal.quality > 0);
  assert.ok(signal.agreement.agreeing >= 2);
});

test("2. strong bearish alignment across timeframes produces a SELL", () => {
  const candlesByTimeframe = buildBearishCandlesByTimeframe();
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: false,
    quote: freshQuote(),
    candlesByTimeframe,
  });
  assert.equal(signal.direction, "SELL");
  assert.ok(signal.quality > 0);
  assert.ok(signal.agreement.agreeing >= 2);
});

test("4. insufficient candle history produces NO_TRADE, not a fabricated signal", () => {
  const shortCandles = buildTrendCandles({ count: 20, startPrice: 2000, driftPerCandle: 1 });
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: false,
    quote: freshQuote(),
    candlesByTimeframe: { "1H": shortCandles },
  });
  assert.equal(signal.direction, "NEUTRAL");
  assert.match(signal.reasons[0], /insufficient candle history/i);
});

test("5. stale live data produces NO_TRADE with an explicit stale reason", () => {
  const candlesByTimeframe = buildBullishCandlesByTimeframe();
  const staleQuote = freshQuote({ timestamp: Date.now() - 60 * 60 * 1000, isMarketOpen: true });
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: false,
    quote: staleQuote,
    candlesByTimeframe,
  });
  assert.equal(signal.direction, "NEUTRAL");
  assert.equal(signal.dataQuality, "STALE");
  assert.match(signal.reasons[0], /live market data is stale/i);
});

test("unavailable live data (fetch error) produces NO_TRADE, never a fabricated price", () => {
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: true,
    quote: null,
    candlesByTimeframe: {},
  });
  assert.equal(signal.direction, "NEUTRAL");
  assert.equal(signal.dataQuality, "UNAVAILABLE");
  assert.match(signal.reasons[0], /unavailable/i);
});

test("6. missing required indicator data (EMA200 not yet computable) produces NO_TRADE", () => {
  // Enough candles for RSI/MACD/ATR/ADX (all need well under 50) but short of the 200 EMA200 needs.
  const midLengthCandles = buildTrendCandles({ count: 120, startPrice: 2000, driftPerCandle: 1 });
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: false,
    quote: freshQuote(),
    candlesByTimeframe: { "1H": midLengthCandles },
  });
  assert.equal(signal.direction, "NEUTRAL");
  assert.match(signal.reasons[0], /missing required indicator data/i);
});

test("7. demo source is always marked DEMO, never LIVE", () => {
  const candlesByTimeframe = buildBullishCandlesByTimeframe();
  const signal = evaluateMarketSignal({
    source: "DEMO",
    hasError: false,
    quote: null,
    candlesByTimeframe,
  });
  assert.equal(signal.dataQuality, "DEMO");
});

test("8. live source with a fresh quote is marked LIVE", () => {
  const candlesByTimeframe = buildBullishCandlesByTimeframe();
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: false,
    quote: freshQuote(),
    candlesByTimeframe,
  });
  assert.equal(signal.dataQuality, "LIVE");
});

test("9 & 10. identical input candles always produce an identical signal", () => {
  const candlesByTimeframe = buildBullishCandlesByTimeframe();
  const quote = freshQuote();
  const input = { source: "LIVE" as const, hasError: false, quote, candlesByTimeframe };

  const first = evaluateMarketSignal(input);
  const second = evaluateMarketSignal(input);

  assert.equal(first.direction, second.direction);
  assert.equal(first.quality, second.quality);
  assert.deepEqual(first.qualityBreakdown, second.qualityBreakdown);
  assert.deepEqual(first.agreement, second.agreement);
  assert.deepEqual(first.risk, second.risk);
  assert.deepEqual(
    first.strategyEvaluations.map((e) => ({ id: e.strategyId, state: e.state, score: e.score })),
    second.strategyEvaluations.map((e) => ({ id: e.strategyId, state: e.state, score: e.score }))
  );
});

test("11. TP/SL levels are deterministic for a given candle series and direction", () => {
  const candlesByTimeframe = buildBullishCandlesByTimeframe();
  const quote = freshQuote();
  const input = { source: "LIVE" as const, hasError: false, quote, candlesByTimeframe };

  const first = evaluateMarketSignal(input).risk;
  const second = evaluateMarketSignal(input).risk;

  assert.deepEqual(first, second);
  if (first.entry !== null) {
    assert.ok(first.stopLoss !== null && first.takeProfit1 !== null && first.takeProfit2 !== null);
  }
});

test("12. no fake historical performance numbers or guarantees appear anywhere in the output", () => {
  const candlesByTimeframe = buildBullishCandlesByTimeframe();
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: false,
    quote: freshQuote(),
    candlesByTimeframe,
  });

  const forbidden = /\b(win rate|guarantee[ds]?|chance of winning|\d+%\s*(chance|probability|win))/i;
  const allText = [
    ...signal.reasons,
    ...signal.evidence.confirmations,
    ...signal.evidence.weaknesses,
    ...signal.evidence.invalidation,
    ...signal.indicators.map((i) => i.reason),
    ...signal.strategyEvaluations.flatMap((e) => [...e.reasons, e.statusReason, ...e.invalidationReasons]),
  ].join(" ");

  assert.doesNotMatch(allText, forbidden);
});

test("data quality gates run before candle-history checks: stale takes precedence even with plenty of candles", () => {
  const candlesByTimeframe = buildBullishCandlesByTimeframe();
  const signal = evaluateMarketSignal({
    source: "LIVE",
    hasError: false,
    quote: freshQuote({ timestamp: Date.now() - 24 * 60 * 60 * 1000 }),
    candlesByTimeframe,
  });
  assert.equal(signal.dataQuality, "STALE");
  assert.equal(signal.direction, "NEUTRAL");
});

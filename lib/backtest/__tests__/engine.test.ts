import { test } from "node:test";
import assert from "node:assert/strict";
import { simulateTrades, checkPriceExit, computeTradeLevels } from "../engine.ts";
import type { Candle, StrategyResult, Timeframe } from "../../../types/trading.ts";
import type { BacktestConfig } from "../../../types/backtest.ts";
import type { StrategyModule } from "../../strategies/types.ts";

const HOUR_MS = 60 * 60 * 1000;

function buildFlatCandles(count: number): Candle[] {
  return Array.from({ length: count }, (_, i) => ({
    timestamp: i * HOUR_MS,
    open: 100,
    high: 100.5,
    low: 99.5,
    close: 100,
  }));
}

function baseConfig(overrides: Partial<BacktestConfig> = {}): BacktestConfig {
  return {
    timeframe: "1H" as Timeframe,
    risk: { initialCapital: 10000, riskPerTradePct: 1 },
    costs: { spread: 0, slippage: 0, commissionPerTrade: 0 },
    takeProfitTarget: "TP1",
    warmupCandles: 0,
    ...overrides,
  };
}

/** A strategy that goes BULLISH only when the LAST candle it can see has close > 150. */
function makeMarkerStrategy(): StrategyModule {
  return {
    id: "marker",
    name: "Marker Strategy",
    description: "test double",
    status: "ACTIVE",
    run(candles: Candle[], timeframe: Timeframe): StrategyResult {
      const last = candles[candles.length - 1];
      const direction = last.close > 150 ? "BULLISH" : "NEUTRAL";
      return {
        id: "marker",
        strategy: "Marker Strategy",
        direction,
        score: direction === "NEUTRAL" ? 0 : 80,
        timeframe,
        reasons: [],
        conditions: [],
        marketRegime: "NEUTRAL",
        status: "OK",
        timestamp: 0,
      };
    },
  };
}

test("no look-ahead bias: a future marker candle must not trigger an earlier entry", () => {
  const markerIndex = 210;
  const candles = buildFlatCandles(260).map((c, i) =>
    i === markerIndex ? { ...c, close: 200 } : c
  );

  const { trades } = simulateTrades(candles, makeMarkerStrategy(), baseConfig());

  for (const trade of trades) {
    assert.ok(
      trade.entryTime >= candles[markerIndex].timestamp,
      `trade opened at ${trade.entryTime}, before the marker candle at ${candles[markerIndex].timestamp} — look-ahead bias`
    );
  }
  // sanity: the marker did cause an entry once reached, proving the test itself is meaningful
  assert.ok(trades.some((t) => t.entryTime === candles[markerIndex].timestamp));
});

test("determinism: running the same simulation twice yields identical trades", () => {
  const candles = buildFlatCandles(260).map((c, i) => (i === 50 ? { ...c, close: 200 } : c));
  const strategy = makeMarkerStrategy();
  const config = baseConfig();

  const run1 = simulateTrades(candles, strategy, config);
  const run2 = simulateTrades(candles, strategy, config);

  assert.deepEqual(run1.trades, run2.trades);
  assert.deepEqual(run1.equityCurve, run2.equityCurve);
});

test("warmup is respected: no candles are evaluated below warmupCandles", () => {
  const candles = buildFlatCandles(50).map((c, i) => (i === 10 ? { ...c, close: 200 } : c));
  const { trades } = simulateTrades(candles, makeMarkerStrategy(), baseConfig({ warmupCandles: 40 }));
  assert.equal(trades.length, 0);
});

test("ambiguous candle handling: SL and TP both touched in one candle resolves to STOP_LOSS (BUY)", () => {
  const position = { direction: "BUY" as const, stopLoss: 95 };
  const candle: Candle = { timestamp: 0, open: 100, high: 115, low: 90, close: 100 };
  const result = checkPriceExit(position, candle, 110, "TP1");
  assert.ok(result);
  assert.equal(result?.reason, "STOP_LOSS");
  assert.equal(result?.exitPrice, 95);
});

test("ambiguous candle handling: SL and TP both touched in one candle resolves to STOP_LOSS (SELL)", () => {
  const position = { direction: "SELL" as const, stopLoss: 105 };
  const candle: Candle = { timestamp: 0, open: 100, high: 110, low: 85, close: 100 };
  const result = checkPriceExit(position, candle, 90, "TP1");
  assert.ok(result);
  assert.equal(result?.reason, "STOP_LOSS");
  assert.equal(result?.exitPrice, 105);
});

test("checkPriceExit: take-profit only is reported with the configured target reason", () => {
  const position = { direction: "BUY" as const, stopLoss: 95 };
  const candle: Candle = { timestamp: 0, open: 100, high: 121, low: 100, close: 120 };
  const result = checkPriceExit(position, candle, 120, "TP2");
  assert.ok(result);
  assert.equal(result?.reason, "TP2");
  assert.equal(result?.exitPrice, 120);
});

test("checkPriceExit: no exit when neither level is touched", () => {
  const position = { direction: "BUY" as const, stopLoss: 95 };
  const candle: Candle = { timestamp: 0, open: 100, high: 101, low: 99, close: 100 };
  const result = checkPriceExit(position, candle, 110, "TP1");
  assert.equal(result, null);
});

test("computeTradeLevels: risk distance derives from trailing candle range, not future candles", () => {
  const candles = buildFlatCandles(20).map((c) => ({ ...c, high: 101, low: 99 }));
  const levels = computeTradeLevels(candles, 15, "BUY");
  const expectedRiskDistance = Math.max(2 * 1.5, 100 * 0.001); // avg range 2, floor 0.1%
  assert.ok(Math.abs(levels.stopLoss - (100 - expectedRiskDistance)) < 1e-9);
  assert.ok(Math.abs(levels.takeProfit1 - (100 + expectedRiskDistance * 1.5)) < 1e-9);
});

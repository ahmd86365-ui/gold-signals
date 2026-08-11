import { test } from "node:test";
import assert from "node:assert/strict";
import { rankStrategies, scoreStrategy, MINIMUM_TRADES_FOR_RANKING } from "../ranking.ts";
import type { BacktestMetrics } from "../../../types/backtest.ts";

function makeMetrics(overrides: Partial<BacktestMetrics>): BacktestMetrics {
  return {
    totalTrades: 50,
    winningTrades: 30,
    losingTrades: 20,
    breakEvenTrades: 0,
    winRate: 60,
    grossProfit: 3000,
    grossLoss: 1500,
    netProfit: 1500,
    profitFactor: 2,
    averageTrade: 30,
    averageR: 0.5,
    expectancy: 30,
    maxDrawdown: 500,
    maxDrawdownPct: 5,
    bestTrade: 400,
    worstTrade: -200,
    winningStreak: 4,
    losingStreak: 3,
    totalReturnPct: 15,
    initialCapital: 10000,
    finalCapital: 11500,
    ...overrides,
  };
}

test("minimum sample threshold: fewer trades than the threshold is always INSUFFICIENT_SAMPLE", () => {
  const metrics = makeMetrics({ totalTrades: 29, profitFactor: 5, totalReturnPct: 50, averageR: 2 });
  const result = scoreStrategy("s1", "Strategy One", metrics, MINIMUM_TRADES_FOR_RANKING);
  assert.equal(result.status, "INSUFFICIENT_SAMPLE");
});

test("minimum sample threshold: meeting the threshold allows a real status", () => {
  const metrics = makeMetrics({ totalTrades: 30 });
  const result = scoreStrategy("s1", "Strategy One", metrics, MINIMUM_TRADES_FOR_RANKING);
  assert.notEqual(result.status, "INSUFFICIENT_SAMPLE");
  assert.ok(result.historicalScore !== null);
});

test("minimum sample threshold is configurable", () => {
  const metrics = makeMetrics({ totalTrades: 10 });
  const lenient = scoreStrategy("s1", "Strategy One", metrics, 5);
  const strict = scoreStrategy("s1", "Strategy One", metrics, 50);
  assert.notEqual(lenient.status, "INSUFFICIENT_SAMPLE");
  assert.equal(strict.status, "INSUFFICIENT_SAMPLE");
});

test("ranking is not a win-rate popularity contest: strong expectancy beats a high win rate with bad losses", () => {
  const highWinRateButBadLosses = makeMetrics({
    totalTrades: 100,
    winningTrades: 90,
    losingTrades: 10,
    winRate: 90,
    grossProfit: 900,
    grossLoss: 4000, // a few huge losses
    netProfit: -3100,
    profitFactor: 900 / 4000,
    averageR: -0.5,
    totalReturnPct: -31,
    maxDrawdownPct: 40,
  });
  const moderateWinRateGoodExpectancy = makeMetrics({
    totalTrades: 100,
    winningTrades: 55,
    losingTrades: 45,
    winRate: 55,
    grossProfit: 5500,
    grossLoss: 2000,
    netProfit: 3500,
    profitFactor: 2.75,
    averageR: 0.8,
    totalReturnPct: 35,
    maxDrawdownPct: 8,
  });

  const ranked = rankStrategies([
    { strategyId: "bad", strategyName: "90% Win Rate", metrics: highWinRateButBadLosses },
    { strategyId: "good", strategyName: "55% Win Rate", metrics: moderateWinRateGoodExpectancy },
  ]);

  const good = ranked.find((r) => r.strategyId === "good")!;
  const bad = ranked.find((r) => r.strategyId === "bad")!;
  assert.ok((good.historicalScore ?? 0) > (bad.historicalScore ?? 0));
  assert.equal(ranked[0].strategyId, "good");
});

test("ranking sorts sufficiently-sampled strategies before insufficient-sample ones, regardless of score", () => {
  const tinyButPerfect = makeMetrics({
    totalTrades: 3,
    winningTrades: 3,
    losingTrades: 0,
    profitFactor: null,
    grossLoss: 0,
    averageR: 3,
    totalReturnPct: 90,
    maxDrawdownPct: 0,
  });
  const modestButProven = makeMetrics({ totalTrades: 200, averageR: 0.3, totalReturnPct: 10 });

  const ranked = rankStrategies([
    { strategyId: "tiny", strategyName: "Tiny Sample", metrics: tinyButPerfect },
    { strategyId: "proven", strategyName: "Proven Sample", metrics: modestButProven },
  ]);

  assert.equal(ranked[0].strategyId, "proven");
  assert.notEqual(ranked[0].status, "INSUFFICIENT_SAMPLE");
  assert.equal(ranked[1].strategyId, "tiny");
  assert.equal(ranked[1].status, "INSUFFICIENT_SAMPLE");
});

test("zero trades produces a null score, not a fabricated number", () => {
  const metrics = makeMetrics({
    totalTrades: 0,
    winningTrades: 0,
    losingTrades: 0,
    winRate: null,
    grossProfit: 0,
    grossLoss: 0,
    netProfit: 0,
    profitFactor: null,
    averageTrade: null,
    averageR: null,
    expectancy: null,
    bestTrade: null,
    worstTrade: null,
    totalReturnPct: 0,
  });
  const result = scoreStrategy("empty", "Empty", metrics);
  assert.equal(result.historicalScore, null);
  assert.equal(result.status, "INSUFFICIENT_SAMPLE");
});

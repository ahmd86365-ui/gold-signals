import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMetrics, computeDrawdown, computeStreaks } from "../metrics.ts";
import type { BacktestTrade, EquityPoint } from "../../../types/backtest.ts";

function makeTrade(overrides: Partial<BacktestTrade>): BacktestTrade {
  return {
    strategyId: "test",
    direction: "BUY",
    entryTime: 0,
    entryPrice: 100,
    stopLoss: 95,
    takeProfit1: 110,
    takeProfit2: 120,
    exitTime: 1,
    exitPrice: 110,
    exitReason: "TP1",
    result: "WIN",
    riskAmount: 100,
    pnl: 200,
    rMultiple: 2,
    regimeAtEntry: "TRENDING_BULLISH",
    ...overrides,
  };
}

test("computeMetrics: no trades returns nulls, not fabricated zeros", () => {
  const m = computeMetrics([], [], 10000);
  assert.equal(m.totalTrades, 0);
  assert.equal(m.winRate, null);
  assert.equal(m.profitFactor, null);
  assert.equal(m.averageR, null);
  assert.equal(m.expectancy, null);
  assert.equal(m.bestTrade, null);
  assert.equal(m.worstTrade, null);
  assert.equal(m.finalCapital, 10000);
});

test("computeMetrics: win rate, profit factor, expectancy from known trades", () => {
  const trades = [
    makeTrade({ pnl: 200, rMultiple: 2, result: "WIN" }),
    makeTrade({ pnl: 200, rMultiple: 2, result: "WIN" }),
    makeTrade({ pnl: -100, rMultiple: -1, result: "LOSS" }),
  ];
  const equity: EquityPoint[] = [
    { timestamp: 1, equity: 10200 },
    { timestamp: 2, equity: 10400 },
    { timestamp: 3, equity: 10300 },
  ];
  const m = computeMetrics(trades, equity, 10000);

  assert.equal(m.totalTrades, 3);
  assert.equal(m.winningTrades, 2);
  assert.equal(m.losingTrades, 1);
  assert.equal(m.winRate, (2 / 3) * 100);
  assert.equal(m.grossProfit, 400);
  assert.equal(m.grossLoss, 100);
  assert.equal(m.netProfit, 300);
  assert.equal(m.profitFactor, 4); // 400 / 100
  assert.equal(m.averageR, (2 + 2 - 1) / 3);

  // expectancy = (2/3 * avgWin) - (1/3 * avgLoss); avgWin=200, avgLoss=100
  const expected = (2 / 3) * 200 - (1 / 3) * 100;
  assert.ok(m.expectancy !== null);
  assert.ok(Math.abs((m.expectancy as number) - expected) < 1e-9);

  assert.equal(m.bestTrade, 200);
  assert.equal(m.worstTrade, -100);
  assert.equal(m.finalCapital, 10300);
  assert.equal(m.totalReturnPct, 3);
});

test("computeMetrics: profit factor is null (not Infinity) when there are no losing trades", () => {
  const trades = [makeTrade({ pnl: 200 }), makeTrade({ pnl: 150 })];
  const equity: EquityPoint[] = [
    { timestamp: 1, equity: 10200 },
    { timestamp: 2, equity: 10350 },
  ];
  const m = computeMetrics(trades, equity, 10000);
  assert.equal(m.profitFactor, null);
  assert.equal(m.grossLoss, 0);
});

test("computeDrawdown: tracks peak-to-trough correctly", () => {
  const equity: EquityPoint[] = [
    { timestamp: 1, equity: 10000 },
    { timestamp: 2, equity: 11000 }, // new peak
    { timestamp: 3, equity: 9500 }, // drawdown of 1500 from peak 11000
    { timestamp: 4, equity: 10500 },
    { timestamp: 5, equity: 12000 }, // new peak
    { timestamp: 6, equity: 10800 }, // drawdown of 1200 from peak 12000
  ];
  const { maxDrawdown, maxDrawdownPct } = computeDrawdown(equity);
  assert.equal(maxDrawdown, 1500);
  assert.ok(Math.abs(maxDrawdownPct - (1500 / 11000) * 100) < 1e-9);
});

test("computeStreaks: longest winning and losing runs", () => {
  const trades = [
    makeTrade({ pnl: 10 }),
    makeTrade({ pnl: 10 }),
    makeTrade({ pnl: -10 }),
    makeTrade({ pnl: 10 }),
    makeTrade({ pnl: -10 }),
    makeTrade({ pnl: -10 }),
    makeTrade({ pnl: -10 }),
  ];
  const { winningStreak, losingStreak } = computeStreaks(trades);
  assert.equal(winningStreak, 2);
  assert.equal(losingStreak, 3);
});

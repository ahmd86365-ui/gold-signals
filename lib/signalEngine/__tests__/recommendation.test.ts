import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRecommendation } from "../recommendation.ts";
import type { SignalDecision } from "../types.ts";

function decision(overrides: Partial<SignalDecision>): SignalDecision {
  return {
    direction: "BUY",
    quality: 85,
    qualityBreakdown: null,
    timeframe: "1H",
    dataQuality: "LIVE",
    marketRegime: "TRENDING_BULLISH",
    agreement: { agreeing: 3, total: 9 },
    evidence: { confirmations: ["Trend Following: bullish."], weaknesses: [], invalidation: [] },
    risk: { level: "MEDIUM", reasons: [], entry: 2010, stopLoss: 1995, takeProfit1: 2025, takeProfit2: 2040, atr: 10 },
    strategyEvaluations: [],
    marketCondition: {
      timeframes: [],
      unavailableTimeframes: [],
      aligned: 0,
      total: 0,
      dominant: "NEUTRAL",
      volatility: "NORMAL",
      volatilityReason: "test",
      trendStrength: "MODERATE",
      trendStrengthReason: "test",
    },
    indicators: [],
    reasons: ["3 of 9 active strategies agree on BUY."],
    generatedAt: Date.now(),
    ...overrides,
  };
}

test("recommendation: BUY direction maps straight through as the action", () => {
  const rec = buildRecommendation(decision({ direction: "BUY" }));
  assert.equal(rec.action, "BUY");
});

test("recommendation: SELL direction maps straight through as the action", () => {
  const rec = buildRecommendation(decision({ direction: "SELL" }));
  assert.equal(rec.action, "SELL");
});

test("recommendation: NEUTRAL direction becomes WAIT with NONE confidence", () => {
  const rec = buildRecommendation(
    decision({
      direction: "NEUTRAL",
      quality: 0,
      agreement: { agreeing: 0, total: 9 },
      evidence: { confirmations: [], weaknesses: [], invalidation: [] },
      risk: { level: "MEDIUM", reasons: [], entry: null, stopLoss: null, takeProfit1: null, takeProfit2: null, atr: null },
      reasons: ["No strategy currently shows an actionable setup."],
    })
  );

  assert.equal(rec.action, "WAIT");
  assert.equal(rec.confidence, "NONE");
});

test("recommendation: WAIT never invents entry/stop-loss/take-profit levels", () => {
  const rec = buildRecommendation(
    decision({
      direction: "NEUTRAL",
      risk: { level: "MEDIUM", reasons: [], entry: null, stopLoss: null, takeProfit1: null, takeProfit2: null, atr: null },
    })
  );

  assert.equal(rec.entry, null);
  assert.equal(rec.stopLoss, null);
  assert.equal(rec.takeProfit1, null);
  assert.equal(rec.takeProfit2, null);
});

test("recommendation: quality >= 80 is STRONG confidence", () => {
  const rec = buildRecommendation(decision({ direction: "BUY", quality: 80 }));
  assert.equal(rec.confidence, "STRONG");
});

test("recommendation: quality in [65, 80) is MODERATE confidence", () => {
  const rec = buildRecommendation(decision({ direction: "BUY", quality: 70 }));
  assert.equal(rec.confidence, "MODERATE");
});

test("recommendation: quality below 65 (but actionable) is WEAK confidence", () => {
  const rec = buildRecommendation(decision({ direction: "BUY", quality: 58 }));
  assert.equal(rec.confidence, "WEAK");
});

test("recommendation: passes through entry/SL/TP, timeframe, and agreement counts verbatim", () => {
  const rec = buildRecommendation(
    decision({
      direction: "BUY",
      timeframe: "1H",
      agreement: { agreeing: 5, total: 9 },
      risk: { level: "LOW", reasons: [], entry: 2100.5, stopLoss: 2080.25, takeProfit1: 2130.75, takeProfit2: 2160, atr: 12.5 },
    })
  );

  assert.equal(rec.confirmingStrategies, 5);
  assert.equal(rec.totalStrategies, 9);
  assert.equal(rec.timeframe, "1H");
  assert.equal(rec.entry, 2100.5);
  assert.equal(rec.stopLoss, 2080.25);
  assert.equal(rec.takeProfit1, 2130.75);
  assert.equal(rec.takeProfit2, 2160);
});

test("recommendation: reasons use per-strategy confirmations when available", () => {
  const rec = buildRecommendation(
    decision({
      direction: "BUY",
      evidence: {
        confirmations: ["Trend Following: EMA20 above EMA50 above EMA200.", "ORB 15m: breakout confirmed."],
        weaknesses: [],
        invalidation: [],
      },
      reasons: ["2 of 9 active strategies agree on BUY."],
    })
  );

  assert.deepEqual(rec.reasons, [
    "Trend Following: EMA20 above EMA50 above EMA200.",
    "ORB 15m: breakout confirmed.",
  ]);
});

test("recommendation: reasons fall back to the aggregate fusion reason when there are no per-strategy confirmations", () => {
  const rec = buildRecommendation(
    decision({
      direction: "NEUTRAL",
      evidence: { confirmations: [], weaknesses: ["Trend Following: no setup."], invalidation: [] },
      reasons: ["No strategy currently shows an actionable setup."],
    })
  );

  assert.deepEqual(rec.reasons, ["No strategy currently shows an actionable setup."]);
});

test("recommendation: score and dataQuality pass through from the signal decision", () => {
  const rec = buildRecommendation(decision({ quality: 73, dataQuality: "DEMO" }));
  assert.equal(rec.score, 73);
  assert.equal(rec.dataQuality, "DEMO");
});

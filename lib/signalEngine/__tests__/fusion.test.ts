import { test } from "node:test";
import assert from "node:assert/strict";
import { fuseStrategyEvaluations } from "../fusion.ts";
import type { MarketCondition, SignalQualityBreakdown, StrategyEvaluation } from "../types.ts";

const emptyBreakdown: SignalQualityBreakdown = {
  trendAlignment: 0,
  momentum: 0,
  volatility: 0,
  entryQuality: 0,
  higherTimeframe: 0,
  marketRegime: 0,
  total: 70,
};

function evaluation(overrides: Partial<StrategyEvaluation>): StrategyEvaluation {
  return {
    strategyId: "test-strategy",
    strategyName: "Test Strategy",
    direction: "BULLISH",
    state: "BUY",
    score: 70,
    scoreBreakdown: emptyBreakdown,
    timeframe: "1H",
    reasons: ["Conditions met."],
    invalidationReasons: ["Structure invalidated on a close against the trend."],
    requiredConditions: [],
    riskLevel: "MEDIUM",
    statusReason: "Conditions met.",
    ...overrides,
  };
}

const neutralCondition: MarketCondition = {
  timeframes: [],
  unavailableTimeframes: [],
  aligned: 0,
  total: 0,
  dominant: "NEUTRAL",
  volatility: "NORMAL",
  volatilityReason: "test",
  trendStrength: "MODERATE",
  trendStrengthReason: "test",
};

test("3. conflicting strategies (one BUY, one SELL) produce NO_TRADE, never a forced direction", () => {
  const evaluations = [
    evaluation({ strategyId: "trend-following", strategyName: "Trend Following", state: "BUY" }),
    evaluation({ strategyId: "breakout", strategyName: "Breakout", state: "SELL", direction: "BEARISH" }),
    evaluation({ strategyId: "ema-pullback", strategyName: "EMA Pullback", state: "NO_TRADE", direction: "NEUTRAL" }),
  ];

  const result = fuseStrategyEvaluations(evaluations, neutralCondition);

  assert.equal(result.direction, "NEUTRAL");
  assert.match(result.reasons[0], /disagreement is too high/i);
});

test("two agreeing strategies produce a BUY with agreement 2/3", () => {
  const evaluations = [
    evaluation({ strategyId: "trend-following", strategyName: "Trend Following", state: "BUY" }),
    evaluation({ strategyId: "breakout", strategyName: "Breakout", state: "BUY" }),
    evaluation({ strategyId: "ema-pullback", strategyName: "EMA Pullback", state: "NO_TRADE", direction: "NEUTRAL" }),
  ];

  const result = fuseStrategyEvaluations(evaluations, neutralCondition);

  assert.equal(result.direction, "BUY");
  assert.equal(result.agreement.agreeing, 2);
  assert.equal(result.agreement.total, 3);
  assert.ok(result.evidence.confirmations.length > 0);
});

test("a single agreeing strategy is not enough confirmation -> NO_TRADE", () => {
  const evaluations = [
    evaluation({ strategyId: "trend-following", strategyName: "Trend Following", state: "BUY" }),
    evaluation({ strategyId: "breakout", strategyName: "Breakout", state: "NO_TRADE", direction: "NEUTRAL" }),
    evaluation({ strategyId: "ema-pullback", strategyName: "EMA Pullback", state: "NO_TRADE", direction: "NEUTRAL" }),
  ];

  const result = fuseStrategyEvaluations(evaluations, neutralCondition);

  assert.equal(result.direction, "NEUTRAL");
  assert.match(result.reasons[0], /at least 2 independent strategies/i);
});

test("all strategies NO_TRADE -> NO_TRADE with an honest 'no setup' reason", () => {
  const evaluations = [
    evaluation({ strategyId: "trend-following", state: "NO_TRADE", direction: "NEUTRAL" }),
    evaluation({ strategyId: "breakout", state: "NO_TRADE", direction: "NEUTRAL" }),
    evaluation({ strategyId: "ema-pullback", state: "NO_TRADE", direction: "NEUTRAL" }),
  ];

  const result = fuseStrategyEvaluations(evaluations, neutralCondition);

  assert.equal(result.direction, "NEUTRAL");
  assert.match(result.reasons[0], /no strategy currently shows an actionable setup/i);
});

test("a conflicting higher timeframe overrides otherwise-agreeing strategies -> NO_TRADE", () => {
  const evaluations = [
    evaluation({ strategyId: "trend-following", strategyName: "Trend Following", state: "BUY" }),
    evaluation({ strategyId: "breakout", strategyName: "Breakout", state: "BUY" }),
  ];
  const conflictingCondition: MarketCondition = {
    ...neutralCondition,
    timeframes: [{ timeframe: "4H", direction: "BEARISH", reason: "4H EMA structure is bearish." }],
  };

  const result = fuseStrategyEvaluations(evaluations, conflictingCondition);

  assert.equal(result.direction, "NEUTRAL");
  assert.match(result.reasons[0], /4H timeframe conflicts/i);
});

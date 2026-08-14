import { test } from "node:test";
import assert from "node:assert/strict";
import { computeRiskAssessment } from "../riskAssessment.ts";
import { buildTrendCandles } from "./fixtures.ts";
import type { MarketCondition } from "../types.ts";

const normalCondition: Pick<MarketCondition, "volatility" | "trendStrength"> = {
  volatility: "NORMAL",
  trendStrength: "MODERATE",
};

test("NEUTRAL direction never computes trade levels", () => {
  const candles = buildTrendCandles({ count: 60, startPrice: 2000, driftPerCandle: 1 });
  const risk = computeRiskAssessment(candles, "NEUTRAL", normalCondition);
  assert.equal(risk.entry, null);
  assert.equal(risk.stopLoss, null);
  assert.equal(risk.takeProfit1, null);
  assert.equal(risk.takeProfit2, null);
});

test("BUY direction computes ATR-based levels with stop below entry and targets above", () => {
  const candles = buildTrendCandles({ count: 60, startPrice: 2000, driftPerCandle: 1 });
  const risk = computeRiskAssessment(candles, "BUY", normalCondition);
  assert.ok(risk.entry !== null && risk.stopLoss !== null && risk.takeProfit1 !== null && risk.takeProfit2 !== null);
  assert.ok(risk.stopLoss! < risk.entry!);
  assert.ok(risk.takeProfit1! > risk.entry!);
  assert.ok(risk.takeProfit2! > risk.takeProfit1!);
  assert.ok(risk.atr !== null && risk.atr! > 0);
});

test("SELL direction computes ATR-based levels with stop above entry and targets below", () => {
  const candles = buildTrendCandles({ count: 60, startPrice: 2000, driftPerCandle: -1 });
  const risk = computeRiskAssessment(candles, "SELL", normalCondition);
  assert.ok(risk.entry !== null && risk.stopLoss !== null && risk.takeProfit1 !== null && risk.takeProfit2 !== null);
  assert.ok(risk.stopLoss! > risk.entry!);
  assert.ok(risk.takeProfit1! < risk.entry!);
  assert.ok(risk.takeProfit2! < risk.takeProfit1!);
});

test("higher ATR (wider volatility) produces a wider stop distance", () => {
  const tight = buildTrendCandles({ count: 60, startPrice: 2000, driftPerCandle: 0.3 });
  const wide = buildTrendCandles({ count: 60, startPrice: 2000, driftPerCandle: 5 });
  const tightRisk = computeRiskAssessment(tight, "BUY", normalCondition);
  const wideRisk = computeRiskAssessment(wide, "BUY", normalCondition);
  const tightDistance = tightRisk.entry! - tightRisk.stopLoss!;
  const wideDistance = wideRisk.entry! - wideRisk.stopLoss!;
  assert.ok(wideDistance > tightDistance);
});

test("11. identical candles/direction/condition always produce identical levels", () => {
  const candles = buildTrendCandles({ count: 60, startPrice: 2000, driftPerCandle: 1 });
  const first = computeRiskAssessment(candles, "BUY", normalCondition);
  const second = computeRiskAssessment(candles, "BUY", normalCondition);
  assert.deepEqual(first, second);
});

test("EXTREME volatility is still classified HIGH risk, same as HIGH", () => {
  const candles = buildTrendCandles({ count: 60, startPrice: 2000, driftPerCandle: 1 });
  const extreme = computeRiskAssessment(candles, "BUY", { volatility: "EXTREME", trendStrength: "WEAK" });
  assert.equal(extreme.level, "HIGH");
});

test("low volatility with a strong trend is classified LOW risk", () => {
  const candles = buildTrendCandles({ count: 60, startPrice: 2000, driftPerCandle: 1 });
  const risk = computeRiskAssessment(candles, "BUY", { volatility: "LOW", trendStrength: "STRONG" });
  assert.equal(risk.level, "LOW");
});

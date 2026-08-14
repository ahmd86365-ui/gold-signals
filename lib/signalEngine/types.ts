import type { MarketBias, MarketRegime, SignalDirection, Timeframe } from "@/types/trading";

/**
 * Central type definitions for the Phase 7 real-time signal engine
 * (lib/signalEngine/*). Kept separate from types/trading.ts and
 * types/backtest.ts, which remain the Phase 1-6 domain types this engine
 * builds on top of, not replaces.
 *
 * IMPORTANT: nothing here represents a probability of profit or a
 * guarantee. Scores are internal, deterministic quality measures only —
 * see lib/signalEngine/fusion.ts.
 */

/**
 * Where the candles/quote behind a signal actually came from.
 * DEMO and LIVE must never be confused in the UI — see
 * lib/signalEngine/dataQuality.ts.
 */
export type DataQuality = "LIVE" | "STALE" | "DEMO" | "UNAVAILABLE";

export type IndicatorState = "BULLISH" | "BEARISH" | "NEUTRAL";

/** One structured, explainable technical-indicator reading. */
export interface IndicatorResult {
  id: string;
  label: string;
  value: number | null;
  state: IndicatorState;
  timeframe: Timeframe;
  reason: string;
}

/** A single timeframe's directional read, or UNAVAILABLE when that timeframe's candles don't exist/aren't sufficient — never fabricated. */
export type TimeframeDirection = "BULLISH" | "BEARISH" | "NEUTRAL" | "UNAVAILABLE";

export interface TimeframeCondition {
  timeframe: Timeframe;
  direction: TimeframeDirection;
  reason: string;
}

/** EXTREME is a hard NO_TRADE guard (see engine.ts) — distinct from HIGH, which is merely scored lower. */
export type VolatilityState = "LOW" | "NORMAL" | "HIGH" | "EXTREME";
export type TrendStrengthState = "WEAK" | "MODERATE" | "STRONG";

/**
 * Cross-timeframe market read. `aligned`/`total` only count timeframes
 * that were actually evaluable (see `unavailableTimeframes`) — alignment
 * is never claimed across data that doesn't exist.
 */
export interface MarketCondition {
  timeframes: TimeframeCondition[];
  unavailableTimeframes: Timeframe[];
  aligned: number;
  total: number;
  dominant: TimeframeDirection;
  volatility: VolatilityState;
  volatilityReason: string;
  trendStrength: TrendStrengthState;
  trendStrengthReason: string;
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

/** The deterministic 0-100 signal-quality rubric — see lib/signalEngine/strategyEvaluation.ts. Not a probability. */
export interface SignalQualityBreakdown {
  trendAlignment: number;
  momentum: number;
  volatility: number;
  entryQuality: number;
  higherTimeframe: number;
  marketRegime: number;
  total: number;
}

export type StrategyEvaluationState = "BUY" | "SELL" | "NO_TRADE";

/** One strategy's contribution to the fused signal, built from its real StrategyResult — never fabricated. */
export interface StrategyEvaluation {
  strategyId: string;
  strategyName: string;
  direction: MarketBias;
  state: StrategyEvaluationState;
  score: number;
  scoreBreakdown: SignalQualityBreakdown;
  timeframe: Timeframe;
  reasons: string[];
  invalidationReasons: string[];
  requiredConditions: string[];
  riskLevel: RiskLevel;
  statusReason: string;
}

export interface SignalEvidence {
  confirmations: string[];
  weaknesses: string[];
  invalidation: string[];
}

/** ATR/structure-derived trade levels. All null when the signal is NO_TRADE. */
export interface RiskAssessment {
  level: RiskLevel;
  reasons: string[];
  entry: number | null;
  stopLoss: number | null;
  takeProfit1: number | null;
  takeProfit2: number | null;
  atr: number | null;
}

export interface StrategyAgreement {
  agreeing: number;
  total: number;
}

/**
 * The final output of evaluateMarketSignal() (lib/signalEngine/engine.ts)
 * — the ONLY object UI components should read to render a signal. No UI
 * component computes trading logic itself.
 */
export interface SignalDecision {
  direction: SignalDirection;
  quality: number;
  qualityBreakdown: SignalQualityBreakdown | null;
  timeframe: Timeframe;
  dataQuality: DataQuality;
  marketRegime: MarketRegime;
  agreement: StrategyAgreement;
  evidence: SignalEvidence;
  risk: RiskAssessment;
  strategyEvaluations: StrategyEvaluation[];
  marketCondition: MarketCondition;
  indicators: IndicatorResult[];
  reasons: string[];
  generatedAt: number;
}

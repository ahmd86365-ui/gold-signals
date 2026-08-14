import type { Timeframe } from "@/types/trading";
import type { DataQuality, SignalDecision } from "./types.ts";

export type RecommendationAction = "BUY" | "SELL" | "WAIT";
export type RecommendationConfidence = "STRONG" | "MODERATE" | "WEAK" | "NONE";

/** Above this fused quality score, a BUY/SELL recommendation is labeled STRONG. */
export const RECOMMENDATION_STRONG_THRESHOLD = 80;
/** Above this fused quality score (but below STRONG), a BUY/SELL recommendation is labeled MODERATE; below it, WEAK. Mirrors the ACTIONABLE_SCORE_THRESHOLD floor in strategyEvaluation.ts, since a fused quality score never drops below what an individual actionable strategy needed to clear. */
export const RECOMMENDATION_MODERATE_THRESHOLD = 65;

/**
 * The single clean "primary recommendation" shape the dashboard's headline
 * card needs: one action, one confidence label, how many strategies
 * confirm it, and the trade levels if any. See
 * lib/signalEngine/types.ts's SignalDecision for the full explainable
 * breakdown this is derived from — nothing here is computed independently
 * of it.
 */
export interface Recommendation {
  action: RecommendationAction;
  confidence: RecommendationConfidence;
  /** The fused signal-quality score (0-100) — an internal alignment measure, not a probability of profit. */
  score: number;
  confirmingStrategies: number;
  totalStrategies: number;
  timeframe: Timeframe;
  dataQuality: DataQuality;
  /** All four null together when action is WAIT, or when ATR/structure data was unavailable — never backfilled. */
  entry: number | null;
  stopLoss: number | null;
  takeProfit1: number | null;
  takeProfit2: number | null;
  /** Concise, human-readable reasons — one per confirming strategy when available, otherwise the aggregate fusion reason(s). */
  reasons: string[];
}

function deriveConfidence(action: RecommendationAction, score: number): RecommendationConfidence {
  if (action === "WAIT") return "NONE";
  if (score >= RECOMMENDATION_STRONG_THRESHOLD) return "STRONG";
  if (score >= RECOMMENDATION_MODERATE_THRESHOLD) return "MODERATE";
  return "WEAK";
}

/**
 * Flattens a SignalDecision (lib/signalEngine/engine.ts) into the simple
 * BUY/SELL/WAIT shape a primary-recommendation UI needs. Purely a
 * presentation-ready repackaging — every field here is read directly from
 * the already-computed SignalDecision, never recomputed or invented. When
 * the decision is NEUTRAL (WAIT), entry/stopLoss/takeProfit are always
 * null (see lib/signalEngine/riskAssessment.ts) — this function does not
 * backfill or guess levels, and never fabricates confirming strategies.
 */
export function buildRecommendation(signal: SignalDecision): Recommendation {
  const action: RecommendationAction = signal.direction === "NEUTRAL" ? "WAIT" : signal.direction;
  const reasons = signal.evidence.confirmations.length > 0 ? signal.evidence.confirmations : signal.reasons;

  return {
    action,
    confidence: deriveConfidence(action, signal.quality),
    score: signal.quality,
    confirmingStrategies: signal.agreement.agreeing,
    totalStrategies: signal.agreement.total,
    timeframe: signal.timeframe,
    dataQuality: signal.dataQuality,
    entry: signal.risk.entry,
    stopLoss: signal.risk.stopLoss,
    takeProfit1: signal.risk.takeProfit1,
    takeProfit2: signal.risk.takeProfit2,
    reasons,
  };
}

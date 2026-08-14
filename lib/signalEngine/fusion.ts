import type { SignalDirection } from "@/types/trading";
import type { MarketCondition, SignalEvidence, StrategyAgreement, StrategyEvaluation } from "./types.ts";

/**
 * Combines individual StrategyEvaluations into one final signal.
 * Mirrors the same "prefer NO_TRADE over a forced signal" philosophy as
 * lib/signalFusion.ts (Phase 1-6), operating on the richer
 * StrategyEvaluation instead of the legacy StrategyResult.
 */
export const FUSION_MIN_AGREEMENT = 2;

export interface FusionResult {
  direction: SignalDirection;
  agreement: StrategyAgreement;
  evidence: SignalEvidence;
  reasons: string[];
  /** Best available quality even when NO_TRADE, for transparency — never presented as an actionable score. */
  quality: number;
}

function collectWeaknesses(evaluations: StrategyEvaluation[], evidence: SignalEvidence): void {
  for (const evaluation of evaluations) {
    if (evaluation.state === "NO_TRADE") {
      evidence.weaknesses.push(`${evaluation.strategyName}: ${evaluation.statusReason}`);
    }
  }
}

function bestQuality(evaluations: StrategyEvaluation[]): number {
  return evaluations.reduce((max, evaluation) => Math.max(max, evaluation.score), 0);
}

export function fuseStrategyEvaluations(
  evaluations: StrategyEvaluation[],
  condition: MarketCondition
): FusionResult {
  const buys = evaluations.filter((e) => e.state === "BUY");
  const sells = evaluations.filter((e) => e.state === "SELL");
  const evidence: SignalEvidence = { confirmations: [], weaknesses: [], invalidation: [] };

  if (buys.length > 0 && sells.length > 0) {
    collectWeaknesses(evaluations, evidence);
    return {
      direction: "NEUTRAL",
      agreement: { agreeing: Math.max(buys.length, sells.length), total: evaluations.length },
      evidence,
      reasons: [
        `Strategy disagreement is too high: ${buys.map((e) => e.strategyName).join(", ")} bullish vs ${sells
          .map((e) => e.strategyName)
          .join(", ")} bearish.`,
      ],
      quality: bestQuality(evaluations),
    };
  }

  const winningGroup = buys.length >= sells.length ? buys : sells;
  const winningDirection: SignalDirection =
    buys.length > sells.length ? "BUY" : sells.length > buys.length ? "SELL" : "NEUTRAL";

  if (winningDirection === "NEUTRAL" || winningGroup.length < FUSION_MIN_AGREEMENT) {
    collectWeaknesses(evaluations, evidence);
    return {
      direction: "NEUTRAL",
      agreement: { agreeing: winningGroup.length, total: evaluations.length },
      evidence,
      reasons: [
        winningGroup.length === 0
          ? "No strategy currently shows an actionable setup."
          : `Only ${winningGroup.length} of ${evaluations.length} strategies show an actionable setup; at least ${FUSION_MIN_AGREEMENT} independent strategies are required to confirm a signal.`,
      ],
      quality: bestQuality(evaluations),
    };
  }

  const targetDirection = winningDirection === "BUY" ? "BULLISH" : "BEARISH";
  const higherTimeframe =
    condition.timeframes.find((tf) => tf.timeframe === "4H") ??
    condition.timeframes.find((tf) => tf.timeframe === "1D");

  if (
    higherTimeframe &&
    higherTimeframe.direction !== "UNAVAILABLE" &&
    higherTimeframe.direction !== "NEUTRAL" &&
    higherTimeframe.direction !== targetDirection
  ) {
    collectWeaknesses(evaluations, evidence);
    evidence.weaknesses.push(`${higherTimeframe.timeframe} timeframe: ${higherTimeframe.reason}`);
    return {
      direction: "NEUTRAL",
      agreement: { agreeing: winningGroup.length, total: evaluations.length },
      evidence,
      reasons: [
        `${higherTimeframe.timeframe} timeframe conflicts with the ${winningDirection} direction shown by ${winningGroup.length} strateg${winningGroup.length === 1 ? "y" : "ies"}.`,
      ],
      quality: bestQuality(evaluations),
    };
  }

  for (const evaluation of winningGroup) {
    evidence.confirmations.push(`${evaluation.strategyName}: ${evaluation.reasons[0] ?? "conditions met."}`);
    evidence.invalidation.push(...evaluation.invalidationReasons);
    for (const condition of evaluation.requiredConditions) {
      evidence.weaknesses.push(`${evaluation.strategyName}: ${condition}`);
    }
  }
  collectWeaknesses(
    evaluations.filter((e) => !winningGroup.includes(e)),
    evidence
  );

  const quality = Math.round(winningGroup.reduce((sum, e) => sum + e.score, 0) / winningGroup.length);

  return {
    direction: winningDirection,
    agreement: { agreeing: winningGroup.length, total: evaluations.length },
    evidence,
    reasons: [
      `${winningGroup.length} of ${evaluations.length} active strategies agree on ${winningDirection} (${winningGroup
        .map((e) => e.strategyName)
        .join(", ")}).`,
    ],
    quality,
  };
}

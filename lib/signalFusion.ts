import type {
  FusionDecision,
  SignalFusionResult,
  StrategyResult,
} from "@/types/trading";

/**
 * Signal Fusion.
 *
 * Cross-checks every valid strategy result and prefers NO_TRADE over a
 * weak or forced signal:
 *   - Only strategies with status "OK" and a score at or above
 *     FUSION_MIN_SCORE count as a directional "vote".
 *   - If both bullish and bearish votes exist, strategies conflict -> NO_TRADE.
 *   - If at least FUSION_MIN_AGREEMENT strategies agree on one direction
 *     (and none conflict) -> BUY or SELL.
 *   - Otherwise there isn't enough independent confirmation -> NO_TRADE.
 */
export const FUSION_MIN_SCORE = 55;
export const FUSION_MIN_AGREEMENT = 2;

export function fuseSignals(results: StrategyResult[]): SignalFusionResult {
  const validResults = results.filter((result) => result.status === "OK");

  const buyStrategies = validResults.filter(
    (result) => result.direction === "BULLISH" && result.score >= FUSION_MIN_SCORE
  );
  const sellStrategies = validResults.filter(
    (result) => result.direction === "BEARISH" && result.score >= FUSION_MIN_SCORE
  );

  const reasons: string[] = [];
  let decision: FusionDecision = "NO_TRADE";

  if (buyStrategies.length > 0 && sellStrategies.length > 0) {
    decision = "NO_TRADE";
    reasons.push(
      `Strategies conflict: ${buyStrategies.map((r) => r.strategy).join(", ")} ${buyStrategies.length === 1 ? "shows" : "show"} bullish alignment while ${sellStrategies.map((r) => r.strategy).join(", ")} ${sellStrategies.length === 1 ? "shows" : "show"} bearish alignment.`
    );
  } else if (buyStrategies.length >= FUSION_MIN_AGREEMENT) {
    decision = "BUY";
    reasons.push(
      `${buyStrategies.length} of ${validResults.length} strategies show bullish alignment (${buyStrategies.map((r) => r.strategy).join(", ")}).`
    );
  } else if (sellStrategies.length >= FUSION_MIN_AGREEMENT) {
    decision = "SELL";
    reasons.push(
      `${sellStrategies.length} of ${validResults.length} strategies show bearish alignment (${sellStrategies.map((r) => r.strategy).join(", ")}).`
    );
  } else {
    decision = "NO_TRADE";
    const alignedCount = buyStrategies.length + sellStrategies.length;
    reasons.push(
      alignedCount === 0
        ? "No strategy currently shows a strong directional alignment."
        : `Only ${alignedCount} of ${validResults.length} strategies show strong directional alignment; at least ${FUSION_MIN_AGREEMENT} independent strategies are required to confirm a fused signal.`
    );
  }

  return {
    decision,
    reasons,
    agreeingCount: Math.max(buyStrategies.length, sellStrategies.length),
    conflictingCount:
      buyStrategies.length > 0 && sellStrategies.length > 0
        ? Math.min(buyStrategies.length, sellStrategies.length)
        : 0,
    timestamp: Date.now(),
  };
}

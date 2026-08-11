import type {
  AlignmentLabel,
  AlignmentRankingEntry,
  StrategyResult,
} from "@/types/trading";

/**
 * CURRENT MARKET ALIGNMENT ranking.
 *
 * Ranks strategies by their current alignment score. This is NOT a
 * historical performance ranking and is not a claim about future
 * profitability — it only reflects how strongly each strategy's
 * configured conditions currently align, derived entirely from the
 * deterministic conditions each strategy evaluated.
 */
export const ALIGNMENT_STRONG_THRESHOLD = 80;
export const ALIGNMENT_MODERATE_THRESHOLD = 55;
export const ALIGNMENT_WEAK_THRESHOLD = 30;

function labelAlignment(result: StrategyResult): AlignmentLabel {
  if (result.status !== "OK" || result.direction === "NEUTRAL") return "NONE";
  if (result.score >= ALIGNMENT_STRONG_THRESHOLD) return "STRONG";
  if (result.score >= ALIGNMENT_MODERATE_THRESHOLD) return "MODERATE";
  if (result.score >= ALIGNMENT_WEAK_THRESHOLD) return "WEAK";
  return "NONE";
}

export function rankCurrentMarketAlignment(
  results: StrategyResult[]
): AlignmentRankingEntry[] {
  return [...results]
    .sort((a, b) => b.score - a.score)
    .map((result, index) => ({
      rank: index + 1,
      strategyId: result.id,
      strategy: result.strategy,
      direction: result.direction,
      score: result.score,
      alignment: labelAlignment(result),
    }));
}

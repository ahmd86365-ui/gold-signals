import type {
  AlignmentRankingEntry,
  Candle,
  Signal,
  StrategyResult,
  Timeframe,
} from "@/types/trading";
import { buildDemoSignal } from "@/lib/demo/demoSignal";

export interface BestCurrentSetup {
  result: StrategyResult;
  ranking: AlignmentRankingEntry;
  signal: Signal;
}

/**
 * Selects the strongest currently aligned, actionable strategy result.
 *
 * This selects based on CURRENT technical alignment only (the ranking
 * engine's score) — it is not a claim that this strategy is historically
 * the most profitable one.
 */
export function selectBestCurrentSetup(
  results: StrategyResult[],
  ranking: AlignmentRankingEntry[],
  candles: Candle[],
  timeframe: Timeframe
): BestCurrentSetup | null {
  const topEntry = ranking.find(
    (entry) => entry.direction !== "NEUTRAL" && entry.alignment !== "NONE"
  );
  if (!topEntry) return null;

  const result = results.find((r) => r.id === topEntry.strategyId);
  if (!result) return null;

  const signal = buildDemoSignal(result, candles, timeframe);
  if (!signal) return null;

  return { result, ranking: topEntry, signal };
}

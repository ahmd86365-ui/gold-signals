import type { AlignmentRankingEntry, StrategyResult } from "@/types/trading";
import type { DisplaySource } from "@/lib/displaySource";
import { describeDisplaySource } from "@/lib/displaySource";
import { StrategyCard } from "@/components/analysis/StrategyCard";

interface StrategyAlignmentProps {
  ranking: AlignmentRankingEntry[];
  results: StrategyResult[];
  displaySource: DisplaySource;
}

/** Full ranked breakdown with per-strategy conditions — lives in Full Analysis. */
export function StrategyAlignment({ ranking, results, displaySource }: StrategyAlignmentProps) {
  const alignedCount = ranking.filter((entry) => entry.alignment !== "NONE").length;

  return (
    <div>
      <div className="mb-2 flex items-end justify-between">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          Current Market Alignment
        </p>
        <span className="text-xs text-text-muted">
          {alignedCount} / {ranking.length} aligned
        </span>
      </div>

      <p className="mb-5 max-w-2xl text-xs leading-5 text-text-muted">
        This ranking reflects how strongly each strategy&apos;s conditions
        currently align with {describeDisplaySource(displaySource)}. It is not
        a historical performance ranking and is not a claim about future
        profitability.
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        {ranking.map((entry) => {
          const result = results.find((r) => r.id === entry.strategyId);
          if (!result) return null;

          return (
            <StrategyCard
              key={entry.strategyId}
              rank={entry.rank}
              name={entry.strategy}
              timeframe={result.timeframe}
              direction={entry.direction}
              score={entry.score}
              alignment={entry.alignment}
              reasons={result.reasons}
            />
          );
        })}
      </div>
    </div>
  );
}

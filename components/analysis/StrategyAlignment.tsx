import type { AlignmentRankingEntry, StrategyResult } from "@/types/trading";
import { Badge, type BadgeTone } from "@/components/common/Badge";
import { StrategyCard } from "@/components/analysis/StrategyCard";

const ALIGNMENT_TONE: Record<string, BadgeTone> = {
  STRONG: "bullish",
  MODERATE: "neutral",
  WEAK: "muted",
  NONE: "muted",
};

/** Compact homepage teaser — top 3 ranked strategies, no score bars or reasons. */
export function StrategyTeaser({ ranking }: { ranking: AlignmentRankingEntry[] }) {
  const top = ranking.slice(0, 3);

  return (
    <div className="rounded-xl border border-line bg-surface-1 p-5">
      <p className="text-xs uppercase tracking-wider text-text-secondary">
        Strategy Alignment
      </p>
      <p className="mt-1 text-sm text-text-secondary">
        Strongest current setups
      </p>

      <ul className="mt-4 space-y-3">
        {top.map((entry) => (
          <li key={entry.strategyId} className="flex items-center justify-between text-sm">
            <span className="text-text-primary">
              #{entry.rank} {entry.strategy}
            </span>
            <Badge tone={ALIGNMENT_TONE[entry.alignment]}>{entry.alignment}</Badge>
          </li>
        ))}
      </ul>

      <a
        href="#full-analysis"
        className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-gold transition hover:text-gold-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        View All Strategies <span aria-hidden="true">→</span>
      </a>
    </div>
  );
}

interface StrategyAlignmentProps {
  ranking: AlignmentRankingEntry[];
  results: StrategyResult[];
}

/** Full ranked breakdown with per-strategy conditions — lives in Full Analysis. */
export function StrategyAlignment({ ranking, results }: StrategyAlignmentProps) {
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
        currently align with demo market data. It is not a historical
        performance ranking and is not a claim about future profitability.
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

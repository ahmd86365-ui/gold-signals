"use client";

import type { AlignmentRankingEntry, StrategyResult } from "@/types/trading";
import type { DisplaySource } from "@/lib/displaySource";
import { StrategyCard } from "@/components/analysis/StrategyCard";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface StrategyAlignmentProps {
  ranking: AlignmentRankingEntry[];
  results: StrategyResult[];
  displaySource: DisplaySource;
}

/** Full ranked breakdown with per-strategy conditions — lives in Full Analysis. */
export function StrategyAlignment({ ranking, results, displaySource }: StrategyAlignmentProps) {
  const t = useTranslations();
  const alignedCount = ranking.filter((entry) => entry.alignment !== "NONE").length;

  const dataSourceDescription =
    displaySource === "LIVE"
      ? t.dataSource.describeLive
      : displaySource === "STALE"
        ? t.dataSource.describeStale
        : t.dataSource.describeDemo;

  return (
    <div>
      <div className="mb-2 flex items-end justify-between">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          {t.strategyAlignment.title}
        </p>
        <span dir="ltr" className="text-xs text-text-muted">
          {t.strategyAlignment.aligned(alignedCount, ranking.length)}
        </span>
      </div>

      <p className="mb-5 max-w-2xl text-xs leading-5 text-text-muted">
        {t.strategyAlignment.note(dataSourceDescription)}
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

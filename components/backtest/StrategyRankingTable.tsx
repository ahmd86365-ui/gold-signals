"use client";

import type { StrategyRankingResult } from "@/types/backtest";
import { Badge, type BadgeTone } from "@/components/common/Badge";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface StrategyRankingTableProps {
  ranking: StrategyRankingResult[];
  sortBy: SortKey;
  /** Just the current timeframe — the sort-link href is built locally so the parent (a Server Component) never has to pass a function across the client boundary. */
  timeframe: string;
}

export type SortKey = "score" | "winRate" | "profitFactor" | "expectancy" | "drawdown";

const STATUS_TONE: Record<StrategyRankingResult["status"], BadgeTone> = {
  STRONG: "bullish",
  GOOD: "gold",
  NEUTRAL: "neutral",
  WEAK: "bearish",
  INSUFFICIENT_SAMPLE: "muted",
};

function formatPct(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)}%`;
}

function formatRatio(value: number | null): string {
  return value === null ? "—" : value.toFixed(2);
}

function formatCurrency(value: number | null): string {
  return value === null ? "—" : `$${value.toFixed(0)}`;
}

function buildSortHref(timeframe: string, key: SortKey): string {
  const url = new URLSearchParams();
  url.set("timeframe", timeframe);
  url.set("sort", key);
  return `/strategies?${url.toString()}`;
}

export function StrategyRankingTable({ ranking, sortBy, timeframe }: StrategyRankingTableProps) {
  const t = useTranslations();
  const s = t.strategyRankingTable;

  const columns: { key: SortKey; label: string }[] = [
    { key: "score", label: s.historicalScore },
    { key: "winRate", label: s.winRate },
    { key: "profitFactor", label: s.profitFactor },
    { key: "expectancy", label: s.expectancy },
    { key: "drawdown", label: s.maxDrawdown },
  ];

  return (
    <div className="glass-panel overflow-x-auto rounded-xl">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-surface-1/60 text-start text-[11px] uppercase tracking-wider text-text-secondary">
            <th className="px-3 py-2 font-medium">{s.rank}</th>
            <th className="px-3 py-2 font-medium">{s.strategy}</th>
            {columns.map((column) => (
              <th key={column.key} className="px-3 py-2 font-medium">
                <a
                  href={buildSortHref(timeframe, column.key)}
                  className={`rounded transition-colors duration-200 hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                    sortBy === column.key ? "text-gold" : ""
                  }`}
                >
                  {column.label} {sortBy === column.key ? "↓" : ""}
                </a>
              </th>
            ))}
            <th className="px-3 py-2 font-medium">{s.trades}</th>
            <th className="px-3 py-2 font-medium">{s.status}</th>
          </tr>
        </thead>
        <tbody>
          {ranking.map((entry) => {
            const strategyName =
              t.strategyNames[entry.strategyId as keyof typeof t.strategyNames] ?? entry.strategyName;
            return (
              <tr
                key={entry.strategyId}
                className="border-b border-line/60 text-text-secondary transition-colors duration-150 last:border-b-0 hover:bg-white/[0.03]"
              >
                <td className="px-3 py-2 text-text-primary tabular-nums">{entry.rank}</td>
                <td className="px-3 py-2 font-medium text-text-primary">{strategyName}</td>
                <td className="px-3 py-2 tabular-nums">
                  {entry.historicalScore === null ? "—" : entry.historicalScore}
                </td>
                <td className="px-3 py-2 tabular-nums">{formatPct(entry.metrics.winRate)}</td>
                <td className="px-3 py-2 tabular-nums">{formatRatio(entry.metrics.profitFactor)}</td>
                <td className="px-3 py-2 tabular-nums">{formatCurrency(entry.metrics.expectancy)}</td>
                <td className="px-3 py-2 tabular-nums">{formatPct(entry.metrics.maxDrawdownPct)}</td>
                <td className="px-3 py-2 tabular-nums">{entry.metrics.totalTrades}</td>
                <td className="px-3 py-2">
                  <Badge tone={STATUS_TONE[entry.status]}>{t.rankingStatus[entry.status]}</Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

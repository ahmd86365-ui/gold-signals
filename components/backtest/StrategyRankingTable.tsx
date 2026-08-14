import type { StrategyRankingResult } from "@/types/backtest";
import { Badge, type BadgeTone } from "@/components/common/Badge";

interface StrategyRankingTableProps {
  ranking: StrategyRankingResult[];
  sortBy: SortKey;
  buildSortHref: (key: SortKey) => string;
}

export type SortKey = "score" | "winRate" | "profitFactor" | "expectancy" | "drawdown";

const STATUS_TONE: Record<StrategyRankingResult["status"], BadgeTone> = {
  STRONG: "bullish",
  GOOD: "gold",
  NEUTRAL: "neutral",
  WEAK: "bearish",
  INSUFFICIENT_SAMPLE: "muted",
};

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "score", label: "Historical Score" },
  { key: "winRate", label: "Win Rate" },
  { key: "profitFactor", label: "Profit Factor" },
  { key: "expectancy", label: "Expectancy" },
  { key: "drawdown", label: "Max Drawdown" },
];

function formatPct(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)}%`;
}

function formatRatio(value: number | null): string {
  return value === null ? "—" : value.toFixed(2);
}

function formatCurrency(value: number | null): string {
  return value === null ? "—" : `$${value.toFixed(0)}`;
}

export function StrategyRankingTable({ ranking, sortBy, buildSortHref }: StrategyRankingTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-surface-1 text-start text-[11px] uppercase tracking-wider text-text-secondary">
            <th className="px-3 py-2 font-medium">#</th>
            <th className="px-3 py-2 font-medium">Strategy</th>
            {COLUMNS.map((column) => (
              <th key={column.key} className="px-3 py-2 font-medium">
                <a
                  href={buildSortHref(column.key)}
                  className={`rounded transition hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                    sortBy === column.key ? "text-gold" : ""
                  }`}
                >
                  {column.label} {sortBy === column.key ? "↓" : ""}
                </a>
              </th>
            ))}
            <th className="px-3 py-2 font-medium">Trades</th>
            <th className="px-3 py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {ranking.map((entry) => (
            <tr key={entry.strategyId} className="border-b border-line/60 text-text-secondary last:border-b-0">
              <td className="px-3 py-2 text-text-primary">{entry.rank}</td>
              <td className="px-3 py-2 font-medium text-text-primary">{entry.strategyName}</td>
              <td className="px-3 py-2">
                {entry.historicalScore === null ? "—" : entry.historicalScore}
              </td>
              <td className="px-3 py-2">{formatPct(entry.metrics.winRate)}</td>
              <td className="px-3 py-2">{formatRatio(entry.metrics.profitFactor)}</td>
              <td className="px-3 py-2">{formatCurrency(entry.metrics.expectancy)}</td>
              <td className="px-3 py-2">{formatPct(entry.metrics.maxDrawdownPct)}</td>
              <td className="px-3 py-2">{entry.metrics.totalTrades}</td>
              <td className="px-3 py-2">
                <Badge tone={STATUS_TONE[entry.status]}>{entry.status.replace("_", " ")}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

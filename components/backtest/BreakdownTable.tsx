import type { BacktestMetrics } from "@/types/backtest";

interface BreakdownRow {
  label: string;
  metrics: BacktestMetrics;
}

interface BreakdownTableProps {
  title: string;
  rows: BreakdownRow[];
  caveat?: string;
}

function formatPct(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)}%`;
}

function formatRatio(value: number | null): string {
  return value === null ? "—" : value.toFixed(2);
}

function formatR(value: number | null): string {
  return value === null ? "—" : `${value >= 0 ? "+" : ""}${value.toFixed(2)}R`;
}

/** Shared table for both per-regime and per-session performance breakdowns. */
export function BreakdownTable({ title, rows, caveat }: BreakdownTableProps) {
  if (rows.length === 0) {
    return (
      <div>
        <p className="text-xs uppercase tracking-wider text-text-secondary">{title}</p>
        <p className="mt-2 text-xs text-text-muted">No trades to break down yet.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-text-secondary">{title}</p>
      {caveat && <p className="mt-1 text-[11px] leading-4 text-text-muted">{caveat}</p>}

      <div className="mt-3 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-1 text-start text-[11px] uppercase tracking-wider text-text-secondary">
              <th className="px-3 py-2 font-medium">Segment</th>
              <th className="px-3 py-2 font-medium">Trades</th>
              <th className="px-3 py-2 font-medium">Win Rate</th>
              <th className="px-3 py-2 font-medium">Profit Factor</th>
              <th className="px-3 py-2 font-medium">Avg R</th>
              <th className="px-3 py-2 font-medium">Max DD</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line/60 text-text-secondary last:border-b-0">
                <td className="px-3 py-2 text-text-primary">{row.label}</td>
                <td className="px-3 py-2">{row.metrics.totalTrades}</td>
                <td className="px-3 py-2">{formatPct(row.metrics.winRate)}</td>
                <td className="px-3 py-2">{formatRatio(row.metrics.profitFactor)}</td>
                <td className="px-3 py-2">{formatR(row.metrics.averageR)}</td>
                <td className="px-3 py-2">{formatPct(row.metrics.maxDrawdownPct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import type { BacktestMetrics } from "@/types/backtest";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface BreakdownRow {
  label: string;
  metrics: BacktestMetrics;
}

interface BreakdownTableProps {
  titleKey: "byRegime" | "bySession";
  rows: BreakdownRow[];
  showSessionCaveat?: boolean;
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
export function BreakdownTable({ titleKey, rows, showSessionCaveat }: BreakdownTableProps) {
  const t = useTranslations();
  const s = t.breakdownTable;
  const title = t.backtestLabPage[titleKey];

  if (rows.length === 0) {
    return (
      <div>
        <p className="text-xs uppercase tracking-wider text-text-secondary">{title}</p>
        <p className="mt-2 text-xs text-text-muted">{s.noTradesYet}</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-text-secondary">{title}</p>
      {showSessionCaveat && (
        <p className="mt-1 text-[11px] leading-4 text-text-muted">{t.backtestLabPage.sessionCaveat}</p>
      )}

      <div className="glass-panel mt-3 overflow-x-auto rounded-xl">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-1/60 text-start text-[11px] uppercase tracking-wider text-text-secondary">
              <th className="px-3 py-2 font-medium">{s.segment}</th>
              <th className="px-3 py-2 font-medium">{s.trades}</th>
              <th className="px-3 py-2 font-medium">{s.winRate}</th>
              <th className="px-3 py-2 font-medium">{s.profitFactor}</th>
              <th className="px-3 py-2 font-medium">{s.avgR}</th>
              <th className="px-3 py-2 font-medium">{s.maxDD}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-line/60 text-text-secondary transition-colors duration-150 last:border-b-0 hover:bg-white/[0.03]"
              >
                <td className="px-3 py-2 text-text-primary">{row.label}</td>
                <td className="px-3 py-2 tabular-nums">{row.metrics.totalTrades}</td>
                <td className="px-3 py-2 tabular-nums">{formatPct(row.metrics.winRate)}</td>
                <td className="px-3 py-2 tabular-nums">{formatRatio(row.metrics.profitFactor)}</td>
                <td className="px-3 py-2 tabular-nums">{formatR(row.metrics.averageR)}</td>
                <td className="px-3 py-2 tabular-nums">{formatPct(row.metrics.maxDrawdownPct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

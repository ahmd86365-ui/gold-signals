"use client";

import type { BacktestMetrics } from "@/types/backtest";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface PerformanceSummaryProps {
  metrics: BacktestMetrics;
  minimumTradesForRanking: number;
}

function formatCurrency(value: number): string {
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function formatPct(value: number | null, digits = 1): string {
  return value === null ? "—" : `${value.toFixed(digits)}%`;
}

function formatR(value: number | null): string {
  return value === null ? "—" : `${value >= 0 ? "+" : ""}${value.toFixed(2)}R`;
}

function formatRatio(value: number | null): string {
  return value === null ? "—" : value.toFixed(2);
}

export function PerformanceSummary({ metrics, minimumTradesForRanking }: PerformanceSummaryProps) {
  const t = useTranslations();
  const s = t.performanceSummary;

  if (metrics.totalTrades === 0) {
    return (
      <div className="glass-panel rounded-xl p-6 text-center">
        <p className="text-sm font-medium text-text-primary">{s.insufficientTitle}</p>
        <p className="mt-2 text-xs text-text-muted">{s.insufficientBody}</p>
      </div>
    );
  }

  const tiles: { label: string; value: string }[] = [
    { label: s.totalTrades, value: String(metrics.totalTrades) },
    { label: s.winRate, value: formatPct(metrics.winRate) },
    { label: s.profitFactor, value: formatRatio(metrics.profitFactor) },
    { label: s.expectancy, value: formatCurrency(metrics.expectancy ?? 0) },
    { label: s.averageR, value: formatR(metrics.averageR) },
    { label: s.netReturn, value: formatPct(metrics.totalReturnPct) },
    { label: s.maxDrawdown, value: formatPct(metrics.maxDrawdownPct) },
    { label: s.netProfit, value: formatCurrency(metrics.netProfit) },
  ];

  return (
    <div>
      {metrics.totalTrades < minimumTradesForRanking && (
        <p className="mb-4 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-400">
          {s.sampleWarning(metrics.totalTrades, minimumTradesForRanking)}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className="glass-panel rounded-xl p-4 transition-colors duration-300 hover:border-line-strong"
          >
            <p className="text-[11px] uppercase tracking-wider text-text-secondary">
              {tile.label}
            </p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-text-primary">{tile.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-text-muted sm:grid-cols-4">
        <p>{s.winning}: {metrics.winningTrades}</p>
        <p>{s.losing}: {metrics.losingTrades}</p>
        <p>{s.bestTrade}: {formatCurrency(metrics.bestTrade ?? 0)}</p>
        <p>{s.worstTrade}: {formatCurrency(metrics.worstTrade ?? 0)}</p>
        <p>{s.winningStreak}: {metrics.winningStreak}</p>
        <p>{s.losingStreak}: {metrics.losingStreak}</p>
        <p>{s.initialCapital}: {formatCurrency(metrics.initialCapital)}</p>
        <p>{s.finalCapital}: {formatCurrency(metrics.finalCapital)}</p>
      </div>
    </div>
  );
}

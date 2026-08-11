import type { BacktestMetrics } from "@/types/backtest";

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
  if (metrics.totalTrades === 0) {
    return (
      <div className="rounded-xl border border-line bg-surface-1 p-6 text-center">
        <p className="text-sm font-medium text-text-primary">INSUFFICIENT DATA</p>
        <p className="mt-2 text-xs text-text-muted">
          No trades were generated under this configuration on the demo
          dataset. Try a different strategy or timeframe — the underlying
          candle series may be too short, or too flat, for this
          strategy&apos;s conditions to trigger.
        </p>
      </div>
    );
  }

  const tiles = [
    { label: "Total Trades", value: String(metrics.totalTrades) },
    { label: "Win Rate", value: formatPct(metrics.winRate) },
    { label: "Profit Factor", value: formatRatio(metrics.profitFactor) },
    { label: "Expectancy ($)", value: formatCurrency(metrics.expectancy ?? 0) },
    { label: "Average R", value: formatR(metrics.averageR) },
    { label: "Net Return", value: formatPct(metrics.totalReturnPct) },
    { label: "Max Drawdown", value: formatPct(metrics.maxDrawdownPct) },
    { label: "Net Profit", value: formatCurrency(metrics.netProfit) },
  ];

  return (
    <div>
      {metrics.totalTrades < minimumTradesForRanking && (
        <p className="mb-4 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-400">
          Sample size ({metrics.totalTrades} trades) is below the{" "}
          {minimumTradesForRanking}-trade minimum used for ranking — treat
          these numbers as illustrative, not reliable evidence.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl border border-line bg-surface-1 p-4">
            <p className="text-[11px] uppercase tracking-wider text-text-secondary">
              {tile.label}
            </p>
            <p className="mt-2 text-xl font-semibold text-text-primary">{tile.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-text-muted sm:grid-cols-4">
        <p>Winning: {metrics.winningTrades}</p>
        <p>Losing: {metrics.losingTrades}</p>
        <p>Best trade: {formatCurrency(metrics.bestTrade ?? 0)}</p>
        <p>Worst trade: {formatCurrency(metrics.worstTrade ?? 0)}</p>
        <p>Winning streak: {metrics.winningStreak}</p>
        <p>Losing streak: {metrics.losingStreak}</p>
        <p>Initial capital: {formatCurrency(metrics.initialCapital)}</p>
        <p>Final capital: {formatCurrency(metrics.finalCapital)}</p>
      </div>
    </div>
  );
}

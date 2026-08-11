import { Header } from "@/components/layout/Header";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Footer } from "@/components/layout/Footer";
import { DemoBacktestNotice } from "@/components/backtest/DemoBacktestNotice";
import { HistoricalBacktestNotice } from "@/components/backtest/HistoricalBacktestNotice";
import { ProviderErrorNotice } from "@/components/backtest/ProviderErrorNotice";
import { DataQualityPanel } from "@/components/backtest/DataQualityPanel";
import { BacktestConfigForm } from "@/components/backtest/BacktestConfigForm";
import { PerformanceSummary } from "@/components/backtest/PerformanceSummary";
import { EquityCurveChart } from "@/components/backtest/EquityCurveChart";
import { TradeHistoryTable } from "@/components/backtest/TradeHistoryTable";
import { BreakdownTable } from "@/components/backtest/BreakdownTable";
import { Badge } from "@/components/common/Badge";
import { STRATEGY_MODULES } from "@/lib/strategies";
import { demoMarketDataProvider } from "@/lib/backtest/dataProvider";
import { historicalXAUUSDProvider } from "@/lib/backtest/providers/twelveData/historicalXAUUSDProvider";
import { runStrategyBacktest } from "@/lib/backtest/compare";
import { scoreStrategy, MINIMUM_TRADES_FOR_RANKING } from "@/lib/backtest/ranking";
import { SESSION_PERFORMANCE_CAVEAT } from "@/lib/backtest/sessionPerformance";
import {
  DEMO_TIMEFRAMES,
  REAL_HISTORICAL_TIMEFRAMES,
  parseBacktestConfig,
  parseDataSource,
  parseDateRange,
  parseStrategyId,
} from "@/lib/backtest/parseConfig";

const ACTIVE_STRATEGIES = STRATEGY_MODULES.filter((s) => s.status === "ACTIVE" && s.run);

export default async function BacktestLabPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const dataSource = parseDataSource(params);
  const isReal = dataSource === "REAL_HISTORICAL";

  const strategyId = parseStrategyId(
    params,
    ACTIVE_STRATEGIES.map((s) => s.id),
    ACTIVE_STRATEGIES[0].id
  );
  const strategy = ACTIVE_STRATEGIES.find((s) => s.id === strategyId) ?? ACTIVE_STRATEGIES[0];
  const config = parseBacktestConfig(params, dataSource);
  const dateRange = parseDateRange(params);

  const provider = isReal ? historicalXAUUSDProvider : demoMarketDataProvider;
  const outcome = await runStrategyBacktest(strategy, provider, config, isReal ? dateRange : undefined);

  return (
    <main className="min-h-screen bg-surface-0 text-text-primary">
      <Header />

      <div className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12">
        <div className="border-b border-line pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">
            Advanced · Backtest Lab
          </p>
          <h1 className="mt-1 text-2xl font-semibold">Backtest Lab</h1>
          <p className="mt-2 max-w-2xl text-sm text-text-secondary">
            Simulates a strategy chronologically, without look-ahead bias, and
            reports exactly what happened — no optimized parameters, no
            cherry-picked results.
          </p>
        </div>

        <div className="mt-6">
          <BacktestConfigForm
            action="/backtest-lab"
            strategies={ACTIVE_STRATEGIES}
            timeframeOptions={isReal ? REAL_HISTORICAL_TIMEFRAMES : DEMO_TIMEFRAMES}
            selectedStrategyId={strategy.id}
            dataSource={dataSource}
            config={config}
            dateRange={dateRange}
          />
        </div>

        <div className="mt-6">
          {isReal ? <HistoricalBacktestNotice /> : <DemoBacktestNotice />}
        </div>

        {outcome.error ? (
          <div className="mt-6">
            <ProviderErrorNotice error={outcome.error} />
          </div>
        ) : (
          outcome.result && (
            <>
              <section className="mt-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-text-secondary">
                      Performance Summary
                    </p>
                    <p className="mt-1 text-sm text-text-secondary">
                      {strategy.name} · {config.timeframe} ·{" "}
                      {outcome.result.candleCount.toLocaleString()} candles
                    </p>
                  </div>
                  {(() => {
                    const ranking = scoreStrategy(strategy.id, strategy.name, outcome.result.metrics);
                    return (
                      <Badge tone={ranking.status === "INSUFFICIENT_SAMPLE" ? "muted" : "gold"}>
                        Historical Score: {ranking.historicalScore ?? "—"} (
                        {ranking.status.replace("_", " ")})
                      </Badge>
                    );
                  })()}
                </div>

                <PerformanceSummary
                  metrics={outcome.result.metrics}
                  minimumTradesForRanking={MINIMUM_TRADES_FOR_RANKING}
                />
              </section>

              <section className="mt-8">
                <p className="mb-3 text-xs uppercase tracking-wider text-text-secondary">
                  Data Quality
                </p>
                <DataQualityPanel quality={outcome.result.dataQuality} />
              </section>

              <section className="mt-8">
                <p className="mb-3 text-xs uppercase tracking-wider text-text-secondary">
                  Equity Curve
                </p>
                <EquityCurveChart
                  equityCurve={outcome.result.equityCurve}
                  initialCapital={config.risk.initialCapital}
                />
              </section>

              <section className="mt-8">
                <p className="mb-3 text-xs uppercase tracking-wider text-text-secondary">
                  Trade History
                </p>
                <TradeHistoryTable trades={outcome.result.trades} strategyName={strategy.name} />
              </section>

              <section className="mt-8 grid gap-8 lg:grid-cols-2">
                <BreakdownTable
                  title="Performance by Market Regime"
                  rows={outcome.result.regimePerformance.map((r) => ({
                    label: r.regime,
                    metrics: r.metrics,
                  }))}
                />
                <BreakdownTable
                  title="Performance by Trading Session"
                  rows={outcome.result.sessionPerformance.map((r) => ({
                    label: r.session,
                    metrics: r.metrics,
                  }))}
                  caveat={isReal ? undefined : SESSION_PERFORMANCE_CAVEAT}
                />
              </section>

              <section className="mt-8 rounded-xl border border-line bg-surface-1 p-5 text-xs leading-5 text-text-muted">
                <p className="mb-2 text-[11px] uppercase tracking-wider text-text-secondary">
                  Assumptions &amp; Reproducibility
                </p>
                <p>
                  Data source: {outcome.result.dataSourceLabel}
                  {outcome.result.dateRange
                    ? ` · ${outcome.result.dateRange.startDate} → ${outcome.result.dateRange.endDate}`
                    : ""}
                  . One open position at a time, no leverage. A candle that
                  touches both the stop loss and the take-profit target is
                  assumed to hit the stop loss first (conservative). Spread $
                  {config.costs.spread.toFixed(2)}/oz, slippage $
                  {config.costs.slippage.toFixed(2)}/oz, commission $
                  {config.costs.commissionPerTrade.toFixed(2)}/trade,
                  take-profit target {config.takeProfitTarget}, initial
                  capital ${config.risk.initialCapital.toLocaleString()}, risk{" "}
                  {config.risk.riskPerTradePct}% per trade.{" "}
                  {isReal
                    ? "This is a hypothetical historical backtest, not a live result, prediction or guarantee of future performance."
                    : "This is a demo backtest and is not representative of live market performance."}
                </p>
              </section>
            </>
          )
        )}
      </div>

      <Footer />
      <MobileNavigation />
    </main>
  );
}

import { Reveal } from "@/components/motion/Reveal";
import { DemoBacktestNotice } from "@/components/backtest/DemoBacktestNotice";
import { HistoricalBacktestNotice } from "@/components/backtest/HistoricalBacktestNotice";
import { ProviderErrorNotice } from "@/components/common/ProviderErrorNotice";
import { DataQualityPanel } from "@/components/backtest/DataQualityPanel";
import { BacktestConfigForm } from "@/components/backtest/BacktestConfigForm";
import { PerformanceSummary } from "@/components/backtest/PerformanceSummary";
import { EquityCurveChart } from "@/components/backtest/EquityCurveChart";
import { TradeHistoryTable } from "@/components/backtest/TradeHistoryTable";
import {
  BacktestLabPageIntro,
  BacktestLabSectionLabel,
  PerformanceSummaryHeader,
  BacktestLabAssumptions,
  RegimeBreakdownTable,
  SessionBreakdownTable,
} from "@/components/sections/BacktestLabPageText";
import { STRATEGY_MODULES } from "@/lib/strategies";
import { demoMarketDataProvider } from "@/lib/backtest/dataProvider";
import { historicalXAUUSDProvider } from "@/lib/backtest/providers/twelveData/historicalXAUUSDProvider";
import { runStrategyBacktest } from "@/lib/backtest/compare";
import { scoreStrategy, MINIMUM_TRADES_FOR_RANKING } from "@/lib/backtest/ranking";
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
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12">
        <Reveal>
          <BacktestLabPageIntro />
        </Reveal>

        <Reveal delay={100} className="mt-6">
          <BacktestConfigForm
            action="/backtest-lab"
            strategies={ACTIVE_STRATEGIES.map((s) => ({ id: s.id, name: s.name }))}
            timeframeOptions={isReal ? REAL_HISTORICAL_TIMEFRAMES : DEMO_TIMEFRAMES}
            selectedStrategyId={strategy.id}
            dataSource={dataSource}
            config={config}
            dateRange={dateRange}
          />
        </Reveal>

        <div className="mt-6">
          {isReal ? <HistoricalBacktestNotice /> : <DemoBacktestNotice />}
        </div>

        {outcome.error ? (
          <div className="mt-6">
            <ProviderErrorNotice error={outcome.error} context={isReal ? "historical" : undefined} />
          </div>
        ) : (
          outcome.result && (
            <>
              <section className="mt-8">
                {(() => {
                  const ranking = scoreStrategy(strategy.id, strategy.name, outcome.result.metrics);
                  return (
                    <PerformanceSummaryHeader
                      strategyId={strategy.id}
                      strategyFallbackName={strategy.name}
                      timeframe={config.timeframe}
                      candleCount={outcome.result.candleCount.toLocaleString()}
                      historicalScore={ranking.historicalScore !== null ? String(ranking.historicalScore) : "—"}
                      status={ranking.status}
                      insufficientSample={ranking.status === "INSUFFICIENT_SAMPLE"}
                    />
                  );
                })()}

                <PerformanceSummary
                  metrics={outcome.result.metrics}
                  minimumTradesForRanking={MINIMUM_TRADES_FOR_RANKING}
                />
              </section>

              <section className="mt-8">
                <BacktestLabSectionLabel labelKey="dataQuality" />
                <DataQualityPanel quality={outcome.result.dataQuality} />
              </section>

              <section className="mt-8">
                <BacktestLabSectionLabel labelKey="equityCurve" />
                <EquityCurveChart
                  equityCurve={outcome.result.equityCurve}
                  initialCapital={config.risk.initialCapital}
                />
              </section>

              <section className="mt-8">
                <BacktestLabSectionLabel labelKey="tradeHistory" />
                <TradeHistoryTable trades={outcome.result.trades} strategyId={strategy.id} />
              </section>

              <section className="mt-8 grid gap-8 lg:grid-cols-2">
                <RegimeBreakdownTable rows={outcome.result.regimePerformance} />
                <SessionBreakdownTable rows={outcome.result.sessionPerformance} showCaveat={!isReal} />
              </section>

              <BacktestLabAssumptions
                dataSourceLabel={outcome.result.dataSourceLabel}
                dateRange={
                  outcome.result.dateRange
                    ? `⁦${outcome.result.dateRange.startDate} → ${outcome.result.dateRange.endDate}⁩`
                    : null
                }
                spread={config.costs.spread.toFixed(2)}
                slippage={config.costs.slippage.toFixed(2)}
                commission={config.costs.commissionPerTrade.toFixed(2)}
                tpTarget={config.takeProfitTarget}
                capital={config.risk.initialCapital.toLocaleString()}
                riskPct={config.risk.riskPerTradePct}
                isReal={isReal}
              />
            </>
          )
        )}
      </div>
  );
}

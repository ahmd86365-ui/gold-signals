import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Footer } from "@/components/layout/Footer";
import { DemoBacktestNotice } from "@/components/backtest/DemoBacktestNotice";
import { StrategyRankingTable, type SortKey } from "@/components/backtest/StrategyRankingTable";
import { STRATEGY_MODULES } from "@/lib/strategies";
import { demoMarketDataProvider } from "@/lib/backtest/dataProvider";
import { compareStrategies } from "@/lib/backtest/compare";
import { MINIMUM_TRADES_FOR_RANKING } from "@/lib/backtest/ranking";
import { parseBacktestConfig, parseSortKey } from "@/lib/backtest/parseConfig";
import type { StrategyRankingResult } from "@/types/backtest";

const ACTIVE_STRATEGIES = STRATEGY_MODULES.filter((s) => s.status === "ACTIVE" && s.run);
const SORT_KEYS: SortKey[] = ["score", "winRate", "profitFactor", "expectancy", "drawdown"];

function sortValue(result: StrategyRankingResult, sortBy: SortKey): number | null {
  switch (sortBy) {
    case "score":
      return result.historicalScore;
    case "winRate":
      return result.metrics.winRate;
    case "profitFactor":
      return result.metrics.profitFactor;
    case "expectancy":
      return result.metrics.expectancy;
    case "drawdown":
      return result.metrics.maxDrawdownPct;
  }
}

/** Reorders for display only — `rank` on each entry stays the canonical historical-score rank. */
function sortRanking(ranking: StrategyRankingResult[], sortBy: SortKey): StrategyRankingResult[] {
  return [...ranking].sort((a, b) => {
    const av = sortValue(a, sortBy);
    const bv = sortValue(b, sortBy);
    if (av === null && bv === null) return 0;
    if (av === null) return 1;
    if (bv === null) return -1;
    return bv - av;
  });
}

export default async function StrategiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const config = parseBacktestConfig(params);
  const sortBy = parseSortKey(params, SORT_KEYS, "score");

  const { ranking } = await compareStrategies(ACTIVE_STRATEGIES, demoMarketDataProvider, config);
  const sorted = sortRanking(ranking, sortBy);

  const buildSortHref = (key: SortKey) => {
    const url = new URLSearchParams();
    url.set("timeframe", config.timeframe);
    url.set("sort", key);
    return `/strategies?${url.toString()}`;
  };

  return (
    <main className="min-h-screen bg-surface-0 text-text-primary">
      <Header />

      <div className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12">
        <div className="border-b border-line pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">
            Advanced · Strategies
          </p>
          <h1 className="mt-1 text-2xl font-semibold">Strategy Ranking</h1>
          <p className="mt-2 max-w-2xl text-sm text-text-secondary">
            Ranked by <strong className="text-text-primary">historical</strong>{" "}
            performance from demo backtests — a distinct concept from{" "}
            <Link
              href="/#full-analysis"
              className="text-gold underline-offset-2 hover:underline"
            >
              Current Market Alignment
            </Link>{" "}
            on the homepage, which measures fit with today&apos;s conditions
            only and carries no notion of past results. Never treat one as
            the other.
          </p>
        </div>

        <div className="mt-6">
          <DemoBacktestNotice />
        </div>

        <p className="mt-6 text-xs leading-5 text-text-muted">
          All strategies tested under identical assumptions: {config.timeframe}{" "}
          timeframe, ${config.risk.initialCapital.toLocaleString()} capital,{" "}
          {config.risk.riskPerTradePct}% risk per trade, spread $
          {config.costs.spread.toFixed(2)}/oz, slippage $
          {config.costs.slippage.toFixed(2)}/oz, commission $
          {config.costs.commissionPerTrade.toFixed(2)}/trade. A minimum of{" "}
          {MINIMUM_TRADES_FOR_RANKING} trades is required before a strategy
          is shown with a ranked status rather than INSUFFICIENT SAMPLE.
        </p>

        <section className="mt-5">
          <StrategyRankingTable ranking={sorted} sortBy={sortBy} buildSortHref={buildSortHref} />
        </section>

        <p className="mt-6 text-xs text-text-muted">
          Want trade-by-trade detail, an equity curve, or to change capital
          and cost assumptions? Open the{" "}
          <Link href="/backtest-lab" className="text-gold hover:underline">
            Backtest Lab
          </Link>
          .
        </p>
      </div>

      <Footer />
      <MobileNavigation />
    </main>
  );
}

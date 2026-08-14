import { DemoBacktestNotice } from "@/components/backtest/DemoBacktestNotice";
import { StrategyRankingTable, type SortKey } from "@/components/backtest/StrategyRankingTable";
import { Reveal } from "@/components/motion/Reveal";
import {
  StrategiesPageIntro,
  StrategiesPageAssumptions,
  StrategiesPageFooterNote,
} from "@/components/sections/StrategiesPageText";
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

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12">
      <Reveal>
        <StrategiesPageIntro />
      </Reveal>

      <Reveal delay={100} className="mt-6">
        <DemoBacktestNotice />
      </Reveal>

      <StrategiesPageAssumptions
        timeframe={config.timeframe}
        capital={config.risk.initialCapital.toLocaleString()}
        riskPct={config.risk.riskPerTradePct}
        spread={config.costs.spread.toFixed(2)}
        slippage={config.costs.slippage.toFixed(2)}
        commission={config.costs.commissionPerTrade.toFixed(2)}
        minTrades={MINIMUM_TRADES_FOR_RANKING}
      />

      <Reveal delay={150} className="mt-5">
        <section>
          <StrategyRankingTable ranking={sorted} sortBy={sortBy} timeframe={config.timeframe} />
        </section>
      </Reveal>

      <StrategiesPageFooterNote />
    </div>
  );
}

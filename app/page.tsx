import { Header } from "@/components/layout/Header";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Footer } from "@/components/layout/Footer";
import { MarketHeader } from "@/components/market/MarketHeader";
import { DataSourceToggle } from "@/components/market/DataSourceToggle";
import { LiveDataNotice } from "@/components/market/LiveDataNotice";
import { LiveRefresh } from "@/components/market/LiveRefresh";
import { ProviderErrorNotice } from "@/components/common/ProviderErrorNotice";
import { GoldChart } from "@/components/chart/GoldChart";
import { BestSetup } from "@/components/signal/BestSetup";
import { StrategyTeaser } from "@/components/analysis/StrategyAlignment";
import { FullAnalysis } from "@/components/analysis/FullAnalysis";
import {
  DEMO_CANDLES,
  DEMO_TIMEFRAME,
  aggregateCandles,
  getDemoMarketSnapshot,
} from "@/lib/demo/marketData";
import { getLiveXAUUSDCandles } from "@/lib/live/liveCandles";
import { getLiveQuote } from "@/lib/live/liveQuote";
import { runAllStrategies } from "@/lib/strategies";
import { rankCurrentMarketAlignment } from "@/lib/alignment";
import { fuseSignals } from "@/lib/signalFusion";
import { selectBestCurrentSetup } from "@/lib/bestSetup";
import { classifyMarketRegime, regimeToMarketBias } from "@/lib/marketRegime";
import type { Candle } from "@/types/trading";
import type { ProviderError } from "@/types/backtest";

interface MarketSnapshot {
  price: number;
  changePercent: number;
  isMarketActive: boolean;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sourceParam = Array.isArray(params.source) ? params.source[0] : params.source;
  const source: "DEMO" | "LIVE" = sourceParam === "live" ? "LIVE" : "DEMO";

  let candles: Candle[];
  let snapshot: MarketSnapshot;
  let error: ProviderError | null = null;

  if (source === "LIVE") {
    const [candleResult, quoteResult] = await Promise.all([getLiveXAUUSDCandles(), getLiveQuote()]);
    error = candleResult.error ?? quoteResult.error;
    candles = candleResult.candles;
    snapshot = quoteResult.quote
      ? {
          price: quoteResult.quote.price,
          changePercent: quoteResult.quote.changePercent,
          isMarketActive: quoteResult.quote.isMarketOpen,
        }
      : { price: 0, changePercent: 0, isMarketActive: false };
  } else {
    candles = DEMO_CANDLES;
    const demoSnapshot = getDemoMarketSnapshot(DEMO_CANDLES);
    snapshot = {
      price: demoSnapshot.price,
      changePercent: demoSnapshot.changePercent,
      isMarketActive: true,
    };
  }

  return (
    <main className="min-h-screen bg-surface-0 text-text-primary">
      <Header />
      {source === "LIVE" && <LiveRefresh />}

      <div className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12">
        <div className="mb-4">
          <DataSourceToggle active={source} />
        </div>

        {error ? (
          <>
            <ProviderErrorNotice
              error={error}
              title="LIVE DATA UNAVAILABLE"
              fallbackHint="This does not fall back to demo data automatically — switch to Demo Data above if you want to continue exploring with simulated candles instead."
            />
          </>
        ) : (
          <LiveDashboard candles={candles} snapshot={snapshot} source={source} />
        )}
      </div>

      <Footer />
      <MobileNavigation />
    </main>
  );
}

function LiveDashboard({
  candles,
  snapshot,
  source,
}: {
  candles: Candle[];
  snapshot: MarketSnapshot;
  source: "DEMO" | "LIVE";
}) {
  const strategyResults = runAllStrategies(candles, DEMO_TIMEFRAME);
  const ranking = rankCurrentMarketAlignment(strategyResults);
  const fusion = fuseSignals(strategyResults);
  const bestSetup = selectBestCurrentSetup(strategyResults, ranking, candles, DEMO_TIMEFRAME);
  const marketRegime = classifyMarketRegime(candles);
  const marketBias = regimeToMarketBias(marketRegime.regime);
  const riskLevel = marketRegime.regime === "HIGH_VOLATILITY" ? "Elevated" : "Moderate";

  const chartSeries = [
    { timeframe: "1H" as const, label: "1H", candles },
    { timeframe: "4H" as const, label: "4H", candles: aggregateCandles(candles, 4) },
    { timeframe: "1D" as const, label: "1D", candles: aggregateCandles(candles, 24) },
  ];

  return (
    <>
      <MarketHeader
        symbol="XAUUSD"
        price={snapshot.price}
        changePercent={snapshot.changePercent}
        bias={marketBias}
        isMarketActive={snapshot.isMarketActive}
        sourceLabel={source}
      />

      {source === "LIVE" && (
        <div className="mt-6">
          <LiveDataNotice />
        </div>
      )}

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="order-2 lg:order-1">
          <GoldChart
            series={chartSeries}
            signal={bestSetup?.signal ?? null}
            bias={marketBias}
            sourceLabel={source}
          />
        </div>
        <div className="order-1 lg:order-2">
          <BestSetup bestSetup={bestSetup} fusion={fusion} />
        </div>
      </section>

      <div className="mt-8">
        <StrategyTeaser ranking={ranking} />
      </div>

      <div className="mt-10">
        <FullAnalysis
          regime={marketRegime.regime}
          regimeReasons={marketRegime.reasons}
          ranking={ranking}
          results={strategyResults}
          session="New York"
          isSessionActive
          riskLevel={riskLevel}
          lastAnalyzedAt={fusion.timestamp}
        />
      </div>
    </>
  );
}

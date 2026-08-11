import { Header } from "@/components/layout/Header";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Footer } from "@/components/layout/Footer";
import { MarketHeader } from "@/components/market/MarketHeader";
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
import { runAllStrategies } from "@/lib/strategies";
import { rankCurrentMarketAlignment } from "@/lib/alignment";
import { fuseSignals } from "@/lib/signalFusion";
import { selectBestCurrentSetup } from "@/lib/bestSetup";
import { classifyMarketRegime, regimeToMarketBias } from "@/lib/marketRegime";

export default function Home() {
  const snapshot = getDemoMarketSnapshot(DEMO_CANDLES);
  const strategyResults = runAllStrategies(DEMO_CANDLES, DEMO_TIMEFRAME);
  const ranking = rankCurrentMarketAlignment(strategyResults);
  const fusion = fuseSignals(strategyResults);
  const bestSetup = selectBestCurrentSetup(
    strategyResults,
    ranking,
    DEMO_CANDLES,
    DEMO_TIMEFRAME
  );
  const marketRegime = classifyMarketRegime(DEMO_CANDLES);
  const marketBias = regimeToMarketBias(marketRegime.regime);
  const riskLevel =
    marketRegime.regime === "HIGH_VOLATILITY" ? "Elevated" : "Moderate";

  const chartSeries = [
    { timeframe: "1H" as const, label: "1H", candles: DEMO_CANDLES },
    { timeframe: "4H" as const, label: "4H", candles: aggregateCandles(DEMO_CANDLES, 4) },
    { timeframe: "1D" as const, label: "1D", candles: aggregateCandles(DEMO_CANDLES, 24) },
  ];

  return (
    <main className="min-h-screen bg-surface-0 text-text-primary">
      <Header />

      <div className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-6 sm:pt-8 md:pb-12">
        <MarketHeader
          symbol={snapshot.symbol}
          price={snapshot.price}
          changePercent={snapshot.changePercent}
          bias={marketBias}
          isMarketActive
        />

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="order-2 lg:order-1">
            <GoldChart series={chartSeries} signal={bestSetup?.signal ?? null} bias={marketBias} />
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
      </div>

      <Footer />
      <MobileNavigation />
    </main>
  );
}

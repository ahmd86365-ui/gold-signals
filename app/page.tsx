import { Header } from "@/components/layout/Header";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Footer } from "@/components/layout/Footer";
import { MarketHeader } from "@/components/market/MarketHeader";
import { DataSourceToggle } from "@/components/market/DataSourceToggle";
import { LiveDataNotice } from "@/components/market/LiveDataNotice";
import { LiveRefresh } from "@/components/market/LiveRefresh";
import { ProviderErrorNotice } from "@/components/common/ProviderErrorNotice";
import { GoldChart } from "@/components/chart/GoldChart";
import { SignalPanel } from "@/components/signal/SignalPanel";
import { StrategyTransparency } from "@/components/signal/StrategyTransparency";
import { FullAnalysis } from "@/components/analysis/FullAnalysis";
import {
  DEMO_CANDLES,
  DEMO_TIMEFRAME,
  aggregateCandles,
  getDemoMarketSnapshot,
} from "@/lib/demo/marketData";
import { getLiveXAUUSDCandles, getLiveXAUUSDShortTermCandles } from "@/lib/live/liveCandles";
import { getLiveQuote } from "@/lib/live/liveQuote";
import { isCandleDataStale, isQuoteStale } from "@/lib/live/freshness";
import { runAllStrategies } from "@/lib/strategies";
import { rankCurrentMarketAlignment } from "@/lib/alignment";
import { classifyMarketRegime, regimeToMarketBias } from "@/lib/marketRegime";
import { evaluateMarketSignal } from "@/lib/signalEngine/engine";
import type { SignalDecision } from "@/lib/signalEngine/types";
import type { Candle, LiveQuote, Timeframe } from "@/types/trading";
import type { ProviderError } from "@/types/backtest";

interface MarketSnapshot {
  price: number;
  changePercent: number;
  isMarketActive: boolean;
  /** When the underlying price data was last updated, used to detect stale LIVE data. */
  timestamp: number;
}

/** LIVE only ever becomes STALE, never falls back to DEMO or UNAVAILABLE silently. */
type DisplaySource = "DEMO" | "LIVE" | "STALE";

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
  let displaySource: DisplaySource = source;
  let quote: LiveQuote | null = null;
  let shortTermCandles: Candle[] = [];

  if (source === "LIVE") {
    const [candleResult, quoteResult, shortTermResult] = await Promise.all([
      getLiveXAUUSDCandles(),
      getLiveQuote(),
      getLiveXAUUSDShortTermCandles(),
    ]);
    error = candleResult.error ?? quoteResult.error;
    candles = candleResult.candles;
    quote = quoteResult.quote;
    // 15M is enrichment for the signal engine's multi-timeframe read only — its failure never blocks the dashboard.
    shortTermCandles = shortTermResult.error ? [] : shortTermResult.candles;
    snapshot = quoteResult.quote
      ? {
          price: quoteResult.quote.price,
          changePercent: quoteResult.quote.changePercent,
          isMarketActive: quoteResult.quote.isMarketOpen,
          timestamp: quoteResult.quote.timestamp,
        }
      : { price: 0, changePercent: 0, isMarketActive: false, timestamp: 0 };

    if (!error && quoteResult.quote) {
      const stale =
        isQuoteStale(quoteResult.quote) || isCandleDataStale(candles, quoteResult.quote.isMarketOpen);
      if (stale) displaySource = "STALE";
    }
  } else {
    candles = DEMO_CANDLES;
    const demoSnapshot = getDemoMarketSnapshot(DEMO_CANDLES);
    snapshot = {
      price: demoSnapshot.price,
      changePercent: demoSnapshot.changePercent,
      isMarketActive: true,
      timestamp: demoSnapshot.updatedAt,
    };
  }

  const candlesByTimeframe: Partial<Record<Timeframe, Candle[]>> = {
    "1H": candles,
    "4H": aggregateCandles(candles, 4),
    "1D": aggregateCandles(candles, 24),
    ...(shortTermCandles.length > 0 ? { "15M": shortTermCandles } : {}),
  };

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
          <LiveDashboard
            candles={candles}
            snapshot={snapshot}
            source={source}
            displaySource={displaySource}
            signal={evaluateMarketSignal({ source, hasError: false, quote, candlesByTimeframe })}
          />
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
  displaySource,
  signal,
}: {
  candles: Candle[];
  snapshot: MarketSnapshot;
  source: "DEMO" | "LIVE";
  displaySource: DisplaySource;
  signal: SignalDecision;
}) {
  // The Full Analysis / Current Market Alignment section below is unchanged Phase 1-6
  // behavior (its own independent strategy pass) — see components/analysis/StrategyAlignment.tsx.
  const strategyResults = runAllStrategies(candles, DEMO_TIMEFRAME);
  const ranking = rankCurrentMarketAlignment(strategyResults);
  const marketRegime = classifyMarketRegime(candles);
  const marketBias = regimeToMarketBias(marketRegime.regime);
  const riskLevel = marketRegime.regime === "HIGH_VOLATILITY" ? "Elevated" : "Moderate";

  const chartSeries = [
    { timeframe: "1H" as const, label: "1H", candles },
    { timeframe: "4H" as const, label: "4H", candles: aggregateCandles(candles, 4) },
    { timeframe: "1D" as const, label: "1D", candles: aggregateCandles(candles, 24) },
  ];

  const chartLevels =
    signal.risk.entry !== null &&
    signal.risk.stopLoss !== null &&
    signal.risk.takeProfit1 !== null &&
    signal.risk.takeProfit2 !== null
      ? {
          entry: signal.risk.entry,
          stopLoss: signal.risk.stopLoss,
          takeProfit1: signal.risk.takeProfit1,
          takeProfit2: signal.risk.takeProfit2,
        }
      : null;

  return (
    <>
      <MarketHeader
        symbol="XAUUSD"
        price={snapshot.price}
        changePercent={snapshot.changePercent}
        bias={marketBias}
        isMarketActive={snapshot.isMarketActive}
        sourceLabel={displaySource}
      />

      {source === "LIVE" && (
        <div className="mt-6">
          <LiveDataNotice stale={displaySource === "STALE"} lastUpdatedAt={snapshot.timestamp} />
        </div>
      )}

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="order-2 lg:order-1">
          <GoldChart series={chartSeries} levels={chartLevels} bias={marketBias} sourceLabel={source} />
        </div>
        <div className="order-1 lg:order-2">
          <SignalPanel signal={signal} />
        </div>
      </section>

      <div className="mt-8">
        <StrategyTransparency evaluations={signal.strategyEvaluations} />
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
          lastAnalyzedAt={signal.generatedAt}
        />
      </div>
    </>
  );
}

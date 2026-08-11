import type { Timeframe } from "@/types/trading";
import type { StrategyModule } from "@/lib/strategies/types";
import type {
  BacktestConfig,
  DataQualityReport,
  DateRange,
  ProviderError,
  SampleSplitResult,
  StrategyBacktestResult,
  StrategyRankingResult,
  TimeframeBacktestEntry,
} from "@/types/backtest";
import type { Candle } from "@/types/trading";
import type { MarketDataProvider } from "./dataProvider";
import { runBacktestSimulation } from "./engine";
import { computeRegimePerformance } from "./regimePerformance";
import { computeSessionPerformance } from "./sessionPerformance";
import { rankStrategies, MINIMUM_TRADES_FOR_RANKING } from "./ranking";
import { DEFAULT_IN_SAMPLE_RATIO, splitInSampleOutOfSample } from "./split";

export interface BacktestRunOutcome {
  result: StrategyBacktestResult | null;
  error: ProviderError | null;
}

export interface StrategyComparisonOutcome {
  results: StrategyBacktestResult[];
  ranking: StrategyRankingResult[];
  error: ProviderError | null;
}

function buildResult(
  strategy: StrategyModule,
  provider: MarketDataProvider,
  config: BacktestConfig,
  candles: Candle[],
  quality: DataQualityReport,
  dateRange: DateRange | null
): StrategyBacktestResult {
  const { trades, equityCurve, metrics } = runBacktestSimulation({ candles, strategy, config });

  return {
    strategyId: strategy.id,
    strategyName: strategy.name,
    timeframe: config.timeframe,
    dataSourceId: provider.id,
    dataSourceLabel: provider.name,
    isDemoData: !provider.isLive,
    config,
    candleCount: candles.length,
    trades,
    equityCurve,
    metrics,
    regimePerformance: computeRegimePerformance(trades, config.risk.initialCapital),
    sessionPerformance: computeSessionPerformance(trades, config.risk.initialCapital),
    dateRange,
    dataQuality: quality,
    generatedAt: Date.now(),
  };
}

/**
 * Runs one strategy's backtest against the given provider/config. Never
 * throws — a provider failure (missing key, rate limit, network error,
 * unsupported timeframe, ...) comes back as `error` with `result: null`
 * so the caller can show exactly what went wrong instead of silently
 * falling back to demo data.
 */
export async function runStrategyBacktest(
  strategy: StrategyModule,
  provider: MarketDataProvider,
  config: BacktestConfig,
  range?: DateRange
): Promise<BacktestRunOutcome> {
  const fetched = await provider.getCandles(config.timeframe, range);
  if (fetched.error) {
    return { result: null, error: fetched.error };
  }

  return {
    result: buildResult(strategy, provider, config, fetched.candles, fetched.quality, range ?? null),
    error: null,
  };
}

/**
 * Runs every given strategy against the SAME provider/config/candles
 * (same risk, costs, timeframe, warmup, date range) so the comparison is
 * fair, then ranks them via the historical-score ranking engine. Fetches
 * the candle series exactly once and reuses it across all strategies,
 * rather than once per strategy — important for a rate-limited provider.
 */
export async function compareStrategies(
  strategies: StrategyModule[],
  provider: MarketDataProvider,
  config: BacktestConfig,
  range?: DateRange,
  minimumTradesForRanking: number = MINIMUM_TRADES_FOR_RANKING
): Promise<StrategyComparisonOutcome> {
  const fetched = await provider.getCandles(config.timeframe, range);
  if (fetched.error) {
    return { results: [], ranking: [], error: fetched.error };
  }

  const results = strategies.map((strategy) =>
    buildResult(strategy, provider, config, fetched.candles, fetched.quality, range ?? null)
  );
  const ranking = rankStrategies(
    results.map((result) => ({
      strategyId: result.strategyId,
      strategyName: result.strategyName,
      metrics: result.metrics,
    })),
    minimumTradesForRanking
  );
  return { results, ranking, error: null };
}

/**
 * Runs one strategy across multiple timeframes. Timeframes the provider
 * has no data for come back with `available: false` and `result: null`
 * rather than a fabricated result — the caller should render
 * "DATA NOT AVAILABLE" for those entries.
 */
export async function compareAcrossTimeframes(
  strategy: StrategyModule,
  provider: MarketDataProvider,
  baseConfig: BacktestConfig,
  timeframes: Timeframe[],
  range?: DateRange
): Promise<TimeframeBacktestEntry[]> {
  const entries: TimeframeBacktestEntry[] = [];

  for (const timeframe of timeframes) {
    if (!provider.supportsTimeframe(timeframe)) {
      entries.push({ timeframe, available: false, result: null });
      continue;
    }
    const config: BacktestConfig = { ...baseConfig, timeframe };
    const outcome = await runStrategyBacktest(strategy, provider, config, range);
    entries.push({ timeframe, available: outcome.result !== null, result: outcome.result });
  }

  return entries;
}

/**
 * Runs the same strategy/config on a chronological in-sample /
 * out-of-sample split so results can be compared for consistency. Not
 * used to pick parameters — see lib/backtest/split.ts.
 */
export async function runSampleSplitBacktest(
  strategy: StrategyModule,
  provider: MarketDataProvider,
  config: BacktestConfig,
  range?: DateRange,
  inSampleRatio: number = DEFAULT_IN_SAMPLE_RATIO
): Promise<{ split: SampleSplitResult | null; error: ProviderError | null }> {
  const fetched = await provider.getCandles(config.timeframe, range);
  if (fetched.error) {
    return { split: null, error: fetched.error };
  }

  const { inSample, outOfSample } = splitInSampleOutOfSample(fetched.candles, inSampleRatio);
  const inSampleQuality = { ...fetched.quality, candleCount: inSample.length };
  const outOfSampleQuality = { ...fetched.quality, candleCount: outOfSample.length };

  return {
    split: {
      inSampleRatio,
      inSample: buildResult(strategy, provider, config, inSample, inSampleQuality, range ?? null),
      outOfSample: buildResult(strategy, provider, config, outOfSample, outOfSampleQuality, range ?? null),
    },
    error: null,
  };
}

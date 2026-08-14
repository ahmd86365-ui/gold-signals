import type { Candle, LiveQuote, MarketRegime, Timeframe } from "@/types/trading";
import { classifyMarketRegime } from "../marketRegime.ts";
import { runAllStrategies } from "../strategies/index.ts";
import { analyzeMarketCondition } from "./marketCondition.ts";
import { buildIndicatorSnapshot } from "./indicatorSnapshot.ts";
import { evaluateStrategies } from "./strategyEvaluation.ts";
import { fuseStrategyEvaluations } from "./fusion.ts";
import { computeRiskAssessment } from "./riskAssessment.ts";
import { resolveDataQuality } from "./dataQuality.ts";
import type {
  DataQuality,
  IndicatorResult,
  MarketCondition,
  SignalDecision,
  SignalQualityBreakdown,
  StrategyEvaluation,
} from "./types.ts";

/**
 * Real-time signal pipeline (see AGENTS.md Phase 7 §1):
 *   live/demo candles -> (already normalized upstream, see lib/live/*)
 *   -> market regime + multi-timeframe condition -> indicator snapshot
 *   -> strategy evaluation -> fusion -> quality score -> risk validation
 *   -> BUY/SELL/NO_TRADE -> explanation.
 *
 * This is the ONLY function the UI calls to get a signal — no trading
 * logic belongs in components.
 */
export const PRIMARY_TIMEFRAME: Timeframe = "1H";
export const ANALYSIS_TIMEFRAMES: Timeframe[] = ["15M", "1H", "4H", "1D"];

/** Below this, there isn't even enough history for RSI/MACD/ATR/ADX — a harder floor than the 200 EMA200 needs. */
export const MIN_CANDLES_ABSOLUTE = 50;

export interface EvaluateSignalInput {
  source: "DEMO" | "LIVE";
  /** True when the live fetch itself failed — see lib/live/liveQuote.ts / liveCandles.ts. */
  hasError: boolean;
  quote: LiveQuote | null;
  candlesByTimeframe: Partial<Record<Timeframe, Candle[]>>;
}

function emptyMarketCondition(reason: string): MarketCondition {
  return {
    timeframes: [],
    unavailableTimeframes: ANALYSIS_TIMEFRAMES,
    aligned: 0,
    total: 0,
    dominant: "UNAVAILABLE",
    volatility: "NORMAL",
    volatilityReason: reason,
    trendStrength: "WEAK",
    trendStrengthReason: reason,
  };
}

function noTradeDecision(params: {
  dataQuality: DataQuality;
  marketRegime: MarketRegime;
  marketCondition: MarketCondition;
  reasons: string[];
  strategyEvaluations?: StrategyEvaluation[];
  indicators?: IndicatorResult[];
}): SignalDecision {
  return {
    direction: "NEUTRAL",
    quality: 0,
    qualityBreakdown: null,
    timeframe: PRIMARY_TIMEFRAME,
    dataQuality: params.dataQuality,
    marketRegime: params.marketRegime,
    agreement: { agreeing: 0, total: params.strategyEvaluations?.length ?? 0 },
    evidence: { confirmations: [], weaknesses: [], invalidation: [] },
    risk: { level: "MEDIUM", reasons: [], entry: null, stopLoss: null, takeProfit1: null, takeProfit2: null, atr: null },
    strategyEvaluations: params.strategyEvaluations ?? [],
    marketCondition: params.marketCondition,
    indicators: params.indicators ?? [],
    reasons: params.reasons,
    generatedAt: Date.now(),
  };
}

function averageBreakdown(evaluations: StrategyEvaluation[]): SignalQualityBreakdown | null {
  if (evaluations.length === 0) return null;
  const n = evaluations.length;
  const sum = (key: keyof SignalQualityBreakdown) =>
    evaluations.reduce((total, evaluation) => total + evaluation.scoreBreakdown[key], 0);
  return {
    trendAlignment: Math.round(sum("trendAlignment") / n),
    momentum: Math.round(sum("momentum") / n),
    volatility: Math.round(sum("volatility") / n),
    entryQuality: Math.round(sum("entryQuality") / n),
    higherTimeframe: Math.round(sum("higherTimeframe") / n),
    marketRegime: Math.round(sum("marketRegime") / n),
    total: Math.round(sum("total") / n),
  };
}

export function evaluateMarketSignal(input: EvaluateSignalInput): SignalDecision {
  const primaryCandles = input.candlesByTimeframe[PRIMARY_TIMEFRAME] ?? [];
  const dataQuality = resolveDataQuality({
    source: input.source,
    hasError: input.hasError,
    quote: input.quote,
    primaryCandles,
  });

  if (dataQuality === "UNAVAILABLE") {
    return noTradeDecision({
      dataQuality,
      marketRegime: "NEUTRAL",
      marketCondition: emptyMarketCondition("Live market data is unavailable."),
      reasons: ["Live market data is unavailable."],
    });
  }

  if (dataQuality === "STALE") {
    return noTradeDecision({
      dataQuality,
      marketRegime: "NEUTRAL",
      marketCondition: emptyMarketCondition("Live market data is stale."),
      reasons: ["Live market data is stale."],
    });
  }

  if (primaryCandles.length < MIN_CANDLES_ABSOLUTE) {
    return noTradeDecision({
      dataQuality,
      marketRegime: "NEUTRAL",
      marketCondition: emptyMarketCondition("Insufficient candle history."),
      reasons: [
        `Insufficient candle history for a reliable signal (${primaryCandles.length} of at least ${MIN_CANDLES_ABSOLUTE} ${PRIMARY_TIMEFRAME} candles).`,
      ],
    });
  }

  const marketRegime = classifyMarketRegime(primaryCandles).regime;
  const marketCondition = analyzeMarketCondition(input.candlesByTimeframe, ANALYSIS_TIMEFRAMES, primaryCandles);
  const indicators = buildIndicatorSnapshot(primaryCandles, PRIMARY_TIMEFRAME);

  const hasRequiredIndicators = ["EMA_STRUCTURE", "RSI14", "MACD"].every(
    (id) => indicators.find((indicator) => indicator.id === id)?.value !== null
  );
  if (!hasRequiredIndicators) {
    return noTradeDecision({
      dataQuality,
      marketRegime,
      marketCondition,
      reasons: ["Missing required indicator data."],
      indicators,
    });
  }

  if (marketCondition.volatility === "EXTREME") {
    return noTradeDecision({
      dataQuality,
      marketRegime,
      marketCondition,
      reasons: [`Volatility is abnormal: ${marketCondition.volatilityReason}`],
      indicators,
    });
  }

  const strategyResults = runAllStrategies(primaryCandles, PRIMARY_TIMEFRAME);
  const strategyEvaluations = evaluateStrategies(strategyResults, marketCondition, marketRegime, indicators);
  const fusion = fuseStrategyEvaluations(strategyEvaluations, marketCondition);
  const risk = computeRiskAssessment(primaryCandles, fusion.direction, marketCondition);

  const finalDirection = fusion.direction;
  const qualityBreakdown =
    finalDirection === "NEUTRAL"
      ? null
      : averageBreakdown(strategyEvaluations.filter((e) => e.state === finalDirection));

  return {
    direction: fusion.direction,
    quality: fusion.quality,
    qualityBreakdown,
    timeframe: PRIMARY_TIMEFRAME,
    dataQuality,
    marketRegime,
    agreement: fusion.agreement,
    evidence: fusion.evidence,
    risk,
    strategyEvaluations,
    marketCondition,
    indicators,
    reasons: fusion.reasons,
    generatedAt: Date.now(),
  };
}

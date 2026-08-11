import type { Candle, MarketRegime, SignalDirection, Timeframe } from "@/types/trading";

/**
 * Backtesting & strategy-ranking domain types.
 *
 * IMPORTANT: every backtest in this codebase currently runs on the same
 * deterministic simulated XAUUSD candles used elsewhere in the app. All
 * results are labeled DEMO BACKTEST and are NOT representative of live
 * market performance — see lib/backtest/dataProvider.ts.
 */

export interface RiskConfig {
  initialCapital: number;
  /** Percent of current capital risked per trade, e.g. 1 = 1%. */
  riskPerTradePct: number;
}

/**
 * Trading cost assumptions. Defaults to zero — costs are never hidden;
 * every BacktestConfig used to produce a result is carried on that result
 * so the UI can display exactly what was assumed.
 */
export interface TradingCosts {
  /** Round-trip spread in price units (e.g. USD/oz for XAUUSD). Half is applied at entry, half at exit. */
  spread: number;
  /** Adverse slippage in price units, applied at both entry and exit. */
  slippage: number;
  /** Fixed commission per round-trip trade, in account currency. */
  commissionPerTrade: number;
}

export const DEFAULT_TRADING_COSTS: TradingCosts = {
  spread: 0,
  slippage: 0,
  commissionPerTrade: 0,
};

/**
 * A trade closes fully at whichever target is configured — this engine
 * does not simulate partial position scaling out. TP1 (nearer, more
 * conservative) is the default.
 */
export type TakeProfitTarget = "TP1" | "TP2";

export interface BacktestConfig {
  timeframe: Timeframe;
  risk: RiskConfig;
  costs: TradingCosts;
  takeProfitTarget: TakeProfitTarget;
  /**
   * Candle index the simulation starts evaluating signals from, so every
   * strategy gets the same indicator warmup (EMA200 needs 200 candles)
   * under identical conditions.
   */
  warmupCandles: number;
}

export const DEFAULT_BACKTEST_CONFIG: BacktestConfig = {
  timeframe: "1H",
  risk: { initialCapital: 10000, riskPerTradePct: 1 },
  costs: DEFAULT_TRADING_COSTS,
  takeProfitTarget: "TP1",
  warmupCandles: 200,
};

export type ExitReason =
  | "TP1"
  | "TP2"
  | "STOP_LOSS"
  | "SIGNAL_INVALIDATED"
  | "END_OF_DATA";

export type TradeResult = "WIN" | "LOSS" | "BREAKEVEN";

/** Direction of an executed backtest trade — never NEUTRAL (no trade is opened on a neutral signal). */
export type TradeDirection = Extract<SignalDirection, "BUY" | "SELL">;

export interface BacktestTrade {
  strategyId: string;
  direction: TradeDirection;
  entryTime: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  exitTime: number;
  exitPrice: number;
  exitReason: ExitReason;
  result: TradeResult;
  riskAmount: number;
  pnl: number;
  rMultiple: number;
  /** Market regime classified from data available at entry time only (no look-ahead). */
  regimeAtEntry: MarketRegime;
}

export interface EquityPoint {
  timestamp: number;
  equity: number;
}

/**
 * Every ratio/average here is `null` when it cannot be meaningfully
 * computed (e.g. no trades, or no losing trades for profit factor) rather
 * than being coerced to 0 — a fabricated 0 would misrepresent "no data"
 * as "measured and equal to zero".
 */
export interface BacktestMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakEvenTrades: number;
  winRate: number | null;
  grossProfit: number;
  grossLoss: number;
  netProfit: number;
  profitFactor: number | null;
  averageTrade: number | null;
  averageR: number | null;
  expectancy: number | null;
  maxDrawdown: number;
  maxDrawdownPct: number;
  bestTrade: number | null;
  worstTrade: number | null;
  winningStreak: number;
  losingStreak: number;
  totalReturnPct: number;
  initialCapital: number;
  finalCapital: number;
}

export interface MarketRegimePerformance {
  regime: MarketRegime;
  metrics: BacktestMetrics;
}

export type TradingSession = "ASIA" | "LONDON" | "NEW_YORK" | "OVERLAP";

/**
 * Session classification is a deterministic function of a UTC hour. On
 * the current synthetic demo timeline the timestamps don't correspond to
 * real calendar sessions in any meaningful market sense, so results here
 * demonstrate the mechanism rather than real session behavior — see
 * lib/backtest/sessionPerformance.ts.
 */
export interface SessionPerformance {
  session: TradingSession;
  metrics: BacktestMetrics;
}

export interface StrategyBacktestResult {
  strategyId: string;
  strategyName: string;
  timeframe: Timeframe;
  dataSourceId: string;
  dataSourceLabel: string;
  isDemoData: boolean;
  config: BacktestConfig;
  candleCount: number;
  trades: BacktestTrade[];
  equityCurve: EquityPoint[];
  metrics: BacktestMetrics;
  regimePerformance: MarketRegimePerformance[];
  sessionPerformance: SessionPerformance[];
  /** The requested date range, for real historical data. Null for demo (fixed synthetic series, no date selection). */
  dateRange: DateRange | null;
  /** Always present — reproducibility metadata about exactly what candles fed this result. */
  dataQuality: DataQualityReport;
  generatedAt: number;
}

export type RankingStatus = "STRONG" | "GOOD" | "NEUTRAL" | "WEAK" | "INSUFFICIENT_SAMPLE";

export interface StrategyRankingResult {
  rank: number;
  strategyId: string;
  strategyName: string;
  historicalScore: number | null;
  status: RankingStatus;
  metrics: BacktestMetrics;
  minimumTradesForRanking: number;
}

/** Chronological (not random) in-sample/out-of-sample split — see lib/backtest/split.ts. */
export interface SampleSplitResult {
  inSampleRatio: number;
  inSample: StrategyBacktestResult;
  outOfSample: StrategyBacktestResult;
}

export interface TimeframeBacktestEntry {
  timeframe: Timeframe;
  available: boolean;
  result: StrategyBacktestResult | null;
}

/**
 * Walk-forward scaffolding only: this phase plans rolling train/test
 * windows deterministically but does not run per-window parameter
 * re-optimization (that would encourage overfitting and is explicitly
 * out of scope — see lib/backtest/walkForward.ts).
 */
export interface WalkForwardConfig {
  windowSizeCandles: number;
  stepSizeCandles: number;
}

export interface WalkForwardWindow {
  trainStart: number;
  trainEnd: number;
  testStart: number;
  testEnd: number;
}

/**
 * Data source selection surfaced in the UI. REAL_HISTORICAL never
 * silently falls back to DEMO — a failed real fetch is reported as
 * unavailable, not swapped for simulated data.
 */
export type DataSourceKind = "DEMO" | "REAL_HISTORICAL";

/** Inclusive UTC calendar date range, formatted "YYYY-MM-DD". */
export interface DateRange {
  startDate: string;
  endDate: string;
}

export type DataQualityStatus = "GOOD" | "FAIR" | "POOR" | "NO_DATA";

/**
 * Reproducibility/trust report for a candle series, computed the same
 * way for demo and real data alike (see lib/backtest/dataQuality.ts).
 */
export interface DataQualityReport {
  symbol: string;
  timeframe: Timeframe;
  candleCount: number;
  coverageStart: number | null;
  coverageEnd: number | null;
  /** Count of expected-but-absent candle intervals within the covered range. */
  missingIntervals: number;
  /** Duplicate timestamps found and dropped (first occurrence kept). */
  duplicateCount: number;
  /** Candles rejected for invalid OHLC values or ordering. */
  invalidCount: number;
  status: DataQualityStatus;
}

export type ProviderErrorKind =
  | "MISSING_API_KEY"
  | "RATE_LIMITED"
  | "NETWORK_ERROR"
  | "INVALID_RESPONSE"
  | "UNSUPPORTED_TIMEFRAME"
  | "INVALID_DATE_RANGE"
  | "NO_DATA";

export interface ProviderError {
  kind: ProviderErrorKind;
  message: string;
}

/** What a MarketDataProvider.getCandles() call resolves to — always one of candles-with-quality or an error, never both silently merged. */
export interface CandleFetchResult {
  candles: Candle[];
  quality: DataQualityReport;
  error: ProviderError | null;
}

/**
 * Core trading domain types for Gold Signals.
 *
 * IMPORTANT: This platform currently operates on simulated/demo data only.
 * Nothing in this file represents live market data, real trade execution,
 * or financial advice.
 */

export type MarketSymbol = "XAUUSD";

export type SignalDirection = "BUY" | "SELL" | "NEUTRAL";

export type MarketBias = "BULLISH" | "BEARISH" | "NEUTRAL";

/**
 * Signal lifecycle. Only WAITING and ACTIVE are actually produced by the
 * current demo (no live price feed to detect TP/SL hits or expiry
 * against); the rest exist so the UI is ready for that once real signal
 * tracking exists.
 */
export type SignalStatus =
  | "WAITING"
  | "ACTIVE"
  | "TP1_HIT"
  | "TP2_HIT"
  | "SL_HIT"
  | "EXPIRED"
  | "CANCELLED";

export type Timeframe = "1M" | "5M" | "15M" | "30M" | "1H" | "4H" | "1D";

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface Signal {
  id: string;
  symbol: MarketSymbol;
  direction: SignalDirection;
  strategy: string;
  timeframe: Timeframe;
  entry: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  /** Internal strategy-alignment score (0-100). Not a probability of profit. */
  score: number;
  status: SignalStatus;
  createdAt: number;
  /** Demo validity window — not a guarantee the setup remains valid. */
  validUntil: number;
  /** Transparent, human-readable reasons behind the signal. */
  reason: string[];
}

/**
 * Simple, deterministic, explainable classification of current demo market
 * conditions. This is NOT an AI market-regime model.
 */
export type MarketRegime =
  | "TRENDING_BULLISH"
  | "TRENDING_BEARISH"
  | "RANGING"
  | "HIGH_VOLATILITY"
  | "NEUTRAL";

/** A single structured, pass/fail technical condition checked by a strategy. */
export interface StrategyCondition {
  label: string;
  met: boolean;
  detail: string;
}

export type StrategyResultStatus = "OK" | "INSUFFICIENT_DATA";

export interface StrategyResult {
  /** Stable identifier matching the owning StrategyModule.id. */
  id: string;
  strategy: string;
  direction: MarketBias;
  /** Internal strategy-alignment score (0-100). Not a probability of profit. */
  score: number;
  timeframe: Timeframe;
  reasons: string[];
  conditions: StrategyCondition[];
  marketRegime: MarketRegime;
  status: StrategyResultStatus;
  timestamp: number;
}

/**
 * How strongly a strategy's result currently aligns with technical
 * conditions. This reflects CURRENT alignment only — it is not a claim
 * about historical performance or future profitability.
 */
export type AlignmentLabel = "STRONG" | "MODERATE" | "WEAK" | "NONE";

export interface AlignmentRankingEntry {
  rank: number;
  strategyId: string;
  strategy: string;
  direction: MarketBias;
  score: number;
  alignment: AlignmentLabel;
}

/** Cross-strategy fusion outcome. NO_TRADE is a first-class, preferred outcome. */
export type FusionDecision = "BUY" | "SELL" | "NO_TRADE";

export interface SignalFusionResult {
  decision: FusionDecision;
  reasons: string[];
  agreeingCount: number;
  conflictingCount: number;
  timestamp: number;
}

/**
 * A real-time-ish XAU/USD quote from a live provider (see
 * lib/live/liveQuote.ts) — the current price plus enough context to
 * render a market header without a full candle series. Distinct from
 * Candle: a quote is a single point-in-time snapshot, not an OHLC bar.
 */
export interface LiveQuote {
  symbol: MarketSymbol;
  price: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  /** Reported by the provider as-is — never inferred or defaulted. */
  isMarketOpen: boolean;
  timestamp: number;
}

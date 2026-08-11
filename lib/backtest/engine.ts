import type { Candle, MarketRegime } from "@/types/trading";
import type { StrategyModule } from "@/lib/strategies/types";
import type {
  BacktestConfig,
  BacktestTrade,
  EquityPoint,
  ExitReason,
  TradeDirection,
  TradeResult,
} from "@/types/backtest";
import { classifyMarketRegime } from "../marketRegime.ts";
import { biasToDirection } from "../strategies/shared.ts";
import { computeMetrics } from "./metrics.ts";

const VOLATILITY_WINDOW = 14;

interface OpenPosition {
  direction: TradeDirection;
  entryIndex: number;
  entryTime: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  riskAmount: number;
  positionSize: number;
  regimeAtEntry: MarketRegime;
}

/**
 * DEMO stop-loss/take-profit levels, mirroring the same documented
 * methodology used by lib/demo/demoSignal.ts for the live dashboard:
 * risk distance = 1.5x the average high-low range of the trailing 14
 * candles, floored at 0.1% of price. Computed only from candles up to
 * and including `index` — no look-ahead.
 */
export function computeTradeLevels(candles: Candle[], index: number, direction: TradeDirection) {
  const entry = candles[index].close;
  const window = candles.slice(Math.max(0, index - VOLATILITY_WINDOW + 1), index + 1);
  const avgRange =
    window.reduce((sum, candle) => sum + (candle.high - candle.low), 0) / window.length;
  const riskDistance = Math.max(avgRange * 1.5, entry * 0.001);
  const sign = direction === "BUY" ? 1 : -1;

  return {
    entry,
    stopLoss: entry - sign * riskDistance,
    takeProfit1: entry + sign * riskDistance * 1.5,
    takeProfit2: entry + sign * riskDistance * 2.5,
  };
}

export interface PriceExit {
  reason: ExitReason;
  exitPrice: number;
}

/**
 * Checks a single candle's OHLC against the position's stop/target.
 *
 * AMBIGUOUS CANDLE RULE: if a candle's range touches both the stop loss
 * and the take-profit target, the stop loss is assumed to have been hit
 * first. This is a deliberately conservative, documented assumption —
 * without intrabar tick data there is no way to know the true sequence,
 * and assuming the favorable outcome would inflate results.
 */
export function checkPriceExit(
  position: Pick<OpenPosition, "direction" | "stopLoss">,
  candle: Candle,
  target: number,
  targetReason: ExitReason
): PriceExit | null {
  if (position.direction === "BUY") {
    const hitStop = candle.low <= position.stopLoss;
    const hitTarget = candle.high >= target;
    if (hitStop) return { reason: "STOP_LOSS", exitPrice: position.stopLoss };
    if (hitTarget) return { reason: targetReason, exitPrice: target };
    return null;
  }

  const hitStop = candle.high >= position.stopLoss;
  const hitTarget = candle.low <= target;
  if (hitStop) return { reason: "STOP_LOSS", exitPrice: position.stopLoss };
  if (hitTarget) return { reason: targetReason, exitPrice: target };
  return null;
}

/** Applies half the spread plus slippage against the trader, at entry or exit. */
function applyCosts(
  rawPrice: number,
  direction: TradeDirection,
  side: "entry" | "exit",
  costs: BacktestConfig["costs"]
): number {
  const adverse = costs.spread / 2 + costs.slippage;
  const sign = direction === "BUY" ? 1 : -1;
  // Entering costs more (buy higher / sell lower); exiting realizes less.
  return side === "entry" ? rawPrice + sign * adverse : rawPrice - sign * adverse;
}

function resultFromPnl(pnl: number): TradeResult {
  if (pnl > 0) return "WIN";
  if (pnl < 0) return "LOSS";
  return "BREAKEVEN";
}

/**
 * Runs one strategy against one candle series under one config,
 * chronologically, with no look-ahead: at candle index i the strategy
 * only ever sees candles[0..i]. Returns the completed trades and the
 * resulting equity curve (metrics are computed by the caller via
 * computeMetrics so this function stays a pure simulator).
 */
export function simulateTrades(
  candles: Candle[],
  strategy: StrategyModule,
  config: BacktestConfig
): { trades: BacktestTrade[]; equityCurve: EquityPoint[] } {
  const trades: BacktestTrade[] = [];
  const equityCurve: EquityPoint[] = [];

  if (!strategy.run || candles.length <= config.warmupCandles) {
    return { trades, equityCurve };
  }

  let capital = config.risk.initialCapital;
  let position: OpenPosition | null = null;

  for (let i = config.warmupCandles; i < candles.length; i++) {
    const candle = candles[i];
    const history = candles.slice(0, i + 1); // no look-ahead: only known-so-far candles
    const wasOpenAtStart = position !== null;

    if (position !== null && i > position.entryIndex) {
      const target =
        config.takeProfitTarget === "TP1" ? position.takeProfit1 : position.takeProfit2;
      const priceExit = checkPriceExit(position, candle, target, config.takeProfitTarget);

      if (priceExit) {
        capital = closePosition(strategy.id, position, priceExit.reason, priceExit.exitPrice, candle.timestamp, config, capital, trades);
        position = null;
      } else {
        const result = strategy.run(history, config.timeframe);
        if (
          result.status === "OK" &&
          result.direction !== "NEUTRAL" &&
          biasToDirection(result.direction) !== position.direction
        ) {
          const exitPrice = applyCosts(candle.close, position.direction, "exit", config.costs);
          capital = closePosition(strategy.id, position, "SIGNAL_INVALIDATED", exitPrice, candle.timestamp, config, capital, trades);
          position = null;
        }
      }
    }

    if (position === null && !wasOpenAtStart) {
      const result = strategy.run(history, config.timeframe);
      if (result.status === "OK" && result.direction !== "NEUTRAL") {
        const direction = biasToDirection(result.direction);
        if (direction === "BUY" || direction === "SELL") {
          position = openPosition(candles, i, direction, config, capital);
        }
      }
    }

    const unrealized = position !== null ? unrealizedPnl(position, candle.close, config) : 0;
    equityCurve.push({ timestamp: candle.timestamp, equity: capital + unrealized });
  }

  if (position !== null) {
    const lastCandle = candles[candles.length - 1];
    const exitPrice = applyCosts(lastCandle.close, position.direction, "exit", config.costs);
    capital = closePosition(strategy.id, position, "END_OF_DATA", exitPrice, lastCandle.timestamp, config, capital, trades);
    if (equityCurve.length > 0) {
      equityCurve[equityCurve.length - 1] = { timestamp: lastCandle.timestamp, equity: capital };
    }
  }

  return { trades, equityCurve };
}

function openPosition(
  candles: Candle[],
  index: number,
  direction: TradeDirection,
  config: BacktestConfig,
  capital: number
): OpenPosition {
  const levels = computeTradeLevels(candles, index, direction);
  const entryPrice = applyCosts(levels.entry, direction, "entry", config.costs);
  const stopDistance = Math.abs(entryPrice - levels.stopLoss);
  const riskAmount = capital * (config.risk.riskPerTradePct / 100);
  const positionSize = stopDistance > 0 ? riskAmount / stopDistance : 0;
  const regimeAtEntry = classifyMarketRegime(candles.slice(0, index + 1)).regime;

  return {
    direction,
    entryIndex: index,
    entryTime: candles[index].timestamp,
    entryPrice,
    stopLoss: levels.stopLoss,
    takeProfit1: levels.takeProfit1,
    takeProfit2: levels.takeProfit2,
    riskAmount,
    positionSize,
    regimeAtEntry,
  };
}

function unrealizedPnl(position: OpenPosition, currentPrice: number, config: BacktestConfig): number {
  const sign = position.direction === "BUY" ? 1 : -1;
  return sign * (currentPrice - position.entryPrice) * position.positionSize - config.costs.commissionPerTrade;
}

function closePosition(
  strategyId: string,
  position: OpenPosition,
  reason: ExitReason,
  exitPrice: number,
  exitTime: number,
  config: BacktestConfig,
  capital: number,
  trades: BacktestTrade[]
): number {
  const sign = position.direction === "BUY" ? 1 : -1;
  const pnl =
    sign * (exitPrice - position.entryPrice) * position.positionSize - config.costs.commissionPerTrade;
  const rMultiple = position.riskAmount > 0 ? pnl / position.riskAmount : 0;

  trades.push({
    strategyId,
    direction: position.direction,
    entryTime: position.entryTime,
    entryPrice: position.entryPrice,
    stopLoss: position.stopLoss,
    takeProfit1: position.takeProfit1,
    takeProfit2: position.takeProfit2,
    exitTime,
    exitPrice,
    exitReason: reason,
    result: resultFromPnl(pnl),
    riskAmount: position.riskAmount,
    pnl,
    rMultiple,
    regimeAtEntry: position.regimeAtEntry,
  });

  return capital + pnl;
}

interface RunBacktestOptions {
  candles: Candle[];
  strategy: StrategyModule;
  config: BacktestConfig;
}

export function runBacktestSimulation({ candles, strategy, config }: RunBacktestOptions) {
  const { trades, equityCurve } = simulateTrades(candles, strategy, config);
  const metrics = computeMetrics(trades, equityCurve, config.risk.initialCapital);
  return { trades, equityCurve, metrics };
}

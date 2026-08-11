import type { Candle, MarketSymbol, Timeframe } from "@/types/trading";
import { TIMEFRAME_MS } from "../timeframe.ts";

/**
 * Deterministic simulated XAUUSD candle data.
 *
 * This is NOT live gold data. Values are generated from a seeded
 * pseudo-random generator (not Math.random()) so the same sequence of
 * candles is produced on every run, keeping demo results stable across
 * refreshes.
 */

const SEED = 424242;
const CANDLE_COUNT = 260;
const STARTING_PRICE = 4150;
export const DEMO_TIMEFRAME: Timeframe = "1H";
const CANDLE_INTERVAL_MS = TIMEFRAME_MS[DEMO_TIMEFRAME];
// Fixed anchor timestamp so generated candles never depend on wall-clock time.
const BASE_TIMESTAMP = Date.UTC(2026, 0, 1, 0, 0, 0);

/** Mulberry32 seeded PRNG — deterministic, not Math.random(). */
function createSeededRandom(seed: number): () => number {
  let state = seed;
  return function random() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function buildDemoCandles(count: number): Candle[] {
  const random = createSeededRandom(SEED);
  const candles: Candle[] = [];
  let price = STARTING_PRICE;

  for (let i = 0; i < count; i++) {
    const drift = 0.6; // slight upward bias so the demo has a visible trend
    const noise = (random() - 0.5) * 14;
    const open = price;
    const close = Math.max(1, open + drift + noise);
    const high = Math.max(open, close) + random() * 4;
    const low = Math.min(open, close) - random() * 4;
    const volume = Math.round(500 + random() * 1500);

    candles.push({
      timestamp: BASE_TIMESTAMP + i * CANDLE_INTERVAL_MS,
      open: round2(open),
      high: round2(high),
      low: round2(low),
      close: round2(close),
      volume,
    });

    price = close;
  }

  return candles;
}

export const DEMO_SYMBOL: MarketSymbol = "XAUUSD";

/** Deterministic demo candle series, computed once per process. */
export const DEMO_CANDLES: Candle[] = buildDemoCandles(CANDLE_COUNT);

/**
 * Deterministically aggregates consecutive candles into larger ones (e.g.
 * grouping 4 hourly candles into one 4H candle). Used to derive higher
 * timeframes from the same underlying demo series without fabricating data.
 */
export function aggregateCandles(candles: Candle[], factor: number): Candle[] {
  if (factor <= 1) return candles;

  const aggregated: Candle[] = [];
  for (let i = 0; i < candles.length; i += factor) {
    const group = candles.slice(i, i + factor);
    if (group.length === 0) continue;

    aggregated.push({
      timestamp: group[0].timestamp,
      open: group[0].open,
      close: group[group.length - 1].close,
      high: Math.max(...group.map((candle) => candle.high)),
      low: Math.min(...group.map((candle) => candle.low)),
      volume: group.reduce((sum, candle) => sum + (candle.volume ?? 0), 0),
    });
  }

  return aggregated;
}

export interface DemoMarketSnapshot {
  symbol: MarketSymbol;
  price: number;
  changePercent: number;
  updatedAt: number;
}

/** Latest demo price plus the change over the trailing ~24 hourly candles. */
export function getDemoMarketSnapshot(
  candles: Candle[] = DEMO_CANDLES
): DemoMarketSnapshot {
  const latest = candles[candles.length - 1];
  const referenceIndex = Math.max(0, candles.length - 25);
  const reference = candles[referenceIndex];
  const changePercent =
    ((latest.close - reference.close) / reference.close) * 100;

  return {
    symbol: DEMO_SYMBOL,
    price: latest.close,
    changePercent: round2(changePercent),
    updatedAt: latest.timestamp,
  };
}

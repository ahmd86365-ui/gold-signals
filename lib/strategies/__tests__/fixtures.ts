import type { Candle } from "../../../types/trading.ts";

/** Deterministic fixture builders for strategy tests — no randomness anywhere, ever. */

export interface CandleSpec {
  open: number;
  high: number;
  low: number;
  close: number;
}

/** Builds a candle series from explicit OHLC values, spaced `intervalMs` apart starting at `startTimestamp`. */
export function buildCandlesFromSpecs(
  specs: CandleSpec[],
  startTimestamp: number,
  intervalMs: number
): Candle[] {
  return specs.map((spec, i) => ({
    timestamp: startTimestamp + i * intervalMs,
    ...spec,
  }));
}

const HOUR_MS = 60 * 60 * 1000;

export interface TrendCandleParams {
  count: number;
  startPrice: number;
  driftPerCandle: number;
  intervalMs?: number;
  startTimestamp?: number;
}

/** A steady, monotonic trend — bullish (positive drift) or bearish (negative drift), with a small fixed wick so OHLC ordering is always valid. */
export function buildTrendCandles(params: TrendCandleParams): Candle[] {
  const {
    count,
    startPrice,
    driftPerCandle,
    intervalMs = HOUR_MS,
    startTimestamp = Date.now() - count * intervalMs,
  } = params;

  const wick = Math.abs(driftPerCandle) * 0.5 + 0.05;
  const candles: Candle[] = [];
  let price = startPrice;

  for (let i = 0; i < count; i++) {
    const open = price;
    const close = open + driftPerCandle;
    const high = Math.max(open, close) + wick;
    const low = Math.min(open, close) - wick;
    candles.push({ timestamp: startTimestamp + i * intervalMs, open, high, low, close });
    price = close;
  }

  return candles;
}

/** A flat, alternating series with no net directional drift. */
export function buildChoppyCandles(params: {
  count: number;
  basePrice: number;
  amplitude: number;
  intervalMs?: number;
  startTimestamp?: number;
}): Candle[] {
  const {
    count,
    basePrice,
    amplitude,
    intervalMs = HOUR_MS,
    startTimestamp = Date.now() - count * intervalMs,
  } = params;
  const candles: Candle[] = [];

  for (let i = 0; i < count; i++) {
    const direction = i % 2 === 0 ? 1 : -1;
    const open = basePrice + direction * amplitude * 0.3;
    const close = basePrice - direction * amplitude * 0.3;
    candles.push({
      timestamp: startTimestamp + i * intervalMs,
      open,
      close,
      high: basePrice + amplitude,
      low: basePrice - amplitude,
    });
  }

  return candles;
}

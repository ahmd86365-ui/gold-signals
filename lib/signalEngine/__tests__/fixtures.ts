import type { Candle } from "../../../types/trading.ts";

/** Deterministic fixture builders for signal-engine tests — no randomness anywhere, ever. */

const HOUR_MS = 60 * 60 * 1000;

export interface TrendCandleParams {
  count: number;
  startPrice: number;
  driftPerCandle: number;
  intervalMs?: number;
  /** Defaults to ending at "now" (see below) — a fixed historical anchor would make the series look stale to lib/live/freshness.ts regardless of test run time. */
  startTimestamp?: number;
  /** Extra push added to the closing price of the last `breakoutWindow` candles, so a monotonic trend also confirms strategies/breakout.ts's recent-range breakout condition. */
  breakoutBoost?: number;
  breakoutWindow?: number;
}

/** A steady, monotonic trend — bullish (positive drift) or bearish (negative drift), with a small fixed wick so OHLC ordering is always valid. Ends at (approximately) "now" by default so freshness checks never flag it stale. */
export function buildTrendCandles(params: TrendCandleParams): Candle[] {
  const {
    count,
    startPrice,
    driftPerCandle,
    intervalMs = HOUR_MS,
    startTimestamp = Date.now() - count * (intervalMs ?? HOUR_MS),
    breakoutBoost = 0,
    breakoutWindow = 2,
  } = params;

  const wick = Math.abs(driftPerCandle) * 0.5 + 0.05;
  const candles: Candle[] = [];
  let price = startPrice;

  for (let i = 0; i < count; i++) {
    const open = price;
    let close = open + driftPerCandle;
    if (breakoutBoost !== 0 && i >= count - breakoutWindow) {
      close += breakoutBoost;
    }
    const high = Math.max(open, close) + wick;
    const low = Math.min(open, close) - wick;
    candles.push({ timestamp: startTimestamp + i * intervalMs, open, high, low, close });
    price = close;
  }

  return candles;
}

/** A flat, alternating series with no net directional drift — EMA structure stays NEUTRAL. */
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
    startTimestamp = Date.now() - count * (params.intervalMs ?? HOUR_MS),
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

/** A strong, sufficiently-long uptrend across every analysis timeframe — see lib/signalEngine/marketCondition.ts's ANALYSIS_TIMEFRAMES. */
export function buildBullishCandlesByTimeframe(count = 220) {
  const params = { count, startPrice: 2000, driftPerCandle: 1.2, breakoutBoost: 6, breakoutWindow: 2 };
  return {
    "15M": buildTrendCandles(params),
    "1H": buildTrendCandles(params),
    "4H": buildTrendCandles(params),
    "1D": buildTrendCandles(params),
  };
}

export function buildBearishCandlesByTimeframe(count = 220) {
  const params = { count, startPrice: 2000, driftPerCandle: -1.2, breakoutBoost: -6, breakoutWindow: 2 };
  return {
    "15M": buildTrendCandles(params),
    "1H": buildTrendCandles(params),
    "4H": buildTrendCandles(params),
    "1D": buildTrendCandles(params),
  };
}

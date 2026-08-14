import type { Candle } from "@/types/trading";

/**
 * Shared technical-indicator calculations used by strategy modules.
 */

/**
 * Calculates an Exponential Moving Average series from close prices.
 *
 * The first `period - 1` entries are `null` because there is not yet
 * enough data to seed the average. The seed value at index `period - 1`
 * is a simple moving average of the first `period` closes, after which
 * the standard EMA recurrence is applied.
 */
export function calculateEMA(
  closes: number[],
  period: number
): (number | null)[] {
  const result: (number | null)[] = new Array(closes.length).fill(null);

  if (closes.length < period || period <= 0) {
    return result;
  }

  const multiplier = 2 / (period + 1);

  const seed =
    closes.slice(0, period).reduce((sum, close) => sum + close, 0) / period;
  result[period - 1] = seed;

  for (let i = period; i < closes.length; i++) {
    const previous = result[i - 1] as number;
    result[i] = (closes[i] - previous) * multiplier + previous;
  }

  return result;
}

/** Returns the last non-null value in a series, or null if none exists. */
export function lastValue(series: (number | null)[]): number | null {
  for (let i = series.length - 1; i >= 0; i--) {
    if (series[i] !== null) {
      return series[i];
    }
  }
  return null;
}

/**
 * Applies an EMA to a series that may have a leading run of `null`s (e.g.
 * a MACD line, which is only defined once its slowest input EMA has
 * seeded). Finds the first non-null value, runs calculateEMA over the
 * contiguous non-null tail, then re-aligns the result back to the
 * original indices.
 */
function emaOverNullableSeries(
  series: (number | null)[],
  period: number
): (number | null)[] {
  const result: (number | null)[] = new Array(series.length).fill(null);
  const firstIndex = series.findIndex((value) => value !== null);
  if (firstIndex === -1) return result;

  const values = series.slice(firstIndex) as number[];
  const ema = calculateEMA(values, period);
  for (let i = 0; i < ema.length; i++) {
    result[firstIndex + i] = ema[i];
  }
  return result;
}

/**
 * Wilder's RSI (Relative Strength Index). The first `period` entries are
 * `null` — RSI needs `period` price changes (i.e. `period + 1` closes) to
 * seed its initial average gain/loss, after which Wilder's smoothing
 * (not a simple moving average) is applied.
 */
export function calculateRSI(
  closes: number[],
  period: number = 14
): (number | null)[] {
  const result: (number | null)[] = new Array(closes.length).fill(null);
  if (closes.length <= period || period <= 0) return result;

  const rsiFromAverages = (avgGain: number, avgLoss: number): number => {
    if (avgLoss === 0) return avgGain === 0 ? 50 : 100;
    return 100 - 100 / (1 + avgGain / avgLoss);
  };

  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const change = closes[i] - closes[i - 1];
    if (change > 0) gainSum += change;
    else lossSum += -change;
  }
  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;
  result[period] = rsiFromAverages(avgGain, avgLoss);

  for (let i = period + 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    result[i] = rsiFromAverages(avgGain, avgLoss);
  }

  return result;
}

export interface MACDSeries {
  macd: (number | null)[];
  signal: (number | null)[];
  histogram: (number | null)[];
}

/**
 * Standard MACD(12,26,9): fast EMA minus slow EMA, a signal line (EMA of
 * that difference), and the histogram (their spread). Built entirely from
 * calculateEMA — no separate smoothing implementation.
 */
export function calculateMACD(
  closes: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDSeries {
  const emaFast = calculateEMA(closes, fastPeriod);
  const emaSlow = calculateEMA(closes, slowPeriod);

  const macd: (number | null)[] = closes.map((_, i) => {
    const fast = emaFast[i];
    const slow = emaSlow[i];
    return fast !== null && slow !== null ? fast - slow : null;
  });

  const signal = emaOverNullableSeries(macd, signalPeriod);

  const histogram: (number | null)[] = macd.map((value, i) => {
    const signalValue = signal[i];
    return value !== null && signalValue !== null ? value - signalValue : null;
  });

  return { macd, signal, histogram };
}

/**
 * Wilder's ATR (Average True Range). The first `period` entries are
 * `null` — true range needs a prior candle, and the seed is a simple
 * average of the first `period` true ranges, after which Wilder's
 * smoothing is applied. Measures volatility only, not direction.
 */
export function calculateATR(
  candles: Candle[],
  period: number = 14
): (number | null)[] {
  const result: (number | null)[] = new Array(candles.length).fill(null);
  if (candles.length <= period || period <= 0) return result;

  const trueRanges: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const highLow = candles[i].high - candles[i].low;
    const highPrevClose = Math.abs(candles[i].high - candles[i - 1].close);
    const lowPrevClose = Math.abs(candles[i].low - candles[i - 1].close);
    trueRanges.push(Math.max(highLow, highPrevClose, lowPrevClose));
  }

  let atr = trueRanges.slice(0, period).reduce((sum, tr) => sum + tr, 0) / period;
  result[period] = atr;

  for (let i = period; i < trueRanges.length; i++) {
    atr = (atr * (period - 1) + trueRanges[i]) / period;
    result[i + 1] = atr;
  }

  return result;
}

export interface ADXSeries {
  adx: (number | null)[];
  plusDI: (number | null)[];
  minusDI: (number | null)[];
}

/**
 * Wilder's ADX (Average Directional Index) with +DI/-DI. ADX itself
 * measures trend STRENGTH only (not direction) — +DI vs -DI is what
 * carries direction. Needs at least `2 * period + 1` candles: `period`
 * candles to seed the smoothed TR/+DM/-DM sums, then `period` more DX
 * values to seed the first ADX average.
 */
export function calculateADX(candles: Candle[], period: number = 14): ADXSeries {
  const len = candles.length;
  const adx: (number | null)[] = new Array(len).fill(null);
  const plusDI: (number | null)[] = new Array(len).fill(null);
  const minusDI: (number | null)[] = new Array(len).fill(null);

  if (len < period * 2 + 1 || period <= 0) {
    return { adx, plusDI, minusDI };
  }

  const trList: number[] = [];
  const plusDMList: number[] = [];
  const minusDMList: number[] = [];
  for (let i = 1; i < len; i++) {
    const upMove = candles[i].high - candles[i - 1].high;
    const downMove = candles[i - 1].low - candles[i].low;
    plusDMList.push(upMove > downMove && upMove > 0 ? upMove : 0);
    minusDMList.push(downMove > upMove && downMove > 0 ? downMove : 0);
    trList.push(
      Math.max(
        candles[i].high - candles[i].low,
        Math.abs(candles[i].high - candles[i - 1].close),
        Math.abs(candles[i].low - candles[i - 1].close)
      )
    );
  }

  const diFrom = (trSum: number, dmSum: number): number =>
    trSum === 0 ? 0 : (dmSum / trSum) * 100;
  const dxFrom = (plusDIValue: number, minusDIValue: number): number => {
    const sum = plusDIValue + minusDIValue;
    return sum === 0 ? 0 : (Math.abs(plusDIValue - minusDIValue) / sum) * 100;
  };

  let trSum = trList.slice(0, period).reduce((sum, tr) => sum + tr, 0);
  let plusDMSum = plusDMList.slice(0, period).reduce((sum, dm) => sum + dm, 0);
  let minusDMSum = minusDMList.slice(0, period).reduce((sum, dm) => sum + dm, 0);

  const dxList: number[] = [];
  let plusDIValue = diFrom(trSum, plusDMSum);
  let minusDIValue = diFrom(trSum, minusDMSum);
  plusDI[period] = plusDIValue;
  minusDI[period] = minusDIValue;
  dxList.push(dxFrom(plusDIValue, minusDIValue));

  for (let i = period; i < trList.length; i++) {
    trSum = trSum - trSum / period + trList[i];
    plusDMSum = plusDMSum - plusDMSum / period + plusDMList[i];
    minusDMSum = minusDMSum - minusDMSum / period + minusDMList[i];
    plusDIValue = diFrom(trSum, plusDMSum);
    minusDIValue = diFrom(trSum, minusDMSum);
    plusDI[i + 1] = plusDIValue;
    minusDI[i + 1] = minusDIValue;
    dxList.push(dxFrom(plusDIValue, minusDIValue));
  }

  if (dxList.length >= period) {
    let adxValue = dxList.slice(0, period).reduce((sum, dx) => sum + dx, 0) / period;
    adx[2 * period - 1] = adxValue;
    for (let m = period; m < dxList.length; m++) {
      adxValue = (adxValue * (period - 1) + dxList[m]) / period;
      adx[period + m] = adxValue;
    }
  }

  return { adx, plusDI, minusDI };
}

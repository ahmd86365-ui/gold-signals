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

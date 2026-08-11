import type { Candle } from "@/types/trading";

export const DEFAULT_IN_SAMPLE_RATIO = 0.7;

/**
 * Splits a candle series chronologically into in-sample (training) and
 * out-of-sample (validation) segments. This is a plain time-ordered cut,
 * never a random shuffle — shuffling time-series data would itself
 * introduce look-ahead bias. The goal is only to check whether a
 * strategy's behavior holds up on data it wasn't "tuned" against, not to
 * do any actual optimization (see walkForward.ts for why automatic
 * parameter search is intentionally out of scope).
 */
export function splitInSampleOutOfSample(
  candles: Candle[],
  inSampleRatio: number = DEFAULT_IN_SAMPLE_RATIO
): { inSample: Candle[]; outOfSample: Candle[] } {
  const ratio = Math.min(1, Math.max(0, inSampleRatio));
  const splitIndex = Math.floor(candles.length * ratio);

  return {
    inSample: candles.slice(0, splitIndex),
    outOfSample: candles.slice(splitIndex),
  };
}

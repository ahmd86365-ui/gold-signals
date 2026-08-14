import type { Timeframe } from "@/types/trading";

export const TIMEFRAME_MS: Record<Timeframe, number> = {
  "1M": 60 * 1000,
  "5M": 5 * 60 * 1000,
  "15M": 15 * 60 * 1000,
  "30M": 30 * 60 * 1000,
  "1H": 60 * 60 * 1000,
  "4H": 4 * 60 * 60 * 1000,
  "1D": 24 * 60 * 60 * 1000,
};

/** A timeframe's candle interval expressed in whole minutes. */
export function timeframeToMinutes(timeframe: Timeframe): number {
  return TIMEFRAME_MS[timeframe] / 60_000;
}

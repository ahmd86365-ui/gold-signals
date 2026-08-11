import type { Timeframe } from "@/types/trading";

/**
 * Twelve Data's `time_series` interval strings for every timeframe our
 * internal Timeframe type supports. All seven are genuinely supported by
 * Twelve Data's API — nothing here is aspirational.
 */
export const TWELVE_DATA_INTERVAL: Record<Timeframe, string> = {
  "1M": "1min",
  "5M": "5min",
  "15M": "15min",
  "30M": "30min",
  "1H": "1h",
  "4H": "4h",
  "1D": "1day",
};

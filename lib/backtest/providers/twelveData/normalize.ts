import type { Candle } from "@/types/trading";
import type { TwelveDataRawCandle } from "./client.ts";

/**
 * Twelve Data returns intraday timestamps as "YYYY-MM-DD HH:mm:ss" and
 * daily timestamps as "YYYY-MM-DD", both in UTC because requests set
 * `timezone=UTC`. Malformed input produces NaN, which is intentionally
 * NOT filtered here — lib/backtest/dataQuality.ts rejects and counts
 * invalid candles, so filtering here would silently under-report them.
 */
function parseTwelveDataTimestamp(datetime: string): number {
  const iso = datetime.includes(" ") ? `${datetime.replace(" ", "T")}Z` : `${datetime}T00:00:00Z`;
  return Date.parse(iso);
}

/** Maps Twelve Data's string-valued OHLCV rows into the app's canonical numeric Candle format. */
export function normalizeTwelveDataCandles(raw: TwelveDataRawCandle[]): Candle[] {
  return raw.map((item) => ({
    timestamp: parseTwelveDataTimestamp(item.datetime),
    open: Number(item.open),
    high: Number(item.high),
    low: Number(item.low),
    close: Number(item.close),
    volume: item.volume !== undefined ? Number(item.volume) : undefined,
  }));
}

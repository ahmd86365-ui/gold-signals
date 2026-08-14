import type { Candle, LiveQuote } from "@/types/trading";
import type { TwelveDataRawCandle, TwelveDataRawQuote } from "./client.ts";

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

/**
 * Maps Twelve Data's string-valued `/quote` response into the app's
 * canonical LiveQuote. `is_market_open` is read as-is, not defaulted —
 * a malformed/missing value produces `false`, which is surfaced to the
 * UI rather than assumed open.
 *
 * Timestamp: prefers `last_quote_at` (Unix seconds) when present — the
 * `datetime` field on this endpoint is day-granularity only (e.g.
 * "2026-08-14", no time), which parses to midnight UTC and would make a
 * genuinely fresh quote look many hours stale to lib/live/freshness.ts.
 * Falls back to `datetime` only when `last_quote_at` is absent.
 */
export function normalizeTwelveDataQuote(raw: TwelveDataRawQuote): LiveQuote {
  return {
    symbol: "XAUUSD",
    price: Number(raw.close),
    changePercent: Number(raw.percent_change),
    open: Number(raw.open),
    high: Number(raw.high),
    low: Number(raw.low),
    previousClose: Number(raw.previous_close),
    isMarketOpen: raw.is_market_open === true,
    timestamp:
      typeof raw.last_quote_at === "number"
        ? raw.last_quote_at * 1000
        : parseTwelveDataTimestamp(raw.datetime),
  };
}

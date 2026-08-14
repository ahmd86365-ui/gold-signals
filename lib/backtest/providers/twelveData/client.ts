import { ProviderRequestError } from "./errors.ts";

/**
 * Isolated, provider-specific Twelve Data API client. This is the only
 * file in the codebase that knows Twelve Data's URL shape, auth scheme,
 * or response format — everything else deals only in the canonical
 * Candle type (or, for the live quote, the canonical LiveQuote type).
 * Server-side only: never import this from a "use client" component (it
 * would need TWELVE_DATA_API_KEY, which must never reach the browser).
 *
 * XAU/USD spot vs. gold futures: Twelve Data's "XAU/USD" symbol is a
 * spot/CFD-style gold price, matching what the rest of this app treats
 * as XAUUSD. It is NOT the same instrument as COMEX gold futures (GC),
 * which trade with their own contract months, prices and settlement
 * rules and can diverge from spot. Do not mix the two.
 */
const TWELVE_DATA_TIME_SERIES_URL = "https://api.twelvedata.com/time_series";
const TWELVE_DATA_QUOTE_URL = "https://api.twelvedata.com/quote";
export const TWELVE_DATA_SYMBOL = "XAU/USD";

export interface TwelveDataRawCandle {
  datetime: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume?: string;
}

interface TwelveDataSuccessResponse {
  status: "ok";
  values: TwelveDataRawCandle[];
}

interface TwelveDataErrorResponse {
  status: "error";
  code: number;
  message: string;
}

function isErrorResponse(body: unknown): body is TwelveDataErrorResponse {
  return (
    typeof body === "object" &&
    body !== null &&
    (body as { status?: unknown }).status === "error"
  );
}

function isSuccessResponse(body: unknown): body is TwelveDataSuccessResponse {
  return (
    typeof body === "object" &&
    body !== null &&
    Array.isArray((body as { values?: unknown }).values)
  );
}

export interface FetchTimeSeriesParams {
  interval: string;
  /** Omit both startDate and endDate to fetch the most recent `outputSize` candles up to now (used for live data). */
  startDate?: string;
  endDate?: string;
  /** Defaults to 5000 (historical backtest range). Live callers pass a small value instead. */
  outputSize?: number;
  apiKey: string;
}

/** Shared HTTP-level error classification for every Twelve Data endpoint. Throws, never returns an error value. */
async function classifyAndThrow(response: Response): Promise<never> {
  if (response.status === 429) {
    throw new ProviderRequestError(
      "RATE_LIMITED",
      "Twelve Data rate limit exceeded. Try again shortly."
    );
  }
  if (response.status === 401 || response.status === 403) {
    throw new ProviderRequestError(
      "MISSING_API_KEY",
      "Twelve Data rejected the configured API key."
    );
  }
  throw new ProviderRequestError(
    "NETWORK_ERROR",
    `Twelve Data responded with HTTP ${response.status}.`
  );
}

/** Twelve Data's own error envelope, returned with HTTP 200 for some failure modes (e.g. exhausted credits). */
function throwIfErrorEnvelope(body: unknown): void {
  if (!isErrorResponse(body)) return;
  const kind =
    body.code === 429
      ? "RATE_LIMITED"
      : body.code === 401 || body.code === 403
        ? "MISSING_API_KEY"
        : "INVALID_RESPONSE";
  throw new ProviderRequestError(kind, body.message);
}

async function fetchTwelveData(url: URL): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url.toString(), { method: "GET" });
  } catch (cause) {
    throw new ProviderRequestError(
      "NETWORK_ERROR",
      `Could not reach Twelve Data: ${cause instanceof Error ? cause.message : String(cause)}`
    );
  }

  if (!response.ok) {
    await classifyAndThrow(response);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ProviderRequestError("INVALID_RESPONSE", "Twelve Data response was not valid JSON.");
  }

  throwIfErrorEnvelope(body);
  return body;
}

/**
 * Raw provider fetch: authentication, request construction, response
 * parsing, and error/rate-limit classification. Deliberately does no
 * candle normalization or OHLC validation — see normalize.ts and
 * lib/backtest/dataQuality.ts. Throws ProviderRequestError with a typed
 * `kind` on any failure; never returns malformed data silently.
 */
export async function fetchTwelveDataTimeSeries(
  params: FetchTimeSeriesParams
): Promise<TwelveDataRawCandle[]> {
  if (!params.apiKey) {
    throw new ProviderRequestError(
      "MISSING_API_KEY",
      "TWELVE_DATA_API_KEY is not configured on the server."
    );
  }

  const url = new URL(TWELVE_DATA_TIME_SERIES_URL);
  url.searchParams.set("symbol", TWELVE_DATA_SYMBOL);
  url.searchParams.set("interval", params.interval);
  if (params.startDate) url.searchParams.set("start_date", params.startDate);
  if (params.endDate) url.searchParams.set("end_date", params.endDate);
  url.searchParams.set("timezone", "UTC");
  url.searchParams.set("order", "ASC");
  url.searchParams.set("outputsize", String(params.outputSize ?? 5000));
  url.searchParams.set("format", "JSON");
  url.searchParams.set("apikey", params.apiKey);

  const body = await fetchTwelveData(url);

  if (!isSuccessResponse(body)) {
    throw new ProviderRequestError("INVALID_RESPONSE", "Unexpected Twelve Data response shape.");
  }

  return body.values;
}

/**
 * Twelve Data's `/quote` response — string-valued like `/time_series`,
 * plus a market-open flag. `datetime` is DAY-granularity only (e.g.
 * "2026-08-14", no time component) for this endpoint — `last_quote_at`
 * is the Unix-seconds field that actually carries the precise last-update
 * time and is what freshness checks must use (see normalize.ts). Optional
 * because it isn't present on every plan/response.
 */
export interface TwelveDataRawQuote {
  symbol: string;
  close: string;
  open: string;
  high: string;
  low: string;
  previous_close: string;
  percent_change: string;
  datetime: string;
  last_quote_at?: number;
  is_market_open: boolean;
}

function isQuoteResponse(body: unknown): body is TwelveDataRawQuote {
  return (
    typeof body === "object" &&
    body !== null &&
    typeof (body as { close?: unknown }).close === "string"
  );
}

/**
 * Real-time-ish XAU/USD quote (last price, OHLC of the day, % change,
 * market-open flag). Same error classification as the time-series
 * fetch. Used to drive the live dashboard's current price — never used
 * for historical backtesting.
 */
export async function fetchTwelveDataQuote(apiKey: string): Promise<TwelveDataRawQuote> {
  if (!apiKey) {
    throw new ProviderRequestError(
      "MISSING_API_KEY",
      "TWELVE_DATA_API_KEY is not configured on the server."
    );
  }

  const url = new URL(TWELVE_DATA_QUOTE_URL);
  url.searchParams.set("symbol", TWELVE_DATA_SYMBOL);
  url.searchParams.set("timezone", "UTC");
  url.searchParams.set("format", "JSON");
  url.searchParams.set("apikey", apiKey);

  const body = await fetchTwelveData(url);

  if (!isQuoteResponse(body)) {
    throw new ProviderRequestError("INVALID_RESPONSE", "Unexpected Twelve Data quote response shape.");
  }

  return body;
}

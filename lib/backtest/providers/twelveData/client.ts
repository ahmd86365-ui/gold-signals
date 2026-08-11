import { ProviderRequestError } from "./errors.ts";

/**
 * Isolated, provider-specific Twelve Data API client. This is the only
 * file in the codebase that knows Twelve Data's URL shape, auth scheme,
 * or response format — everything else deals only in the canonical
 * Candle type. Server-side only: never import this from a "use client"
 * component (it would need TWELVE_DATA_API_KEY, which must never reach
 * the browser).
 *
 * XAU/USD spot vs. gold futures: Twelve Data's "XAU/USD" symbol is a
 * spot/CFD-style gold price, matching what the rest of this app treats
 * as XAUUSD. It is NOT the same instrument as COMEX gold futures (GC),
 * which trade with their own contract months, prices and settlement
 * rules and can diverge from spot. Do not mix the two.
 */
const TWELVE_DATA_BASE_URL = "https://api.twelvedata.com/time_series";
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
  startDate: string;
  endDate: string;
  apiKey: string;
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

  const url = new URL(TWELVE_DATA_BASE_URL);
  url.searchParams.set("symbol", TWELVE_DATA_SYMBOL);
  url.searchParams.set("interval", params.interval);
  url.searchParams.set("start_date", params.startDate);
  url.searchParams.set("end_date", params.endDate);
  url.searchParams.set("timezone", "UTC");
  url.searchParams.set("order", "ASC");
  url.searchParams.set("outputsize", "5000");
  url.searchParams.set("format", "JSON");
  url.searchParams.set("apikey", params.apiKey);

  let response: Response;
  try {
    response = await fetch(url.toString(), { method: "GET" });
  } catch (cause) {
    throw new ProviderRequestError(
      "NETWORK_ERROR",
      `Could not reach Twelve Data: ${cause instanceof Error ? cause.message : String(cause)}`
    );
  }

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
  if (!response.ok) {
    throw new ProviderRequestError(
      "NETWORK_ERROR",
      `Twelve Data responded with HTTP ${response.status}.`
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ProviderRequestError("INVALID_RESPONSE", "Twelve Data response was not valid JSON.");
  }

  if (isErrorResponse(body)) {
    const kind =
      body.code === 429
        ? "RATE_LIMITED"
        : body.code === 401 || body.code === 403
          ? "MISSING_API_KEY"
          : "INVALID_RESPONSE";
    throw new ProviderRequestError(kind, body.message);
  }

  if (!isSuccessResponse(body)) {
    throw new ProviderRequestError("INVALID_RESPONSE", "Unexpected Twelve Data response shape.");
  }

  return body.values;
}

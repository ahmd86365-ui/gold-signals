import type { ProviderError, ProviderErrorKind } from "@/types/backtest";

interface ProviderErrorNoticeProps {
  error: ProviderError;
  /** Defaults to the real-historical-backtest wording; live data passes its own. */
  title?: string;
  fallbackHint?: string;
}

const KIND_LABEL: Record<ProviderErrorKind, string> = {
  MISSING_API_KEY: "API Key Missing or Invalid",
  RATE_LIMITED: "Rate Limited",
  NETWORK_ERROR: "Network Error",
  INVALID_RESPONSE: "Invalid Provider Response",
  UNSUPPORTED_TIMEFRAME: "Timeframe Not Available",
  INVALID_DATE_RANGE: "Invalid Date Range",
  NO_DATA: "No Data Returned",
};

const DEFAULT_TITLE = "REAL HISTORICAL DATA UNAVAILABLE";
const DEFAULT_HINT =
  "This does not fall back to demo data automatically — switch the data source to DEMO DATA below if you want to continue exploring with simulated candles instead.";

export function ProviderErrorNotice({
  error,
  title = DEFAULT_TITLE,
  fallbackHint = DEFAULT_HINT,
}: ProviderErrorNoticeProps) {
  return (
    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center">
      <p className="text-sm font-semibold text-red-400">{title}</p>
      <p className="mt-1 text-xs uppercase tracking-wider text-text-secondary">
        {KIND_LABEL[error.kind]}
      </p>
      <p className="mt-3 text-xs leading-5 text-text-muted">{error.message}</p>
      <p className="mt-3 text-[11px] leading-4 text-text-muted">{fallbackHint}</p>
    </div>
  );
}

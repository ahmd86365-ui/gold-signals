interface LiveDataNoticeProps {
  stale?: boolean;
  lastUpdatedAt?: number;
}

function formatUpdatedAt(timestamp: number): string {
  return `${new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
  })} UTC`;
}

export function LiveDataNotice({ stale = false, lastUpdatedAt }: LiveDataNoticeProps) {
  if (stale) {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
          Stale Live Data
        </p>
        <p className="mt-1 text-xs leading-5 text-text-secondary">
          The last Twelve Data update
          {lastUpdatedAt ? ` (${formatUpdatedAt(lastUpdatedAt)})` : ""} is older than expected
          for an open market. Prices and strategy signals below may not reflect current
          conditions — this is not labeled LIVE until a fresh update arrives.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gold/20 bg-gold-soft px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        Live XAU/USD Data
      </p>
      <p className="mt-1 text-xs leading-5 text-text-secondary">
        Real XAU/USD spot price and recent candles from Twelve Data,
        refreshed periodically — not a broker feed, not investment advice,
        and strategy signals below are computed live from this data with
        no guarantee of future performance.
        {lastUpdatedAt ? ` Last updated ${formatUpdatedAt(lastUpdatedAt)}.` : ""}
      </p>
    </div>
  );
}

export function LiveDataNotice() {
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
      </p>
    </div>
  );
}

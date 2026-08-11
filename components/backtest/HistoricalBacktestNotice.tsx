export function HistoricalBacktestNotice() {
  return (
    <div className="rounded-xl border border-gold/20 bg-gold-soft px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        Historical XAU/USD Backtest
      </p>
      <p className="mt-1 text-xs leading-5 text-text-secondary">
        Simulated on real historical XAU/USD spot candles from Twelve Data —
        not live data, not a prediction, and not a guarantee of future
        results. Different providers and brokers can have slightly
        different prices, spreads, timestamps and candle construction, so
        results depend on the selected data source.
      </p>
    </div>
  );
}

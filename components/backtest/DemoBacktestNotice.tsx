export function DemoBacktestNotice() {
  return (
    <div className="rounded-xl border border-gold/20 bg-gold-soft px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        Demo Backtest
      </p>
      <p className="mt-1 text-xs leading-5 text-text-secondary">
        Simulated on deterministic demo XAUUSD candles — not real historical
        market data. Results are hypothetical, not representative of live
        market performance, and do not guarantee future results.
      </p>
    </div>
  );
}

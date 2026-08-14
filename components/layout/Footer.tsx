export function Footer() {
  return (
    <footer className="mt-12 border-t border-line px-5 py-6 pb-24 text-center sm:px-6 md:pb-6">
      <p className="mx-auto max-w-2xl text-[11px] leading-5 text-text-muted">
        GOLD.SIGNALS offers both a Demo Data mode (deterministic simulated
        XAUUSD candles) and a Live Data mode (real XAU/USD prices from
        Twelve Data) — each page clearly labels which one is active. Not a
        broker feed. Information is for educational and analytical purposes
        only and is not financial advice.
      </p>
    </footer>
  );
}

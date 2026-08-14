/**
 * The dashboard's resolved data source for a given request — distinct
 * from lib/signalEngine/types.ts's DataQuality (which also has
 * UNAVAILABLE; the dashboard never renders analysis copy in that state,
 * see app/page.tsx's error branch), and from types/backtest.ts's
 * DataSourceKind (DEMO/REAL_HISTORICAL — a Backtest Lab concept, not a
 * live-price one). Centralized here because multiple presentation
 * components (MarketRegime, MarketStatus, StrategyAlignment,
 * MarketIntelligence, Footer) need to describe it in their own copy, and
 * previously each hardcoded its own "demo" wording independently — which
 * silently went wrong the moment LIVE data shipped in Phase 6.
 */
export type DisplaySource = "DEMO" | "LIVE" | "STALE";

/**
 * A short, reusable phrase describing the current data source, meant to
 * be spliced into a component's own sentence (e.g. "...based on
 * ${describeDisplaySource(source)}."). Never claims "demo" for LIVE/STALE
 * data, and never claims "live" for DEMO data.
 */
export function describeDisplaySource(source: DisplaySource): string {
  switch (source) {
    case "LIVE":
      return "live XAU/USD market data";
    case "STALE":
      return "live XAU/USD market data that is currently stale";
    case "DEMO":
      return "demo (simulated) market data";
  }
}

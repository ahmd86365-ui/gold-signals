import type { MarketBias, SignalDirection } from "@/types/trading";

/** Maps a strategy's market bias to a tradable signal direction. */
export function biasToDirection(bias: MarketBias): SignalDirection {
  if (bias === "BULLISH") return "BUY";
  if (bias === "BEARISH") return "SELL";
  return "NEUTRAL";
}

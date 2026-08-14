import type { MarketRegime as MarketRegimeType } from "@/types/trading";
import type { DisplaySource } from "@/lib/displaySource";
import { describeDisplaySource } from "@/lib/displaySource";
import { Badge, type BadgeTone } from "@/components/common/Badge";

interface MarketRegimeProps {
  regime: MarketRegimeType;
  reasons: string[];
  displaySource: DisplaySource;
}

const REGIME_LABEL: Record<MarketRegimeType, string> = {
  TRENDING_BULLISH: "Trending Bullish",
  TRENDING_BEARISH: "Trending Bearish",
  RANGING: "Ranging",
  HIGH_VOLATILITY: "High Volatility",
  NEUTRAL: "Neutral",
};

const REGIME_TONE: Record<MarketRegimeType, BadgeTone> = {
  TRENDING_BULLISH: "bullish",
  TRENDING_BEARISH: "bearish",
  RANGING: "gold",
  HIGH_VOLATILITY: "neutral",
  NEUTRAL: "muted",
};

export function MarketRegime({ regime, reasons, displaySource }: MarketRegimeProps) {
  return (
    <div className="rounded-xl border border-line bg-surface-1 p-5">
      <p className="text-xs uppercase tracking-wider text-text-secondary">
        Market Regime
      </p>

      <div className="mt-3">
        <Badge tone={REGIME_TONE[regime]}>{REGIME_LABEL[regime]}</Badge>
      </div>

      <p className="mt-3 text-xs leading-5 text-text-muted">{reasons[0]}</p>

      <p className="mt-4 text-[11px] leading-4 text-text-muted">
        A deterministic, explainable classification based on{" "}
        {describeDisplaySource(displaySource)} — not an AI market-regime model.
      </p>
    </div>
  );
}

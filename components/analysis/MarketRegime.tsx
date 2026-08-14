"use client";

import type { MarketRegime as MarketRegimeType } from "@/types/trading";
import type { DisplaySource } from "@/lib/displaySource";
import { Badge, type BadgeTone } from "@/components/common/Badge";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface MarketRegimeProps {
  regime: MarketRegimeType;
  reasons: string[];
  displaySource: DisplaySource;
}

const REGIME_TONE: Record<MarketRegimeType, BadgeTone> = {
  TRENDING_BULLISH: "bullish",
  TRENDING_BEARISH: "bearish",
  RANGING: "gold",
  HIGH_VOLATILITY: "neutral",
  NEUTRAL: "muted",
};

export function MarketRegime({ regime, reasons, displaySource }: MarketRegimeProps) {
  const t = useTranslations();
  const dataSourceDescription =
    displaySource === "LIVE"
      ? t.dataSource.describeLive
      : displaySource === "STALE"
        ? t.dataSource.describeStale
        : t.dataSource.describeDemo;

  return (
    <div className="glass-panel rounded-xl p-5 transition-colors duration-300 hover:border-line-strong">
      <p className="text-xs uppercase tracking-wider text-text-secondary">{t.marketRegimeCard.title}</p>

      <div className="mt-3">
        <Badge tone={REGIME_TONE[regime]}>{t.regime[regime]}</Badge>
      </div>

      <p className="mt-3 text-xs leading-5 text-text-muted">{reasons[0]}</p>

      <p className="mt-4 text-[11px] leading-4 text-text-muted">{t.marketRegimeCard.note(dataSourceDescription)}</p>
    </div>
  );
}

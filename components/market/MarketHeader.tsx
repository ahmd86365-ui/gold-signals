"use client";

import type { MarketBias, MarketSymbol } from "@/types/trading";
import { StatusIndicator, type StatusTone } from "@/components/common/StatusIndicator";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface MarketHeaderProps {
  symbol: MarketSymbol;
  price: number;
  changePercent: number;
  bias: MarketBias;
  isMarketActive: boolean;
  sourceLabel: "DEMO" | "LIVE" | "STALE";
}

const BIAS_TEXT_COLOR: Record<MarketBias, string> = {
  BULLISH: "text-emerald-400",
  BEARISH: "text-red-400",
  NEUTRAL: "text-amber-400",
};

/**
 * The price is the visual anchor of the Hero — everything else here is
 * secondary context around it, borderless so it blends into the hero
 * backdrop rather than reading as a boxed dashboard widget.
 */
export function MarketHeader({
  symbol,
  price,
  changePercent,
  bias,
  isMarketActive,
  sourceLabel,
}: MarketHeaderProps) {
  const t = useTranslations();
  const isPositiveChange = changePercent >= 0;

  const sourceStatus: Record<"DEMO" | "LIVE" | "STALE", { label: string; tone: StatusTone; pulse: boolean }> = {
    DEMO: { label: t.dataSource.demoBadge, tone: "muted", pulse: false },
    LIVE: { label: t.dataSource.liveBadge, tone: "gold", pulse: true },
    STALE: { label: t.dataSource.staleBadge, tone: "neutral", pulse: false },
  };
  const status = sourceStatus[sourceLabel];

  return (
    <section className="text-center">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <p dir="ltr" className="text-xs uppercase tracking-[0.3em] text-text-secondary">
          {symbol}
        </p>
        <span className="text-xs text-text-muted">· {t.marketHeader.goldUsd}</span>
        <StatusIndicator label={status.label} tone={status.tone} pulse={status.pulse} />
      </div>

      <div className="mt-5 flex flex-wrap items-baseline justify-center gap-4">
        <span
          dir="ltr"
          className="text-gradient-gold text-7xl font-semibold tracking-tight tabular-nums sm:text-8xl lg:text-9xl"
        >
          ${price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2">
        <span
          dir="ltr"
          className={`text-base font-medium tabular-nums transition-colors duration-300 ${
            isPositiveChange ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {isPositiveChange ? "+" : ""}
          {changePercent.toFixed(2)}%
        </span>
        <span className="text-text-muted" aria-hidden="true">
          ·
        </span>
        <span className={`text-base font-medium tracking-tight ${BIAS_TEXT_COLOR[bias]}`}>{t.bias[bias]}</span>
      </div>

      <div className="mt-5">
        <StatusIndicator
          label={isMarketActive ? t.marketHeader.marketActive : t.marketHeader.marketClosed}
          tone={isMarketActive ? "bullish" : "muted"}
          pulse={isMarketActive}
        />
      </div>
    </section>
  );
}

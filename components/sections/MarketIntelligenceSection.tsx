"use client";

import type { MarketRegime as MarketRegimeType } from "@/types/trading";
import type { DisplaySource } from "@/lib/displaySource";
import type { MarketCondition, TimeframeDirection } from "@/lib/signalEngine/types";
import { MarketRegime } from "@/components/analysis/MarketRegime";
import { MarketIntelligence } from "@/components/analysis/MarketIntelligence";
import { Reveal } from "@/components/motion/Reveal";
import { useTranslations } from "@/lib/i18n/useTranslations";

const DIRECTION_DOT: Record<TimeframeDirection, string> = {
  BULLISH: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]",
  BEARISH: "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.7)]",
  NEUTRAL: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
  UNAVAILABLE: "bg-text-muted/40",
};

/** Real per-timeframe direction from the Phase 7 signal engine (lib/signalEngine/marketCondition.ts) — nothing here is invented. */
function TimeframeAlignmentStrip({ condition }: { condition: MarketCondition }) {
  const t = useTranslations();

  return (
    <div className="glass-panel rounded-xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          {t.marketIntelligenceSection.timeframeAlignment}
        </p>
        <span dir="ltr" className="text-xs text-text-muted tabular-nums">
          {t.marketIntelligenceSection.aligned(condition.aligned, condition.total)}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {condition.timeframes.map((tf) => (
          <div
            key={tf.timeframe}
            className="flex items-center gap-2 rounded-lg border border-line/60 bg-surface-2/50 px-3 py-2.5"
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${DIRECTION_DOT[tf.direction]}`} aria-hidden="true" />
            <div className="min-w-0">
              <p dir="ltr" className="text-xs font-medium text-text-primary">
                {tf.timeframe}
              </p>
              <p className="truncate text-[11px] text-text-muted">{t.timeframeDirection[tf.direction]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface MarketIntelligenceSectionProps {
  regime: MarketRegimeType;
  regimeReasons: string[];
  marketCondition: MarketCondition;
  displaySource: DisplaySource;
}

export function MarketIntelligenceSection({
  regime,
  regimeReasons,
  marketCondition,
  displaySource,
}: MarketIntelligenceSectionProps) {
  const t = useTranslations();

  return (
    <section id="market-intelligence" className="section-transition scroll-mt-20 pt-20 sm:pt-28">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">
          {t.marketIntelligenceSection.kicker}
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.marketIntelligenceSection.heading}
        </h2>
      </Reveal>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Reveal delay={100}>
          <MarketRegime regime={regime} reasons={regimeReasons} displaySource={displaySource} />
        </Reveal>
        <Reveal delay={200}>
          <TimeframeAlignmentStrip condition={marketCondition} />
        </Reveal>
      </div>

      <Reveal delay={150} className="mt-8">
        <MarketIntelligence displaySource={displaySource} />
      </Reveal>
    </section>
  );
}

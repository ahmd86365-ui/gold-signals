"use client";

import type { MarketBias, MarketSymbol, SignalDirection } from "@/types/trading";
import type { DisplaySource } from "@/lib/displaySource";
import { MarketHeader } from "@/components/market/MarketHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { useTranslations } from "@/lib/i18n/useTranslations";

const DIRECTION_COLOR: Record<SignalDirection, string> = {
  BUY: "text-emerald-400",
  SELL: "text-red-400",
  NEUTRAL: "text-text-secondary",
};

interface HeroProps {
  symbol: MarketSymbol;
  price: number;
  changePercent: number;
  bias: MarketBias;
  isMarketActive: boolean;
  displaySource: DisplaySource;
  signalDirection: SignalDirection;
  signalQuality: number;
}

/**
 * The opening section — reuses MarketHeader's exact data contract (same
 * price/bias/data-quality fields already computed in app/page.tsx) and adds
 * a headline signal callout sourced directly from the same SignalDecision
 * every other section reads. No new data, no new computation. The price is
 * the visual anchor; everything else is quiet context around it.
 */
export function Hero({
  symbol,
  price,
  changePercent,
  bias,
  isMarketActive,
  displaySource,
  signalDirection,
  signalQuality,
}: HeroProps) {
  const t = useTranslations();
  const directionCopy: Record<SignalDirection, string> = {
    BUY: t.strategyState.BUY,
    SELL: t.strategyState.SELL,
    NEUTRAL: t.strategyState.NO_TRADE,
  };

  return (
    <section className="relative -mx-5 overflow-hidden px-5 pb-6 pt-10 sm:-mx-6 sm:px-6 sm:pt-16">
      <div className="bg-market-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <Parallax
        strength={0.12}
        className="pointer-events-none absolute inset-x-0 -top-24 h-[32rem]"
      >
        <div
          className="mx-auto h-full max-w-4xl"
          style={{
            background: "radial-gradient(50% 50% at 50% 40%, var(--gold-glow), transparent 70%)",
          }}
        />
      </Parallax>

      <Reveal className="relative">
        <p className="text-center text-xs uppercase tracking-[0.4em] text-text-muted">
          GOLD<span className="text-gold">.</span>SIGNALS
        </p>
      </Reveal>

      <Reveal delay={120} className="relative mt-8">
        <MarketHeader
          symbol={symbol}
          price={price}
          changePercent={changePercent}
          bias={bias}
          isMarketActive={isMarketActive}
          sourceLabel={displaySource}
        />
      </Reveal>

      <Reveal delay={280} className="relative mt-10 flex justify-center">
        <div className="glass-panel inline-flex flex-wrap items-center justify-center gap-4 rounded-2xl px-5 py-4">
          <span className="text-xs uppercase tracking-wider text-text-secondary">
            {t.hero.currentSignal}
          </span>
          <span className={`text-2xl font-semibold tracking-tight ${DIRECTION_COLOR[signalDirection]}`}>
            {directionCopy[signalDirection]}
          </span>
          <span className="text-sm text-text-muted">
            {t.hero.quality}{" "}
            <span dir="ltr" className="font-medium text-gold tabular-nums">
              {signalQuality} / 100
            </span>
          </span>
          <a
            href="#signal-engine"
            className="text-xs font-medium text-gold transition-colors duration-200 hover:text-gold-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            {t.hero.seeWhy}
          </a>
        </div>
      </Reveal>

      <Reveal delay={400} className="relative mt-14 flex justify-center">
        <a
          href="#market-intelligence"
          aria-label={t.hero.scrollToMarketIntelligence}
          className="flex flex-col items-center gap-2 text-text-muted transition-colors duration-200 hover:text-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span className="text-[10px] uppercase tracking-[0.3em]">{t.hero.scroll}</span>
          <span className="h-8 w-px animate-pulse bg-current" aria-hidden="true" />
        </a>
      </Reveal>
    </section>
  );
}

"use client";

import type { MarketBias, Candle, Timeframe } from "@/types/trading";
import type { SignalDecision } from "@/lib/signalEngine/types";
import { GoldChart, type ChartLevels } from "@/components/chart/GoldChart";
import { SignalPanel } from "@/components/signal/SignalPanel";
import { Reveal } from "@/components/motion/Reveal";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface SignalEngineSectionProps {
  chartSeries: { timeframe: Timeframe; label: string; candles: Candle[] }[];
  chartLevels: ChartLevels | null;
  marketBias: MarketBias;
  source: "DEMO" | "LIVE";
  signal: SignalDecision;
}

export function SignalEngineSection({
  chartSeries,
  chartLevels,
  marketBias,
  source,
  signal,
}: SignalEngineSectionProps) {
  const t = useTranslations();

  return (
    <section id="signal-engine" className="section-transition relative scroll-mt-20 pt-20 sm:pt-28">
      <div
        className="wash-gold pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem]"
        aria-hidden="true"
      />

      <Reveal>
        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">{t.signalEngineSection.kicker}</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.signalEngineSection.heading}
        </h2>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_0.5fr] lg:items-start">
        <Reveal delay={100} className="order-2 lg:order-1">
          <GoldChart series={chartSeries} levels={chartLevels} bias={marketBias} sourceLabel={source} />
        </Reveal>
        <Reveal delay={200} className="order-1 lg:sticky lg:top-24 lg:order-2">
          <SignalPanel signal={signal} />
        </Reveal>
      </div>
    </section>
  );
}

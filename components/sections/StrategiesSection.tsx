"use client";

import Link from "next/link";
import type { StrategyEvaluation } from "@/lib/signalEngine/types";
import { StrategyTransparency } from "@/components/signal/StrategyTransparency";
import { Reveal } from "@/components/motion/Reveal";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function StrategiesSection({ evaluations }: { evaluations: StrategyEvaluation[] }) {
  const t = useTranslations();

  return (
    <section id="strategies" className="section-transition scroll-mt-20 pt-20 sm:pt-28">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">{t.strategiesSection.kicker}</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.strategiesSection.heading}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">
          {t.strategiesSection.description}
        </p>
      </Reveal>

      <Reveal delay={120} className="mt-8">
        <StrategyTransparency evaluations={evaluations} />
      </Reveal>

      <Reveal delay={200} className="mt-6">
        <Link
          href="/strategies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gold transition-colors duration-200 hover:text-gold-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {t.strategiesSection.viewRanking}
        </Link>
      </Reveal>
    </section>
  );
}

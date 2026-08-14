"use client";

import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { useTranslations } from "@/lib/i18n/useTranslations";

/**
 * A teaser, not an embed — running a backtest is a config-driven action
 * (timeframe, capital, costs, date range) that already has its own page.
 * See app/backtest-lab/page.tsx for the real thing. Deliberately darker and
 * more full-bleed than the surrounding sections — a visual "entering the
 * research environment" moment before handing off to /backtest-lab.
 */
export function BacktestTeaserSection() {
  const t = useTranslations();

  return (
    <section id="backtest" className="section-transition relative scroll-mt-20 pt-20 sm:pt-28">
      <Reveal>
        <div className="bg-market-grid relative -mx-5 overflow-hidden bg-surface-2/40 px-5 py-16 sm:-mx-6 sm:px-6 sm:py-24">
          <div className="relative mx-auto max-w-2xl text-center">
            <p dir="ltr" className="font-mono text-[11px] uppercase tracking-[0.35em] text-gold">
              {t.backtestTeaser.kicker}
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {t.backtestTeaser.heading}
            </h2>
            <p className="mt-4 text-sm leading-6 text-text-secondary sm:text-base">
              {t.backtestTeaser.description}
            </p>
            <Link
              href="/backtest-lab"
              className="mt-8 inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-gold-soft px-6 py-3 text-sm font-medium text-gold transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:bg-gold/15 hover:shadow-[0_8px_24px_-8px_var(--gold-glow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {t.backtestTeaser.cta}
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

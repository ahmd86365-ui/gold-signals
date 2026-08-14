"use client";

import type { DisplaySource } from "@/lib/displaySource";
import { LiveDataNotice } from "@/components/market/LiveDataNotice";
import { Reveal } from "@/components/motion/Reveal";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface LiveDataSectionProps {
  source: "DEMO" | "LIVE";
  displaySource: DisplaySource;
  lastUpdatedAt: number;
}

/**
 * Explicit, honest data-source proof. The actual Demo/Live switch lives at
 * the very top of the page (see app/page.tsx) so it stays visible even if
 * live data errors out entirely — this section explains and proves the
 * currently active state rather than re-rendering that same control.
 */
export function LiveDataSection({ source, displaySource, lastUpdatedAt }: LiveDataSectionProps) {
  const t = useTranslations();

  return (
    <section id="live-data" className="section-transition scroll-mt-20 pt-20 sm:pt-28">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">{t.liveDataSection.kicker}</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.liveDataSection.heading}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">
          {t.liveDataSection.description}
        </p>
      </Reveal>

      {source === "LIVE" && (
        <Reveal delay={120} className="mt-6">
          <LiveDataNotice stale={displaySource === "STALE"} lastUpdatedAt={lastUpdatedAt} />
        </Reveal>
      )}
    </section>
  );
}

"use client";

import type { AlignmentRankingEntry, StrategyResult } from "@/types/trading";
import type { DisplaySource } from "@/lib/displaySource";
import { StrategyAlignment } from "@/components/analysis/StrategyAlignment";
import { MarketStatus } from "@/components/market/MarketStatus";
import { Reveal } from "@/components/motion/Reveal";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface FullAnalysisProps {
  ranking: AlignmentRankingEntry[];
  results: StrategyResult[];
  session: string;
  isSessionActive: boolean;
  riskLevel: "ELEVATED" | "MODERATE";
  lastAnalyzedAt: number;
  displaySource: DisplaySource;
}

/**
 * The Phase 1-6 deep-dive: session/risk context plus the full per-strategy
 * ranking grid. Market regime and the intelligence-source list now live in
 * components/sections/MarketIntelligenceSection.tsx (the new narrative
 * section higher up the page) — kept here too would just repeat the same
 * component with the same props twice on one page.
 */
export function FullAnalysis({
  ranking,
  results,
  session,
  isSessionActive,
  riskLevel,
  lastAnalyzedAt,
  displaySource,
}: FullAnalysisProps) {
  const t = useTranslations();

  return (
    <section id="full-analysis" className="section-transition scroll-mt-20 pt-20 sm:pt-28">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">
          {t.fullAnalysis.kicker}
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.fullAnalysis.heading}
        </h2>
      </Reveal>

      <Reveal delay={100} className="mt-6">
        <MarketStatus
          session={session}
          isSessionActive={isSessionActive}
          riskLevel={riskLevel}
          lastAnalyzedAt={lastAnalyzedAt}
          displaySource={displaySource}
        />
      </Reveal>

      <Reveal delay={150} className="mt-10">
        <StrategyAlignment ranking={ranking} results={results} displaySource={displaySource} />
      </Reveal>
    </section>
  );
}

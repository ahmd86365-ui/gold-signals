"use client";

import Link from "next/link";
import { useTranslations } from "@/lib/i18n/useTranslations";

/** Kicker + title + intro paragraph at the top of /strategies. */
export function StrategiesPageIntro() {
  const t = useTranslations();
  const s = t.strategiesPage;
  return (
    <div className="border-b border-line pb-6">
      <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">{s.kicker}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{s.title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">
        {s.introBeforeLink}
        <strong className="text-text-primary">{s.introHistorical}</strong>
        {s.introMiddle}
        <Link
          href="/#full-analysis"
          className="text-gold underline-offset-2 transition-colors duration-200 hover:underline"
        >
          {s.introLink}
        </Link>
        {s.introAfterLink}
      </p>
    </div>
  );
}

interface StrategiesPageAssumptionsProps {
  timeframe: string;
  capital: string;
  riskPct: number;
  spread: string;
  slippage: string;
  commission: string;
  minTrades: number;
}

export function StrategiesPageAssumptions(props: StrategiesPageAssumptionsProps) {
  const t = useTranslations();
  return (
    <p className="mt-6 text-xs leading-5 text-text-muted">{t.strategiesPage.assumptions(props)}</p>
  );
}

/** Footer note pointing to the Backtest Lab. */
export function StrategiesPageFooterNote() {
  const t = useTranslations();
  const s = t.strategiesPage;
  return (
    <p className="mt-6 text-xs text-text-muted">
      {s.footerBeforeLink}
      <Link href="/backtest-lab" className="text-gold transition-colors duration-200 hover:underline">
        {s.footerLink}
      </Link>
      {s.footerAfterLink}
    </p>
  );
}

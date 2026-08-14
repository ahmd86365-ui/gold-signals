"use client";

import Link from "next/link";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface DataSourceToggleProps {
  active: "DEMO" | "LIVE";
}

const OPTION_CLASS =
  "rounded-lg border border-line px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-text-secondary transition-all duration-200 hover:border-line-strong hover:text-text-primary aria-[current=page]:border-gold/40 aria-[current=page]:bg-gold-soft aria-[current=page]:text-gold aria-[current=page]:shadow-[0_0_16px_-4px_var(--gold-glow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * Client-rendered (needs useTranslations) navigation between the demo and
 * live dashboard — mirrors the DEMO/REAL_HISTORICAL radios in
 * components/backtest/BacktestConfigForm.tsx but as page links since
 * there's no other form state to submit alongside it.
 */
export function DataSourceToggle({ active }: DataSourceToggleProps) {
  const t = useTranslations();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/?source=demo" aria-current={active === "DEMO" ? "page" : undefined} className={OPTION_CLASS}>
        {t.dataSource.demoDataLink}
      </Link>
      <Link href="/?source=live" aria-current={active === "LIVE" ? "page" : undefined} className={OPTION_CLASS}>
        {t.dataSource.liveDataLink}
      </Link>
      <span className="text-[11px] text-text-muted">{t.dataSource.requiresKey}</span>
    </div>
  );
}

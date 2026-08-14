"use client";

import { PrimaryNav } from "@/components/layout/PrimaryNav";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="section-transition relative mt-16 px-5 pb-24 pt-14 sm:px-6 sm:pt-20 md:pb-14">
      <div
        className="wash-gold pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 opacity-60"
        aria-hidden="true"
      />
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-7 text-center">
        <p className="text-gradient-gold text-2xl font-semibold tracking-tight sm:text-3xl">
          GOLD.SIGNALS
        </p>

        <PrimaryNav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-text-secondary" />

        <LanguageSwitcher />

        <p className="mx-auto max-w-2xl text-[11px] leading-5 text-text-muted">{t.footer.disclaimer}</p>
      </div>
    </footer>
  );
}

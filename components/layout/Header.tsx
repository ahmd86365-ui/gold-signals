"use client";

import { PrimaryNav } from "@/components/layout/PrimaryNav";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useTranslations } from "@/lib/i18n/useTranslations";

export function Header() {
  const t = useTranslations();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface-0/80 backdrop-blur-xl transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-6">
        <div>
          <p className="text-lg font-semibold tracking-tight sm:text-xl">
            GOLD<span className="text-gold">.</span>SIGNALS
          </p>
          <p className="mt-0.5 hidden text-[10px] uppercase tracking-[0.3em] text-text-muted sm:block">
            {t.nav.tagline}
          </p>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <PrimaryNav className="hidden items-center gap-8 text-sm text-text-secondary md:flex" />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}

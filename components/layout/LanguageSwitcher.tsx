"use client";

import { useTranslations, useLocale } from "@/lib/i18n/useTranslations";
import type { Locale } from "@/lib/i18n/locale";

const OPTIONS: { value: Locale; labelKey: "en" | "ar"; ariaKey: "switchToEnglish" | "switchToArabic" }[] = [
  { value: "en", labelKey: "en", ariaKey: "switchToEnglish" },
  { value: "ar", labelKey: "ar", ariaKey: "switchToArabic" },
];

/**
 * "EN | AR" toggle. Keyboard-operable (plain <button>s, native focus
 * order), aria-pressed communicates the active language to screen
 * readers, and the focus-visible ring matches the gold-outline pattern
 * used by every other interactive element in the app.
 */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const t = useTranslations();
  const { locale, setLocale } = useLocale();

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-lg border border-line p-0.5 text-xs font-semibold uppercase tracking-wide ${className}`}
      role="group"
      aria-label={t.nav.tagline}
    >
      {OPTIONS.map((option) => {
        const active = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={t.languageSwitcher[option.ariaKey]}
            onClick={() => setLocale(option.value)}
            className={`rounded-md px-2.5 py-1 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              active ? "bg-gold-soft text-gold" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {t.languageSwitcher[option.labelKey]}
          </button>
        );
      })}
    </div>
  );
}

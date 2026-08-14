"use client";

import { useLocale } from "./LocaleProvider";
import { en } from "./translations/en";
import { ar } from "./translations/ar";
import type { Dictionary } from "./translations/en";

const DICTIONARIES = { en, ar } as const;

/** Returns the current locale's full typed dictionary — `t.hero.currentSignal`, not a string-keyed lookup function. */
export function useTranslations(): Dictionary {
  const { locale } = useLocale();
  return DICTIONARIES[locale];
}

export { useLocale };

"use client";

import { useTranslations } from "@/lib/i18n/useTranslations";

export function DemoBacktestNotice() {
  const t = useTranslations();
  return (
    <div className="rounded-xl border border-gold/20 bg-gold-soft px-4 py-3 backdrop-blur-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        {t.demoBacktestNotice.title}
      </p>
      <p className="mt-1 text-xs leading-5 text-text-secondary">{t.demoBacktestNotice.body}</p>
    </div>
  );
}

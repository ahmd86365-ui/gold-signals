"use client";

import type { ProviderError } from "@/types/backtest";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface ProviderErrorNoticeProps {
  error: ProviderError;
  /** Defaults to the real-historical-backtest wording; live data passes "live". */
  context?: "live" | "historical";
}

export function ProviderErrorNotice({ error, context = "historical" }: ProviderErrorNoticeProps) {
  const t = useTranslations();
  const title = context === "live" ? t.providerError.liveTitle : t.providerError.historicalTitle;
  const fallbackHint = context === "live" ? t.providerError.liveHint : t.providerError.historicalHint;

  return (
    <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-8 text-center backdrop-blur-sm">
      <p className="text-base font-semibold tracking-tight text-red-400">{title}</p>
      <p className="mt-2 text-xs uppercase tracking-wider text-text-secondary">
        {t.providerErrorKinds[error.kind]}
      </p>
      <p className="mx-auto mt-4 max-w-md text-xs leading-5 text-text-muted">{error.message}</p>
      <p className="mx-auto mt-3 max-w-md text-[11px] leading-4 text-text-muted">{fallbackHint}</p>
    </div>
  );
}

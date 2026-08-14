"use client";

import { useSyncExternalStore } from "react";
import type { DisplaySource } from "@/lib/displaySource";
import { useTranslations } from "@/lib/i18n/useTranslations";

const noopSubscribe = () => () => {};

/**
 * Date.now() can't be called directly during render (impure — see
 * react-hooks/purity). useSyncExternalStore is React's sanctioned escape
 * hatch for reading a mutable external value like the wall clock: no
 * subscription needed (we don't need live ticking, just "now" as of this
 * render), and getServerSnapshot keeps the first client render identical
 * to the server's so there's no hydration mismatch.
 */
function useNow(): number | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => Date.now(),
    () => null
  );
}

interface MarketStatusProps {
  session: string;
  isSessionActive: boolean;
  riskLevel: "ELEVATED" | "MODERATE";
  lastAnalyzedAt: number;
  displaySource: DisplaySource;
}

export function MarketStatus({
  session,
  isSessionActive,
  riskLevel,
  lastAnalyzedAt,
  displaySource,
}: MarketStatusProps) {
  const t = useTranslations();
  const now = useNow();

  const displaySourceLabel: Record<DisplaySource, string> = {
    LIVE: t.marketStatus.liveData,
    STALE: t.marketStatus.liveDataStale,
    DEMO: t.marketStatus.demoData,
  };

  function formatRelativeTime(timestamp: number): string {
    if (now === null) return t.marketStatus.justNow;

    const diffMs = now - timestamp;
    const diffMinutes = Math.round(diffMs / 60000);

    if (diffMinutes < 1) return t.marketStatus.justNow;
    if (diffMinutes === 1) return t.marketStatus.oneMinuteAgo;
    if (diffMinutes < 60) return t.marketStatus.minutesAgo(diffMinutes);

    const diffHours = Math.round(diffMinutes / 60);
    return diffHours === 1 ? t.marketStatus.oneHourAgo : t.marketStatus.hoursAgo(diffHours);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="glass-panel rounded-xl p-5 transition-colors duration-300 hover:border-line-strong">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          {t.marketStatus.currentSession}
        </p>
        <p className="mt-2 font-medium">{session}</p>
        <p
          className={`mt-1 text-xs ${
            isSessionActive ? "text-emerald-400" : "text-text-muted"
          }`}
        >
          {isSessionActive ? t.marketStatus.active : t.marketStatus.closed}
        </p>
      </div>

      <div className="glass-panel rounded-xl p-5 transition-colors duration-300 hover:border-line-strong">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          {t.marketStatus.riskLevel}
        </p>
        <p className="mt-2 font-medium">{t.riskLevel[riskLevel]}</p>
        <p className="mt-1 text-xs text-text-muted">
          {t.marketStatus.basedOnVolatility}
        </p>
      </div>

      <div className="glass-panel rounded-xl p-5 transition-colors duration-300 hover:border-line-strong">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          {t.marketStatus.lastAnalysis}
        </p>
        <p className="mt-2 font-medium">{formatRelativeTime(lastAnalyzedAt)}</p>
        <p className="mt-1 text-xs text-text-muted">{displaySourceLabel[displaySource]}</p>
      </div>
    </div>
  );
}

"use client";

import { useTranslations } from "@/lib/i18n/useTranslations";

interface LiveDataNoticeProps {
  stale?: boolean;
  lastUpdatedAt?: number;
}

function formatUpdatedAt(timestamp: number): string {
  return `${new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
  })} UTC`;
}

export function LiveDataNotice({ stale = false, lastUpdatedAt }: LiveDataNoticeProps) {
  const t = useTranslations();
  const updatedAt = lastUpdatedAt ? formatUpdatedAt(lastUpdatedAt) : null;

  if (stale) {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3 backdrop-blur-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
          {t.liveDataNotice.staleTitle}
        </p>
        <p className="mt-1 text-xs leading-5 text-text-secondary">{t.liveDataNotice.staleBody(updatedAt)}</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gold/20 bg-gold-soft px-4 py-3 backdrop-blur-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        {t.liveDataNotice.liveTitle}
      </p>
      <p className="mt-1 text-xs leading-5 text-text-secondary">{t.liveDataNotice.liveBody(updatedAt)}</p>
    </div>
  );
}

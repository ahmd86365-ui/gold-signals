import type { DisplaySource } from "@/lib/displaySource";

interface MarketStatusProps {
  session: string;
  isSessionActive: boolean;
  riskLevel: string;
  lastAnalyzedAt: number;
  displaySource: DisplaySource;
}

const DISPLAY_SOURCE_LABEL: Record<DisplaySource, string> = {
  LIVE: "Live data",
  STALE: "Live data (stale)",
  DEMO: "Demo data",
};

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffMinutes = Math.round(diffMs / 60000);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes === 1) return "1 minute ago";
  if (diffMinutes < 60) return `${diffMinutes} minutes ago`;

  const diffHours = Math.round(diffMinutes / 60);
  return diffHours === 1 ? "1 hour ago" : `${diffHours} hours ago`;
}

export function MarketStatus({
  session,
  isSessionActive,
  riskLevel,
  lastAnalyzedAt,
  displaySource,
}: MarketStatusProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-xl border border-line bg-surface-1 p-5">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          Current Session
        </p>
        <p className="mt-2 font-medium">{session}</p>
        <p
          className={`mt-1 text-xs ${
            isSessionActive ? "text-emerald-400" : "text-text-muted"
          }`}
        >
          {isSessionActive ? "Active" : "Closed"}
        </p>
      </div>

      <div className="rounded-xl border border-line bg-surface-1 p-5">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          Risk Level
        </p>
        <p className="mt-2 font-medium">{riskLevel}</p>
        <p className="mt-1 text-xs text-text-muted">
          Based on current volatility
        </p>
      </div>

      <div className="rounded-xl border border-line bg-surface-1 p-5">
        <p className="text-xs uppercase tracking-wider text-text-secondary">
          Last Analysis
        </p>
        <p className="mt-2 font-medium">{formatRelativeTime(lastAnalyzedAt)}</p>
        <p className="mt-1 text-xs text-text-muted">{DISPLAY_SOURCE_LABEL[displaySource]}</p>
      </div>
    </div>
  );
}

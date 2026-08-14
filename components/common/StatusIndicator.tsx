export type StatusTone = "bullish" | "bearish" | "neutral" | "gold" | "muted";

interface StatusIndicatorProps {
  label: string;
  tone?: StatusTone;
  pulse?: boolean;
}

const DOT_STYLES: Record<StatusTone, string> = {
  bullish: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]",
  bearish: "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.7)]",
  neutral: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
  gold: "bg-gold shadow-[0_0_8px_var(--gold-glow)]",
  muted: "bg-text-muted",
};

const TEXT_STYLES: Record<StatusTone, string> = {
  bullish: "text-emerald-400",
  bearish: "text-red-400",
  neutral: "text-amber-400",
  gold: "text-gold",
  muted: "text-text-secondary",
};

export function StatusIndicator({
  label,
  tone = "muted",
  pulse = false,
}: StatusIndicatorProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        {pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${DOT_STYLES[tone]}`}
          />
        )}
        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${DOT_STYLES[tone]}`}
        />
      </span>
      <span className={`text-xs font-medium tracking-wide ${TEXT_STYLES[tone]}`}>
        {label}
      </span>
    </span>
  );
}

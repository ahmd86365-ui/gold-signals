import type { ReactNode } from "react";

export type BadgeTone = "bullish" | "bearish" | "neutral" | "gold" | "muted";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_STYLES: Record<BadgeTone, string> = {
  bullish: "bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20",
  bearish: "bg-red-500/10 text-red-400 ring-1 ring-inset ring-red-500/20",
  neutral: "bg-amber-400/10 text-amber-400 ring-1 ring-inset ring-amber-400/20",
  gold: "bg-gold-soft text-gold ring-1 ring-inset ring-gold/25",
  muted: "bg-white/5 text-text-secondary ring-1 ring-inset ring-white/10",
};

export function Badge({ children, tone = "muted", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide transition-colors duration-200 ${TONE_STYLES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

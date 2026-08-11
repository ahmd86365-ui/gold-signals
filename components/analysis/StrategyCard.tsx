import type { AlignmentLabel, MarketBias, Timeframe } from "@/types/trading";
import { Badge, type BadgeTone } from "@/components/common/Badge";

interface StrategyCardProps {
  rank: number;
  name: string;
  timeframe: Timeframe;
  direction: MarketBias;
  score: number;
  alignment: AlignmentLabel;
  reasons: string[];
}

const DIRECTION_BAR: Record<MarketBias, string> = {
  BULLISH: "bg-emerald-400",
  BEARISH: "bg-red-400",
  NEUTRAL: "bg-amber-400",
};

const ALIGNMENT_TONE: Record<AlignmentLabel, BadgeTone> = {
  STRONG: "bullish",
  MODERATE: "neutral",
  WEAK: "muted",
  NONE: "muted",
};

export function StrategyCard({
  rank,
  name,
  timeframe,
  direction,
  score,
  alignment,
  reasons,
}: StrategyCardProps) {
  return (
    <div className="rounded-xl border border-line bg-surface-1 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-text-muted">#{rank}</p>
          <p className="mt-0.5 font-medium">{name}</p>
          <p className="mt-1 text-xs text-text-secondary">
            {timeframe} · {direction}
          </p>
        </div>

        <Badge tone={ALIGNMENT_TONE[alignment]}>{alignment}</Badge>
      </div>

      <div className="mt-5 flex items-end justify-between">
        <div>
          <p className="text-xs text-text-muted">Signal Score</p>
          <p className="mt-1 text-2xl font-semibold">{score}</p>
        </div>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
        <div
          className={`h-full rounded-full ${DIRECTION_BAR[direction]}`}
          style={{ width: `${score}%` }}
        />
      </div>

      {reasons.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-xs text-text-muted">
          {reasons.map((reason) => (
            <li key={reason}>· {reason}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

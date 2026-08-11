interface SignalScoreProps {
  score: number;
}

export function SignalScore({ score }: SignalScoreProps) {
  return (
    <div className="rounded-xl border border-line bg-surface-2 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-text-secondary">
          Signal Score
        </span>
        <span className="text-sm font-semibold text-gold">{score} / 100</span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-gold"
          style={{ width: `${score}%` }}
        />
      </div>

      <p className="mt-3 text-[11px] leading-4 text-text-muted">
        Internal strategy-alignment score. Not a probability of winning.
      </p>
    </div>
  );
}

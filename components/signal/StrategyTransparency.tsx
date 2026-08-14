import type { StrategyEvaluation, StrategyEvaluationState } from "@/lib/signalEngine/types";
import { Badge, type BadgeTone } from "@/components/common/Badge";

const STATE_TONE: Record<StrategyEvaluationState, BadgeTone> = {
  BUY: "bullish",
  SELL: "bearish",
  NO_TRADE: "muted",
};

const STATE_LABEL: Record<StrategyEvaluationState, string> = {
  BUY: "BUY",
  SELL: "SELL",
  NO_TRADE: "NO TRADE",
};

/**
 * Compact per-strategy transparency table (AGENTS.md Phase 7 §16) — reads
 * directly from the signal engine's StrategyEvaluation[], never
 * recomputing direction or quality itself.
 */
export function StrategyTransparency({ evaluations }: { evaluations: StrategyEvaluation[] }) {
  return (
    <div className="rounded-xl border border-line bg-surface-1 p-5">
      <p className="text-xs uppercase tracking-wider text-text-secondary">Strategy Transparency</p>
      <p className="mt-1 text-sm text-text-secondary">Why each strategy is or isn&apos;t currently preferred</p>

      <ul className="mt-4 divide-y divide-line">
        {evaluations.map((evaluation) => (
          <li key={evaluation.strategyId} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="font-medium text-text-primary">{evaluation.strategyName}</p>
              <p className="mt-0.5 text-xs text-text-muted">{evaluation.statusReason}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-text-secondary">{evaluation.score} / 100</span>
              <Badge tone={STATE_TONE[evaluation.state]}>{STATE_LABEL[evaluation.state]}</Badge>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

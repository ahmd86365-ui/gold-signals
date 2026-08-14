"use client";

import type { StrategyEvaluation, StrategyEvaluationState } from "@/lib/signalEngine/types";
import { Badge, type BadgeTone } from "@/components/common/Badge";
import { useTranslations } from "@/lib/i18n/useTranslations";

const STATE_TONE: Record<StrategyEvaluationState, BadgeTone> = {
  BUY: "bullish",
  SELL: "bearish",
  NO_TRADE: "muted",
};

const SCORE_BAR_TONE: Record<StrategyEvaluationState, string> = {
  BUY: "from-emerald-500 to-emerald-400",
  SELL: "from-red-500 to-red-400",
  NO_TRADE: "from-gold-strong to-gold",
};

/**
 * Compact per-strategy transparency, presented as interactive tiles
 * (AGENTS.md Phase 7 §16) — reads directly from the signal engine's
 * StrategyEvaluation[], never recomputing direction or quality itself.
 * Hovering or focusing a tile reveals its statusReason/top reason via a
 * pure-CSS grid-rows transition — no JS state, keyboard-accessible via
 * :focus-visible on the tile itself.
 */
export function StrategyTransparency({ evaluations }: { evaluations: StrategyEvaluation[] }) {
  const t = useTranslations();
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {evaluations.map((evaluation) => {
        const strategyName =
          t.strategyNames[evaluation.strategyId as keyof typeof t.strategyNames] ?? evaluation.strategyName;
        return (
          <div
            key={evaluation.strategyId}
            tabIndex={0}
            className="group glass-panel relative rounded-xl p-5 outline-none transition-all duration-300 hover:-translate-y-1 hover:border-line-strong focus-visible:-translate-y-1 focus-visible:border-gold/40"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium text-text-primary">{strategyName}</p>
              <Badge tone={STATE_TONE[evaluation.state]}>{t.strategyState[evaluation.state]}</Badge>
            </div>

            <p className="mt-4 text-3xl font-semibold tabular-nums text-text-primary" dir="ltr">
              {evaluation.score}
              <span className="text-sm font-normal text-text-muted"> / 100</span>
            </p>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
              <div
                className={`h-full rounded-full bg-gradient-to-r transition-[width] duration-700 ease-out ${SCORE_BAR_TONE[evaluation.state]}`}
                style={{ width: `${evaluation.score}%` }}
              />
            </div>

            <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <p className="mt-4 border-t border-line/60 pt-3 text-xs leading-5 text-text-secondary">
                  {evaluation.statusReason}
                </p>
                <p className="mt-2 text-[11px] uppercase tracking-wider text-text-muted">
                  {t.strategyTransparency.risk} <span className="text-text-secondary">{t.riskLevel[evaluation.riskLevel]}</span>
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

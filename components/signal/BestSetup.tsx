import type { SignalFusionResult } from "@/types/trading";
import type { BestCurrentSetup } from "@/lib/bestSetup";
import { Badge } from "@/components/common/Badge";
import { SignalLevels } from "@/components/signal/SignalLevels";
import { SignalScore } from "@/components/signal/SignalScore";
import { SignalReasons } from "@/components/signal/SignalReasons";
import { SignalStatus } from "@/components/signal/SignalStatus";

interface BestSetupProps {
  bestSetup: BestCurrentSetup | null;
  fusion: SignalFusionResult;
}

export function BestSetup({ bestSetup, fusion }: BestSetupProps) {
  if (!bestSetup) {
    return (
      <section
        id="best-setup"
        className="scroll-mt-20 rounded-2xl border border-line surface-elevated p-6 sm:p-8"
      >
        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">
          Best Setup Right Now
        </p>

        <div className="mt-8 flex flex-col items-center py-6 text-center">
          <p className="text-2xl font-semibold text-text-primary">NO TRADE</p>
          <p className="mt-1 text-sm text-text-muted">
            No high-confidence setup
          </p>
          <p className="mt-4 max-w-sm text-sm leading-6 text-text-secondary">
            Current market conditions do not provide a sufficiently strong
            setup. {fusion.reasons[0]}
          </p>
        </div>

        <a
          href="#full-analysis"
          className="mt-6 flex items-center justify-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-text-secondary transition hover:border-line-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          View Full Analysis <span aria-hidden="true">→</span>
        </a>
      </section>
    );
  }

  const { result, ranking, signal } = bestSetup;
  const isBuy = signal.direction === "BUY";
  const directionColor = isBuy ? "text-emerald-400" : "text-red-400";
  const fusionAgrees = fusion.decision === signal.direction;

  const reasons = result.conditions
    .filter((condition) => condition.met)
    .map((condition) => condition.detail);
  if (fusionAgrees) {
    reasons.push(
      `Confirmed by signal fusion — ${fusion.agreeingCount} independent strategies agree.`
    );
  }

  return (
    <section
      id="best-setup"
      className="scroll-mt-20 rounded-2xl border border-gold/20 surface-elevated p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">
          Best Setup Right Now
        </p>
        <Badge tone="gold">{ranking.alignment} ALIGNMENT</Badge>
      </div>

      <div className="mt-6">
        <p className={`text-4xl font-semibold tracking-tight ${directionColor}`}>
          {signal.direction}
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          {result.strategy} · {signal.timeframe}
        </p>
      </div>

      <div className="mt-6">
        <SignalStatus
          status={signal.status}
          createdAt={signal.createdAt}
          validUntil={signal.validUntil}
        />
      </div>

      <div className="mt-6 border-t border-line pt-2">
        <SignalLevels
          entry={signal.entry}
          stopLoss={signal.stopLoss}
          takeProfit1={signal.takeProfit1}
          takeProfit2={signal.takeProfit2}
        />
      </div>

      <div className="mt-6">
        <SignalScore score={signal.score} />
      </div>

      <div className="mt-4">
        <SignalReasons reasons={reasons} />
      </div>

      {!fusionAgrees && (
        <p className="mt-4 text-xs leading-5 text-amber-400/80">
          ⚠ Signal fusion returned {fusion.decision === "NO_TRADE" ? "NO TRADE" : fusion.decision}{" "}
          across all strategies — {fusion.reasons[0] ?? "not all strategies agree with this setup."}
        </p>
      )}

      <a
        href="#full-analysis"
        className="mt-6 flex items-center justify-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-text-secondary transition hover:border-line-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        View Full Analysis <span aria-hidden="true">→</span>
      </a>

      <p className="mt-5 text-[11px] leading-4 text-text-muted">
        DEMO values generated from simulated data. Not financial advice.
      </p>
    </section>
  );
}

import type { DataQuality, RiskLevel, SignalDecision } from "@/lib/signalEngine/types";
import { Badge, type BadgeTone } from "@/components/common/Badge";
import { SignalLevels } from "@/components/signal/SignalLevels";

const DATA_QUALITY_TONE: Record<DataQuality, BadgeTone> = {
  LIVE: "gold",
  DEMO: "muted",
  STALE: "neutral",
  UNAVAILABLE: "bearish",
};

const RISK_TONE: Record<RiskLevel, BadgeTone> = {
  LOW: "bullish",
  MEDIUM: "neutral",
  HIGH: "bearish",
};

function EvidenceList({ title, items, emptyText }: { title: string; items: string[]; emptyText: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-text-secondary">{title}</p>
      {items.length > 0 ? (
        <ul className="mt-2 space-y-1.5 text-sm text-text-secondary">
          {items.slice(0, 5).map((item, index) => (
            <li key={`${title}-${index}`} className="flex items-start gap-2">
              <span className="mt-0.5 text-text-muted" aria-hidden="true">
                •
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-text-muted">{emptyText}</p>
      )}
    </div>
  );
}

/**
 * The "SIGNAL" area (AGENTS.md Phase 7 §15) — reads entirely from a
 * pre-computed SignalDecision (lib/signalEngine/engine.ts). This
 * component does no trading-logic calculation of its own.
 */
export function SignalPanel({ signal }: { signal: SignalDecision }) {
  const isActionable = signal.direction !== "NEUTRAL";
  const directionColor =
    signal.direction === "BUY" ? "text-emerald-400" : signal.direction === "SELL" ? "text-red-400" : "text-text-primary";

  const levels =
    signal.risk.entry !== null &&
    signal.risk.stopLoss !== null &&
    signal.risk.takeProfit1 !== null &&
    signal.risk.takeProfit2 !== null
      ? {
          entry: signal.risk.entry,
          stopLoss: signal.risk.stopLoss,
          takeProfit1: signal.risk.takeProfit1,
          takeProfit2: signal.risk.takeProfit2,
        }
      : null;

  return (
    <section id="best-setup" className="scroll-mt-20 rounded-2xl border border-line surface-elevated p-6 sm:p-8">
      <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">Signal</p>

      <div className="mt-4">
        <p className={`text-4xl font-semibold tracking-tight ${directionColor}`}>
          {isActionable ? signal.direction : "NO TRADE"}
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          {signal.timeframe} · {signal.marketRegime.replace(/_/g, " ")}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-text-muted">Signal Quality</p>
          <p className="mt-1 text-lg font-semibold text-gold">{signal.quality} / 100</p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Strategy Agreement</p>
          <p className="mt-1 text-lg font-semibold">
            {signal.agreement.agreeing} / {signal.agreement.total}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Data</p>
          <p className="mt-1">
            <Badge tone={DATA_QUALITY_TONE[signal.dataQuality]}>{signal.dataQuality}</Badge>
          </p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Risk</p>
          <p className="mt-1">
            <Badge tone={RISK_TONE[signal.risk.level]}>{signal.risk.level}</Badge>
          </p>
        </div>
      </div>

      {levels && (
        <div className="mt-6 border-t border-line pt-2">
          <SignalLevels {...levels} />
        </div>
      )}

      <div className="mt-6 space-y-5">
        <div>
          <p className="text-xs uppercase tracking-wider text-text-secondary">Why This Signal</p>
          <ul className="mt-2 space-y-1.5 text-sm text-text-secondary">
            {signal.reasons.map((reason, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="mt-0.5 text-gold" aria-hidden="true">
                  →
                </span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <EvidenceList
          title="Confirmations"
          items={signal.evidence.confirmations}
          emptyText="No confirming strategies right now."
        />
        <EvidenceList title="Weaknesses" items={signal.evidence.weaknesses} emptyText="None noted." />
        <EvidenceList
          title="Invalidation"
          items={signal.evidence.invalidation}
          emptyText="No active directional setup to invalidate."
        />
      </div>

      <details className="mt-6 rounded-lg border border-line bg-surface-2 p-4 text-sm">
        <summary className="cursor-pointer text-xs uppercase tracking-wider text-text-secondary">
          Indicator Detail ({signal.timeframe})
        </summary>
        <ul className="mt-3 space-y-2 text-xs text-text-muted">
          {signal.indicators.map((indicator) => (
            <li key={indicator.id}>
              <span className="font-medium text-text-secondary">{indicator.label}:</span> {indicator.reason}
            </li>
          ))}
        </ul>
      </details>

      <p className="mt-5 text-[11px] leading-4 text-text-muted">
        Signal Quality is an internal, deterministic alignment score — not a probability of profit and not a
        guarantee. Trade levels are ATR-based, not a promise that any target will be reached.
      </p>
    </section>
  );
}

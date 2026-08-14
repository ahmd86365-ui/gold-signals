"use client";

import type { ReactNode } from "react";
import type { DataQuality, RiskLevel, SignalDecision } from "@/lib/signalEngine/types";
import type { SignalDirection } from "@/types/trading";
import { Badge, type BadgeTone } from "@/components/common/Badge";
import { SignalLevels } from "@/components/signal/SignalLevels";
import { useTranslations } from "@/lib/i18n/useTranslations";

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

function StatTile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line/70 bg-surface-2/60 p-3">
      <p className="text-[11px] uppercase tracking-wider text-text-muted">{label}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

/**
 * The "SIGNAL" area (AGENTS.md Phase 7 §15) — reads entirely from a
 * pre-computed SignalDecision (lib/signalEngine/engine.ts). This
 * component does no trading-logic calculation of its own.
 */
export function SignalPanel({ signal }: { signal: SignalDecision }) {
  const t = useTranslations();
  const directionCopy: Record<SignalDirection, string> = {
    BUY: t.strategyState.BUY,
    SELL: t.strategyState.SELL,
    NEUTRAL: t.strategyState.NO_TRADE,
  };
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
    <section
      id="best-setup"
      className="glow-gold glass-panel scroll-mt-20 rounded-2xl p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.6)] sm:p-8"
    >
      <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">{t.signalPanel.kicker}</p>

      <div className="mt-4">
        <p className={`text-5xl font-semibold tracking-tight transition-colors duration-300 ${directionColor}`}>
          {directionCopy[signal.direction]}
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          {signal.timeframe} · {t.regime[signal.marketRegime]}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label={t.signalPanel.signalQuality}>
          <p className="text-lg font-semibold text-gold tabular-nums" dir="ltr">
            {signal.quality} / 100
          </p>
        </StatTile>
        <StatTile label={t.signalPanel.strategyAgreement}>
          <p className="text-lg font-semibold tabular-nums" dir="ltr">
            {signal.agreement.agreeing} / {signal.agreement.total}
          </p>
        </StatTile>
        <StatTile label={t.signalPanel.data}>
          <Badge tone={DATA_QUALITY_TONE[signal.dataQuality]}>{t.dataQualityLabel[signal.dataQuality]}</Badge>
        </StatTile>
        <StatTile label={t.signalPanel.risk}>
          <Badge tone={RISK_TONE[signal.risk.level]}>{t.riskLevel[signal.risk.level]}</Badge>
        </StatTile>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold-strong to-gold transition-[width] duration-700 ease-out"
          style={{ width: `${signal.quality}%` }}
        />
      </div>

      {levels && (
        <div className="mt-6 border-t border-line/70 pt-2">
          <SignalLevels {...levels} />
        </div>
      )}

      <div className="mt-6 space-y-5">
        <div>
          <p className="text-xs uppercase tracking-wider text-text-secondary">{t.signalPanel.whyThisSignal}</p>
          <ul className="mt-2 space-y-1.5 text-sm text-text-secondary">
            {signal.reasons.map((reason, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="mt-0.5 rtl:-scale-x-100 text-gold" aria-hidden="true">
                  →
                </span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <EvidenceList
          title={t.signalPanel.confirmations}
          items={signal.evidence.confirmations}
          emptyText={t.signalPanel.noConfirming}
        />
        <EvidenceList title={t.signalPanel.weaknesses} items={signal.evidence.weaknesses} emptyText={t.signalPanel.noneNoted} />
        <EvidenceList
          title={t.signalPanel.invalidation}
          items={signal.evidence.invalidation}
          emptyText={t.signalPanel.noActiveSetup}
        />
      </div>

      <details className="group mt-6 rounded-lg border border-line/70 bg-surface-2/60 p-4 text-sm">
        <summary className="cursor-pointer text-xs uppercase tracking-wider text-text-secondary transition-colors duration-200 group-open:text-text-primary">
          {t.signalPanel.indicatorDetail(signal.timeframe)}
        </summary>
        <ul className="mt-3 space-y-2 text-xs text-text-muted">
          {signal.indicators.map((indicator) => (
            <li key={indicator.id}>
              <span className="font-medium text-text-secondary">{indicator.label}:</span> {indicator.reason}
            </li>
          ))}
        </ul>
      </details>

      <p className="mt-5 text-[11px] leading-4 text-text-muted">{t.signalPanel.disclaimer}</p>
    </section>
  );
}

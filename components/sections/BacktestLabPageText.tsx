"use client";

import { Badge } from "@/components/common/Badge";
import { BreakdownTable } from "@/components/backtest/BreakdownTable";
import { useTranslations } from "@/lib/i18n/useTranslations";
import type { MarketRegimePerformance, SessionPerformance, StrategyRankingResult } from "@/types/backtest";

/** Kicker + title + intro paragraph at the top of /backtest-lab. */
export function BacktestLabPageIntro() {
  const t = useTranslations();
  const s = t.backtestLabPage;
  return (
    <div className="border-b border-line pb-6">
      <p className="text-xs uppercase tracking-[0.2em] text-text-secondary">{s.kicker}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{s.title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">{s.intro}</p>
    </div>
  );
}

/** Section-header labels reused across /backtest-lab (no interpolation). */
type SectionLabelKey = "dataQuality" | "equityCurve" | "tradeHistory" | "byRegime" | "bySession";

export function BacktestLabSectionLabel({ labelKey }: { labelKey: SectionLabelKey }) {
  const t = useTranslations();
  return <p className="mb-3 text-xs uppercase tracking-wider text-text-secondary">{t.backtestLabPage[labelKey]}</p>;
}

interface PerformanceSummaryHeaderProps {
  strategyId: string;
  strategyFallbackName: string;
  timeframe: string;
  candleCount: string;
  historicalScore: string;
  status: StrategyRankingResult["status"];
  insufficientSample: boolean;
}

export function PerformanceSummaryHeader({
  strategyId,
  strategyFallbackName,
  timeframe,
  candleCount,
  historicalScore,
  status,
  insufficientSample,
}: PerformanceSummaryHeaderProps) {
  const t = useTranslations();
  const s = t.backtestLabPage;
  const strategyName = t.strategyNames[strategyId as keyof typeof t.strategyNames] ?? strategyFallbackName;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs uppercase tracking-wider text-text-secondary">{s.performanceSummary}</p>
        <p className="mt-1 text-sm text-text-secondary">{s.summaryLine(strategyName, timeframe, candleCount)}</p>
      </div>
      <Badge tone={insufficientSample ? "muted" : "gold"}>
        {s.historicalScoreBadge(historicalScore, t.rankingStatus[status])}
      </Badge>
    </div>
  );
}

/** Regime labels are a small closed enum with dictionary entries — translated. Session labels currently have none (see AGENTS/en.ts scope notes), so they render as-is, unchanged from prior behavior. */
export function RegimeBreakdownTable({ rows }: { rows: MarketRegimePerformance[] }) {
  const t = useTranslations();
  return (
    <BreakdownTable
      titleKey="byRegime"
      rows={rows.map((r) => ({ label: t.regime[r.regime], metrics: r.metrics }))}
    />
  );
}

export function SessionBreakdownTable({ rows, showCaveat }: { rows: SessionPerformance[]; showCaveat: boolean }) {
  return (
    <BreakdownTable
      titleKey="bySession"
      rows={rows.map((r) => ({ label: r.session, metrics: r.metrics }))}
      showSessionCaveat={showCaveat}
    />
  );
}

interface BacktestLabAssumptionsProps {
  dataSourceLabel: string;
  dateRange: string | null;
  spread: string;
  slippage: string;
  commission: string;
  tpTarget: string;
  capital: string;
  riskPct: number;
  isReal: boolean;
}

export function BacktestLabAssumptions({
  dataSourceLabel,
  dateRange,
  spread,
  slippage,
  commission,
  tpTarget,
  capital,
  riskPct,
  isReal,
}: BacktestLabAssumptionsProps) {
  const t = useTranslations();
  const s = t.backtestLabPage;
  return (
    <section className="glass-panel mt-8 rounded-xl p-5 text-xs leading-5 text-text-muted">
      <p className="mb-2 text-[11px] uppercase tracking-wider text-text-secondary">{s.assumptionsTitle}</p>
      <p>
        {s.assumptions({ dataSourceLabel, dateRange, spread, slippage, commission, tpTarget, capital, riskPct })}{" "}
        {isReal ? s.historicalDisclaimer : s.demoDisclaimer}
      </p>
    </section>
  );
}

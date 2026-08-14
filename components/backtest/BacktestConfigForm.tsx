"use client";

import Form from "next/form";
import type { BacktestConfig, DataSourceKind, DateRange, TakeProfitTarget } from "@/types/backtest";
import type { Timeframe } from "@/types/trading";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface BacktestConfigFormProps {
  action: string;
  /** Just the id/name a client component can safely receive — StrategyModule itself carries a `run` function, which can't cross the server/client boundary. */
  strategies: { id: string; name: string }[];
  timeframeOptions: Timeframe[];
  selectedStrategyId: string;
  dataSource: DataSourceKind;
  config: BacktestConfig;
  dateRange: DateRange;
}

const fieldClass =
  "w-full rounded-lg border border-line bg-surface-1 px-3 py-2 text-sm text-text-primary transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const labelClass = "text-xs uppercase tracking-wider text-text-secondary";

const DATA_SOURCE_LABEL_CLASS =
  "cursor-pointer rounded-lg border border-line px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-text-secondary transition-all duration-200 hover:text-text-primary peer-checked/demo:border-gold/40 peer-checked/demo:bg-gold-soft peer-checked/demo:text-gold peer-checked/demo:shadow-[0_0_16px_-4px_var(--gold-glow)] peer-checked/real:border-gold/40 peer-checked/real:bg-gold-soft peer-checked/real:text-gold peer-checked/real:shadow-[0_0_16px_-4px_var(--gold-glow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function BacktestConfigForm({
  action,
  strategies,
  timeframeOptions,
  selectedStrategyId,
  dataSource,
  config,
  dateRange,
}: BacktestConfigFormProps) {
  const t = useTranslations();
  const s = t.backtestConfigForm;

  return (
    <Form action={action} className="glass-panel rounded-2xl p-5 sm:p-6">
      <p className="text-xs uppercase tracking-[0.18em] text-text-secondary">
        {s.kicker}
      </p>

      {/*
       * The two data-source radios and the date-range fields below all
       * share this one flex parent on purpose — the peer-checked CSS
       * that reveals the date fields only works between siblings of the
       * same parent (see components/chart/GoldChart.tsx for the same
       * pattern). Everything here still submits as a plain GET form,
       * no client JS involved.
       */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          type="radio"
          name="dataSource"
          value="DEMO"
          id="data-source-demo"
          defaultChecked={dataSource === "DEMO"}
          className="peer/demo sr-only"
        />
        <input
          type="radio"
          name="dataSource"
          value="REAL_HISTORICAL"
          id="data-source-real"
          defaultChecked={dataSource === "REAL_HISTORICAL"}
          className="peer/real sr-only"
        />
        <label htmlFor="data-source-demo" className={DATA_SOURCE_LABEL_CLASS}>
          {s.demoData}
        </label>
        <label htmlFor="data-source-real" className={DATA_SOURCE_LABEL_CLASS}>
          {s.realHistoricalData}
        </label>
        <span className="text-[11px] text-text-muted">{s.requiresKey}</span>

        <div className="mt-1 hidden w-full grid-cols-2 gap-4 peer-checked/real:grid sm:w-auto sm:flex-1">
          <label className="block">
            <span className={labelClass}>{s.startDate}</span>
            <input
              type="date"
              name="startDate"
              defaultValue={dateRange.startDate}
              className={`mt-1 ${fieldClass}`}
            />
          </label>
          <label className="block">
            <span className={labelClass}>{s.endDate}</span>
            <input
              type="date"
              name="endDate"
              defaultValue={dateRange.endDate}
              className={`mt-1 ${fieldClass}`}
            />
          </label>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className={labelClass}>{s.strategy}</span>
          <select name="strategy" defaultValue={selectedStrategyId} className={`mt-1 ${fieldClass}`}>
            {strategies.map((strategy) => (
              <option key={strategy.id} value={strategy.id}>
                {t.strategyNames[strategy.id as keyof typeof t.strategyNames] ?? strategy.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelClass}>{s.timeframe}</span>
          <select name="timeframe" defaultValue={config.timeframe} className={`mt-1 ${fieldClass}`}>
            {timeframeOptions.map((timeframe) => (
              <option key={timeframe} value={timeframe}>
                {timeframe}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelClass}>{s.takeProfitTarget}</span>
          <select
            name="tpTarget"
            defaultValue={config.takeProfitTarget}
            className={`mt-1 ${fieldClass}`}
          >
            {(["TP1", "TP2"] as TakeProfitTarget[]).map((target) => (
              <option key={target} value={target}>
                {target}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelClass}>{s.initialCapital}</span>
          <input
            type="number"
            name="capital"
            min={100}
            step={100}
            defaultValue={config.risk.initialCapital}
            className={`mt-1 ${fieldClass}`}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{s.riskPerTrade}</span>
          <input
            type="number"
            name="risk"
            min={0.1}
            max={10}
            step={0.1}
            defaultValue={config.risk.riskPerTradePct}
            className={`mt-1 ${fieldClass}`}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{s.spread}</span>
          <input
            type="number"
            name="spread"
            min={0}
            step={0.01}
            defaultValue={config.costs.spread}
            className={`mt-1 ${fieldClass}`}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{s.slippage}</span>
          <input
            type="number"
            name="slippage"
            min={0}
            step={0.01}
            defaultValue={config.costs.slippage}
            className={`mt-1 ${fieldClass}`}
          />
        </label>

        <label className="block">
          <span className={labelClass}>{s.commission}</span>
          <input
            type="number"
            name="commission"
            min={0}
            step={0.1}
            defaultValue={config.costs.commissionPerTrade}
            className={`mt-1 ${fieldClass}`}
          />
        </label>
      </div>

      <button
        type="submit"
        className="mt-5 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-surface-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-strong hover:shadow-[0_8px_24px_-8px_var(--gold-glow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        {s.runBacktest}
      </button>

      <p className="mt-3 text-[11px] text-text-muted">{s.footnote}</p>
    </Form>
  );
}

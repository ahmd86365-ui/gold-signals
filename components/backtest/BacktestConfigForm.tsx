import Form from "next/form";
import type { BacktestConfig, DataSourceKind, DateRange, TakeProfitTarget } from "@/types/backtest";
import type { StrategyModule } from "@/lib/strategies/types";
import type { Timeframe } from "@/types/trading";

interface BacktestConfigFormProps {
  action: string;
  strategies: StrategyModule[];
  timeframeOptions: Timeframe[];
  selectedStrategyId: string;
  dataSource: DataSourceKind;
  config: BacktestConfig;
  dateRange: DateRange;
}

const fieldClass =
  "w-full rounded-lg border border-line bg-surface-1 px-3 py-2 text-sm text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const labelClass = "text-xs uppercase tracking-wider text-text-secondary";

const DATA_SOURCE_LABEL_CLASS =
  "cursor-pointer rounded-lg border border-line px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-text-secondary transition hover:text-text-primary peer-checked/demo:border-gold/40 peer-checked/demo:bg-gold-soft peer-checked/demo:text-gold peer-checked/real:border-gold/40 peer-checked/real:bg-gold-soft peer-checked/real:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function BacktestConfigForm({
  action,
  strategies,
  timeframeOptions,
  selectedStrategyId,
  dataSource,
  config,
  dateRange,
}: BacktestConfigFormProps) {
  return (
    <Form action={action} className="rounded-2xl border border-line bg-surface-1 p-5 sm:p-6">
      <p className="text-xs uppercase tracking-[0.18em] text-text-secondary">
        Backtest Configuration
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
          Demo Data
        </label>
        <label htmlFor="data-source-real" className={DATA_SOURCE_LABEL_CLASS}>
          Real Historical Data
        </label>
        <span className="text-[11px] text-text-muted">
          Real historical data requires TWELVE_DATA_API_KEY on the server.
        </span>

        <div className="mt-1 hidden w-full grid-cols-2 gap-4 peer-checked/real:grid sm:w-auto sm:flex-1">
          <label className="block">
            <span className={labelClass}>Start Date</span>
            <input
              type="date"
              name="startDate"
              defaultValue={dateRange.startDate}
              className={`mt-1 ${fieldClass}`}
            />
          </label>
          <label className="block">
            <span className={labelClass}>End Date</span>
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
          <span className={labelClass}>Strategy</span>
          <select name="strategy" defaultValue={selectedStrategyId} className={`mt-1 ${fieldClass}`}>
            {strategies.map((strategy) => (
              <option key={strategy.id} value={strategy.id}>
                {strategy.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelClass}>Timeframe</span>
          <select name="timeframe" defaultValue={config.timeframe} className={`mt-1 ${fieldClass}`}>
            {timeframeOptions.map((timeframe) => (
              <option key={timeframe} value={timeframe}>
                {timeframe}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={labelClass}>Take-Profit Target</span>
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
          <span className={labelClass}>Initial Capital ($)</span>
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
          <span className={labelClass}>Risk Per Trade (%)</span>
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
          <span className={labelClass}>Spread ($/oz)</span>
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
          <span className={labelClass}>Slippage ($/oz)</span>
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
          <span className={labelClass}>Commission ($/trade)</span>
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
        className="mt-5 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-surface-0 transition hover:bg-gold-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        Run Backtest
      </button>

      <p className="mt-3 text-[11px] text-text-muted">
        Demo Data supports 1H / 4H / 1D only (other selections fall back to
        1H). Costs default to zero and are never hidden — configure spread,
        slippage and commission above to model realistic assumptions.
      </p>
    </Form>
  );
}

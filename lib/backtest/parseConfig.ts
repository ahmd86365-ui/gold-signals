import type { BacktestConfig, DataSourceKind, DateRange, TakeProfitTarget } from "@/types/backtest";
import { DEFAULT_BACKTEST_CONFIG } from "../../types/backtest.ts";
import type { Timeframe } from "@/types/trading";

export type BacktestSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseNumber(value: string | undefined, fallback: number, min: number): number {
  const parsed = value !== undefined ? Number(value) : NaN;
  return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
}

/** Timeframes the demo provider actually has candles for — see lib/backtest/dataProvider.ts. */
export const DEMO_TIMEFRAMES: Timeframe[] = ["1H", "4H", "1D"];

/** Every timeframe Twelve Data supports — see lib/backtest/providers/twelveData/timeframeMap.ts. */
export const REAL_HISTORICAL_TIMEFRAMES: Timeframe[] = [
  "1M",
  "5M",
  "15M",
  "30M",
  "1H",
  "4H",
  "1D",
];

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseDataSource(searchParams: BacktestSearchParams): DataSourceKind {
  return firstValue(searchParams.dataSource) === "REAL_HISTORICAL" ? "REAL_HISTORICAL" : "DEMO";
}

/** Defaults to the trailing 90 days ending yesterday (UTC) when missing or invalid. */
export function parseDateRange(searchParams: BacktestSearchParams): DateRange {
  const startParam = firstValue(searchParams.startDate);
  const endParam = firstValue(searchParams.endDate);

  const validStart = startParam && ISO_DATE_PATTERN.test(startParam) ? startParam : undefined;
  const validEnd = endParam && ISO_DATE_PATTERN.test(endParam) ? endParam : undefined;

  if (validStart && validEnd && validStart < validEnd) {
    return { startDate: validStart, endDate: validEnd };
  }

  const today = new Date();
  const yesterday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 1));
  const ninetyDaysBefore = new Date(yesterday.getTime() - 90 * 24 * 60 * 60 * 1000);

  return {
    startDate: ninetyDaysBefore.toISOString().slice(0, 10),
    endDate: yesterday.toISOString().slice(0, 10),
  };
}

/** Builds a BacktestConfig from GET-form/URL search params, falling back to documented defaults for anything missing or invalid. */
export function parseBacktestConfig(
  searchParams: BacktestSearchParams,
  dataSource: DataSourceKind = "DEMO"
): BacktestConfig {
  const validTimeframes = dataSource === "REAL_HISTORICAL" ? REAL_HISTORICAL_TIMEFRAMES : DEMO_TIMEFRAMES;
  const timeframeParam = firstValue(searchParams.timeframe);
  const timeframe = (validTimeframes as string[]).includes(timeframeParam ?? "")
    ? (timeframeParam as Timeframe)
    : DEFAULT_BACKTEST_CONFIG.timeframe;

  const tpTargetParam = firstValue(searchParams.tpTarget);
  const takeProfitTarget: TakeProfitTarget = tpTargetParam === "TP2" ? "TP2" : "TP1";

  return {
    timeframe,
    takeProfitTarget,
    warmupCandles: DEFAULT_BACKTEST_CONFIG.warmupCandles,
    risk: {
      initialCapital: parseNumber(
        firstValue(searchParams.capital),
        DEFAULT_BACKTEST_CONFIG.risk.initialCapital,
        100
      ),
      riskPerTradePct: parseNumber(
        firstValue(searchParams.risk),
        DEFAULT_BACKTEST_CONFIG.risk.riskPerTradePct,
        0.1
      ),
    },
    costs: {
      spread: parseNumber(firstValue(searchParams.spread), DEFAULT_BACKTEST_CONFIG.costs.spread, 0),
      slippage: parseNumber(
        firstValue(searchParams.slippage),
        DEFAULT_BACKTEST_CONFIG.costs.slippage,
        0
      ),
      commissionPerTrade: parseNumber(
        firstValue(searchParams.commission),
        DEFAULT_BACKTEST_CONFIG.costs.commissionPerTrade,
        0
      ),
    },
  };
}

export function parseStrategyId(
  searchParams: BacktestSearchParams,
  validIds: string[],
  fallback: string
): string {
  const value = firstValue(searchParams.strategy);
  return value && validIds.includes(value) ? value : fallback;
}

export function parseSortKey<T extends string>(
  searchParams: BacktestSearchParams,
  validKeys: T[],
  fallback: T
): T {
  const value = firstValue(searchParams.sort);
  return (validKeys as string[]).includes(value ?? "") ? (value as T) : fallback;
}

import type { Candle, Timeframe } from "@/types/trading";
import type { DataQualityReport, DataQualityStatus } from "@/types/backtest";
import { TIMEFRAME_MS } from "../timeframe.ts";

export interface ValidationResult {
  validCandles: Candle[];
  quality: DataQualityReport;
}

function isValidCandle(candle: Candle): boolean {
  if (!Number.isFinite(candle.timestamp)) return false;
  if (!(candle.open > 0) || !(candle.high > 0) || !(candle.low > 0) || !(candle.close > 0)) {
    return false;
  }
  if (candle.high < Math.max(candle.open, candle.close)) return false;
  if (candle.low > Math.min(candle.open, candle.close)) return false;
  return true;
}

function computeStatus(candleCount: number, issues: number): DataQualityStatus {
  if (candleCount === 0) return "NO_DATA";
  const issueRatio = issues / candleCount;
  if (issueRatio === 0) return "GOOD";
  if (issueRatio <= 0.05) return "FAIR";
  return "POOR";
}

/**
 * Validates and cleans a raw candle series before it ever reaches the
 * backtesting engine. Never invents missing candles or repairs invalid
 * ones — invalid candles are dropped and counted, duplicates are dropped
 * (first occurrence kept) and counted, and gaps relative to the
 * timeframe's expected interval are counted, not filled.
 *
 * Used for both demo and real data so every StrategyBacktestResult
 * carries the same kind of reproducibility report regardless of source.
 */
export function validateAndCleanCandles(
  rawCandles: Candle[],
  symbol: string,
  timeframe: Timeframe
): ValidationResult {
  if (rawCandles.length === 0) {
    return {
      validCandles: [],
      quality: {
        symbol,
        timeframe,
        candleCount: 0,
        coverageStart: null,
        coverageEnd: null,
        missingIntervals: 0,
        duplicateCount: 0,
        invalidCount: 0,
        status: "NO_DATA",
      },
    };
  }

  const validated = rawCandles.filter(isValidCandle);
  const invalidCount = rawCandles.length - validated.length;

  const seenTimestamps = new Set<number>();
  const deduped: Candle[] = [];
  let duplicateCount = 0;
  for (const candle of validated) {
    if (seenTimestamps.has(candle.timestamp)) {
      duplicateCount += 1;
      continue;
    }
    seenTimestamps.add(candle.timestamp);
    deduped.push(candle);
  }

  const sorted = [...deduped].sort((a, b) => a.timestamp - b.timestamp);

  const expectedIntervalMs = TIMEFRAME_MS[timeframe];
  let missingIntervals = 0;
  for (let i = 1; i < sorted.length; i++) {
    const gap = sorted[i].timestamp - sorted[i - 1].timestamp;
    if (gap > expectedIntervalMs) {
      missingIntervals += Math.round(gap / expectedIntervalMs) - 1;
    }
  }

  const candleCount = sorted.length;
  const issues = invalidCount + duplicateCount + missingIntervals;

  return {
    validCandles: sorted,
    quality: {
      symbol,
      timeframe,
      candleCount,
      coverageStart: candleCount > 0 ? sorted[0].timestamp : null,
      coverageEnd: candleCount > 0 ? sorted[candleCount - 1].timestamp : null,
      missingIntervals,
      duplicateCount,
      invalidCount,
      status: computeStatus(candleCount, issues),
    },
  };
}

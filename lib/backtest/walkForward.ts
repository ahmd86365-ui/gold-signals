import type { WalkForwardConfig, WalkForwardWindow } from "@/types/backtest";

/**
 * Walk-forward SCAFFOLDING only.
 *
 * This plans a deterministic sequence of rolling train/test windows over
 * a candle series — pure arithmetic, no strategy execution. It
 * deliberately does NOT run a backtest per window or search for
 * per-window parameters: automatically re-optimizing parameters to fit
 * each window is exactly the kind of overfitting this engine avoids (see
 * lib/strategies — parameters stay explicit and developer-set). A future
 * phase can feed these windows into runBacktestSimulation per-window
 * once there's an actual need for it; the boundary is kept clean here so
 * that addition doesn't require reshaping this module.
 */
export function planWalkForwardWindows(
  candleCount: number,
  config: WalkForwardConfig
): WalkForwardWindow[] {
  const { windowSizeCandles, stepSizeCandles } = config;
  if (windowSizeCandles <= 0 || stepSizeCandles <= 0) return [];

  const trainSize = Math.floor(windowSizeCandles * 0.7);
  const testSize = windowSizeCandles - trainSize;
  const windows: WalkForwardWindow[] = [];

  for (
    let trainStart = 0;
    trainStart + trainSize + testSize <= candleCount;
    trainStart += stepSizeCandles
  ) {
    const trainEnd = trainStart + trainSize;
    const testStart = trainEnd;
    const testEnd = testStart + testSize;
    windows.push({ trainStart, trainEnd, testStart, testEnd });
  }

  return windows;
}

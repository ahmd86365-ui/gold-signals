import type { Candle, Timeframe } from "@/types/trading";
import { calculateADX, calculateATR, calculateEMA, calculateMACD, calculateRSI, lastValue } from "../indicators.ts";
import type { IndicatorResult, IndicatorState } from "./types.ts";

const RSI_OVERBOUGHT = 70;
const RSI_OVERSOLD = 30;
const ADX_TRENDING_THRESHOLD = 20;

/**
 * Structured, explainable indicator readings for a single timeframe's
 * candles — every value is computed from lib/indicators.ts, never
 * invented. Used both for the "why this signal" UI and as an input to
 * strategyEvaluation.ts's scoring.
 */
export function buildIndicatorSnapshot(candles: Candle[], timeframe: Timeframe): IndicatorResult[] {
  const closes = candles.map((candle) => candle.close);
  const results: IndicatorResult[] = [];

  const ema20 = lastValue(calculateEMA(closes, 20));
  const ema50 = lastValue(calculateEMA(closes, 50));
  const ema200 = lastValue(calculateEMA(closes, 200));
  if (ema20 !== null && ema50 !== null && ema200 !== null) {
    const state: IndicatorState =
      ema20 > ema50 && ema50 > ema200 ? "BULLISH" : ema20 < ema50 && ema50 < ema200 ? "BEARISH" : "NEUTRAL";
    results.push({
      id: "EMA_STRUCTURE",
      label: "EMA 20/50/200",
      value: ema20,
      state,
      timeframe,
      reason:
        state === "BULLISH"
          ? "EMA20 above EMA50 above EMA200 — bullish structure."
          : state === "BEARISH"
            ? "EMA20 below EMA50 below EMA200 — bearish structure."
            : "EMA20/EMA50/EMA200 are not fully aligned.",
    });
  } else {
    results.push({
      id: "EMA_STRUCTURE",
      label: "EMA 20/50/200",
      value: null,
      state: "NEUTRAL",
      timeframe,
      reason: "Insufficient candles to compute EMA200.",
    });
  }

  const rsi = lastValue(calculateRSI(closes, 14));
  if (rsi !== null) {
    let state: IndicatorState;
    let reason: string;
    if (rsi >= RSI_OVERBOUGHT) {
      state = "BEARISH";
      reason = `RSI14 is ${rsi.toFixed(1)}, in overbought territory.`;
    } else if (rsi <= RSI_OVERSOLD) {
      state = "BULLISH";
      reason = `RSI14 is ${rsi.toFixed(1)}, in oversold territory.`;
    } else if (rsi > 50) {
      state = "BULLISH";
      reason = `RSI14 is ${rsi.toFixed(1)}, above 50 without an overbought condition.`;
    } else if (rsi < 50) {
      state = "BEARISH";
      reason = `RSI14 is ${rsi.toFixed(1)}, below 50 without an oversold condition.`;
    } else {
      state = "NEUTRAL";
      reason = "RSI14 is exactly 50.";
    }
    results.push({ id: "RSI14", label: "RSI (14)", value: rsi, state, timeframe, reason });
  } else {
    results.push({
      id: "RSI14",
      label: "RSI (14)",
      value: null,
      state: "NEUTRAL",
      timeframe,
      reason: "Insufficient candles to compute RSI14.",
    });
  }

  const macd = calculateMACD(closes);
  const macdValue = lastValue(macd.macd);
  const signalValue = lastValue(macd.signal);
  const histogramValue = lastValue(macd.histogram);
  if (macdValue !== null && signalValue !== null && histogramValue !== null) {
    const state: IndicatorState =
      macdValue > signalValue && histogramValue > 0
        ? "BULLISH"
        : macdValue < signalValue && histogramValue < 0
          ? "BEARISH"
          : "NEUTRAL";
    results.push({
      id: "MACD",
      label: "MACD (12,26,9)",
      value: histogramValue,
      state,
      timeframe,
      reason:
        state === "BULLISH"
          ? "MACD above signal line with a positive histogram."
          : state === "BEARISH"
            ? "MACD below signal line with a negative histogram."
            : "MACD and signal line are not clearly aligned.",
    });
  } else {
    results.push({
      id: "MACD",
      label: "MACD (12,26,9)",
      value: null,
      state: "NEUTRAL",
      timeframe,
      reason: "Insufficient candles to compute MACD.",
    });
  }

  const atr = lastValue(calculateATR(candles, 14));
  if (atr !== null) {
    const price = candles[candles.length - 1]?.close ?? 0;
    const atrPct = price > 0 ? (atr / price) * 100 : null;
    results.push({
      id: "ATR14",
      label: "ATR (14)",
      value: atr,
      state: "NEUTRAL",
      timeframe,
      reason:
        atrPct !== null
          ? `ATR14 is ${atr.toFixed(2)} (${atrPct.toFixed(2)}% of price) — used for stop-loss distance, not direction.`
          : `ATR14 is ${atr.toFixed(2)} — used for stop-loss distance, not direction.`,
    });
  } else {
    results.push({
      id: "ATR14",
      label: "ATR (14)",
      value: null,
      state: "NEUTRAL",
      timeframe,
      reason: "Insufficient candles to compute ATR14.",
    });
  }

  const adxSeries = calculateADX(candles, 14);
  const adxValue = lastValue(adxSeries.adx);
  const plusDIValue = lastValue(adxSeries.plusDI);
  const minusDIValue = lastValue(adxSeries.minusDI);
  if (adxValue !== null && plusDIValue !== null && minusDIValue !== null) {
    const trending = adxValue >= ADX_TRENDING_THRESHOLD;
    const state: IndicatorState = !trending
      ? "NEUTRAL"
      : plusDIValue > minusDIValue
        ? "BULLISH"
        : plusDIValue < minusDIValue
          ? "BEARISH"
          : "NEUTRAL";
    results.push({
      id: "ADX14",
      label: "ADX (14)",
      value: adxValue,
      state,
      timeframe,
      reason: !trending
        ? `ADX14 is ${adxValue.toFixed(1)}, below ${ADX_TRENDING_THRESHOLD} — insufficient trend strength to lean on direction.`
        : `ADX14 is ${adxValue.toFixed(1)} with +DI ${plusDIValue > minusDIValue ? "above" : "below"} -DI — trend strength supports the ${state.toLowerCase()} side.`,
    });
  } else {
    results.push({
      id: "ADX14",
      label: "ADX (14)",
      value: null,
      state: "NEUTRAL",
      timeframe,
      reason: "Insufficient candles to compute ADX14.",
    });
  }

  return results;
}

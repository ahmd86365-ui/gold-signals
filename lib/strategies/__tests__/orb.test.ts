import { test } from "node:test";
import assert from "node:assert/strict";
import { runOrb, orb15Strategy, orb30Strategy } from "../orb.ts";
import { buildCandlesFromSpecs, buildTrendCandles } from "./fixtures.ts";

const FIFTEEN_MIN_MS = 15 * 60 * 1000;
// A fixed UTC-midnight anchor so every "session" in these fixtures falls on one deterministic calendar day.
const DAY_START = Date.UTC(2026, 0, 5, 0, 0, 0);

test("orb: confirmed bullish breakout above the opening range", () => {
  const candles = buildCandlesFromSpecs(
    [
      // Opening range candle (15m ORB on 15M candles -> 1 candle range).
      { open: 2000, high: 2005, low: 1998, close: 2002 },
      // Inside the range, no breakout yet.
      { open: 2002, high: 2004, low: 2000, close: 2003 },
      // Confirmed breakout: closes clearly above the buffered opening high (~2006).
      { open: 2004, high: 2018, low: 2003, close: 2015 },
    ],
    DAY_START,
    FIFTEEN_MIN_MS
  );

  const result = runOrb(candles, "15M", 15);

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BULLISH");
  assert.ok(result.score > 0);
  assert.ok(result.reasons.some((r) => /opening range high/i.test(r)));
  assert.ok(result.conditions.find((c) => c.label === "Breakout above opening range high")?.met);
});

test("orb: confirmed bearish breakdown below the opening range", () => {
  const candles = buildCandlesFromSpecs(
    [
      { open: 2000, high: 2005, low: 1998, close: 2002 },
      { open: 2002, high: 2003, low: 1999, close: 2000 },
      // Confirmed breakdown: closes clearly below the buffered opening low (~1997).
      { open: 1999, high: 2000, low: 1982, close: 1985 },
    ],
    DAY_START,
    FIFTEEN_MIN_MS
  );

  const result = runOrb(candles, "15M", 15);

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BEARISH");
  assert.ok(result.score > 0);
  assert.ok(result.reasons.some((r) => /opening range low/i.test(r)));
  assert.ok(result.conditions.find((c) => c.label === "Breakdown below opening range low")?.met);
});

test("orb: no breakout (price stays inside the opening range) is NEUTRAL, not fabricated", () => {
  const candles = buildCandlesFromSpecs(
    [
      { open: 2000, high: 2005, low: 1998, close: 2002 },
      { open: 2002, high: 2004, low: 2000, close: 2001 },
      // Stays comfortably inside the buffered range (1997 - 2006).
      { open: 2001, high: 2004, low: 1999, close: 2001 },
    ],
    DAY_START,
    FIFTEEN_MIN_MS
  );

  const result = runOrb(candles, "15M", 15);

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("orb: opening range still forming (not enough candles yet this session) is NEUTRAL, not an error", () => {
  // 30m ORB on 15M candles needs 2 opening-range candles; only 1 exists so far today.
  const candles = buildCandlesFromSpecs(
    [{ open: 2000, high: 2005, low: 1998, close: 2002 }],
    DAY_START,
    FIFTEEN_MIN_MS
  );

  const result = runOrb(candles, "15M", 30);

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "NEUTRAL");
  assert.match(result.reasons[0], /still forming/i);
});

test("orb: no candles yet after the opening range is NEUTRAL, not an error", () => {
  const candles = buildCandlesFromSpecs(
    [{ open: 2000, high: 2005, low: 1998, close: 2002 }],
    DAY_START,
    FIFTEEN_MIN_MS
  );

  const result = runOrb(candles, "15M", 15);

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "NEUTRAL");
  assert.match(result.reasons[0], /no candles yet after it/i);
});

test("orb: insufficient data — empty candle series never fabricates a signal", () => {
  const result = runOrb([], "15M", 15);

  assert.equal(result.status, "INSUFFICIENT_DATA");
  assert.equal(result.direction, "NEUTRAL");
  assert.equal(result.score, 0);
});

test("orb: insufficient data — candle resolution coarser than the requested duration never fabricates a signal", () => {
  const hourlyCandles = buildTrendCandles({ count: 30, startPrice: 2000, driftPerCandle: 1 });

  const result15 = runOrb(hourlyCandles, "1H", 15);
  assert.equal(result15.status, "INSUFFICIENT_DATA");
  assert.equal(result15.direction, "NEUTRAL");
  assert.match(result15.reasons[0], /resolution/i);

  const result30 = runOrb(hourlyCandles, "1H", 30);
  assert.equal(result30.status, "INSUFFICIENT_DATA");
  assert.equal(result30.direction, "NEUTRAL");
});

test("orb: 30-minute duration requires two 15-minute candles for its opening range", () => {
  const candles = buildCandlesFromSpecs(
    [
      { open: 2000, high: 2005, low: 1999, close: 2001 },
      { open: 2001, high: 2004, low: 1998, close: 2002 },
      // Breakout above the combined 2-candle opening range high (2005), buffered.
      { open: 2003, high: 2018, low: 2002, close: 2015 },
    ],
    DAY_START,
    FIFTEEN_MIN_MS
  );

  const result = runOrb(candles, "15M", 30);

  assert.equal(result.status, "OK");
  assert.equal(result.direction, "BULLISH");
});

test("orb15Strategy and orb30Strategy are wired StrategyModules with distinct ids", () => {
  assert.equal(orb15Strategy.id, "orb-15m");
  assert.equal(orb30Strategy.id, "orb-30m");
  assert.equal(orb15Strategy.status, "ACTIVE");
  assert.equal(orb30Strategy.status, "ACTIVE");
  assert.ok(orb15Strategy.run);
  assert.ok(orb30Strategy.run);

  const candles = buildCandlesFromSpecs(
    [{ open: 2000, high: 2005, low: 1998, close: 2002 }],
    DAY_START,
    FIFTEEN_MIN_MS
  );
  assert.equal(orb15Strategy.run!(candles, "15M").id, "orb-15m");
  assert.equal(orb30Strategy.run!(candles, "15M").id, "orb-30m");
});

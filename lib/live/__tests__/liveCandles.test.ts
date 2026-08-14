import { test } from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { getLiveXAUUSDCandles } from "../liveCandles.ts";

/** Only this module's own cache file is removed — see liveQuote.test.ts for why. */
const CACHE_FILE = path.join(
  os.tmpdir(),
  "gold-signals-provider-cache",
  "twelvedata_live_candles_XAU_USD_1H.json"
);

async function resetCache(): Promise<void> {
  await fs.rm(CACHE_FILE, { force: true });
}

async function withMockedFetch<T>(
  impl: (input: string | URL | Request, init?: RequestInit) => Promise<Response>,
  run: () => Promise<T>
): Promise<T> {
  const original = globalThis.fetch;
  globalThis.fetch = impl as typeof fetch;
  try {
    return await run();
  } finally {
    globalThis.fetch = original;
  }
}

async function withApiKey(key: string, run: () => Promise<void>): Promise<void> {
  const original = process.env.TWELVE_DATA_API_KEY;
  process.env.TWELVE_DATA_API_KEY = key;
  try {
    await run();
  } finally {
    if (original === undefined) delete process.env.TWELVE_DATA_API_KEY;
    else process.env.TWELVE_DATA_API_KEY = original;
  }
}

function rawCandle(overrides: Record<string, unknown> = {}) {
  return {
    datetime: "2024-01-01 00:00:00",
    open: "2000",
    high: "2005",
    low: "1995",
    close: "2002",
    ...overrides,
  };
}

test("getLiveXAUUSDCandles: missing API key returns MISSING_API_KEY error, no candles and no fetch attempted", async () => {
  await resetCache();
  let called = false;
  await withApiKey("", async () => {
    await withMockedFetch(
      async () => {
        called = true;
        throw new Error("should not be called");
      },
      async () => {
        const result = await getLiveXAUUSDCandles();
        assert.equal(result.candles.length, 0);
        assert.equal(result.error?.kind, "MISSING_API_KEY");
      }
    );
  });
  assert.equal(called, false);
});

test("getLiveXAUUSDCandles: valid OHLC series normalizes and validates cleanly", async () => {
  await resetCache();
  const values = Array.from({ length: 5 }, (_, i) => rawCandle({ datetime: `2024-01-01 0${i}:00:00` }));
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => new Response(JSON.stringify({ status: "ok", values }), { status: 200 }),
      async () => {
        const result = await getLiveXAUUSDCandles();
        assert.equal(result.error, null);
        assert.equal(result.candles.length, 5);
        assert.equal(result.quality.status, "GOOD");
        assert.equal(result.quality.invalidCount, 0);
      }
    );
  });
});

test("getLiveXAUUSDCandles: malformed candles (invalid OHLC ordering) are dropped and counted, never fabricated", async () => {
  await resetCache();
  const values = [
    rawCandle({ datetime: "2024-01-01 00:00:00" }),
    // high below both open and close -> fails OHLC ordering, must be rejected
    rawCandle({ datetime: "2024-01-01 01:00:00", open: "2000", close: "2002", high: "1990", low: "1995" }),
  ];
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => new Response(JSON.stringify({ status: "ok", values }), { status: 200 }),
      async () => {
        const result = await getLiveXAUUSDCandles();
        assert.equal(result.error, null);
        assert.equal(result.candles.length, 1);
        assert.equal(result.quality.invalidCount, 1);
      }
    );
  });
});

test("getLiveXAUUSDCandles: an all-invalid response surfaces NO_DATA, never fabricated candles", async () => {
  await resetCache();
  const values = [rawCandle({ open: "0", high: "0", low: "0", close: "0" })];
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => new Response(JSON.stringify({ status: "ok", values }), { status: 200 }),
      async () => {
        const result = await getLiveXAUUSDCandles();
        assert.equal(result.candles.length, 0);
        assert.equal(result.error?.kind, "NO_DATA");
      }
    );
  });
});

test("getLiveXAUUSDCandles: rate-limited provider response surfaces RATE_LIMITED", async () => {
  await resetCache();
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => new Response("", { status: 429 }),
      async () => {
        const result = await getLiveXAUUSDCandles();
        assert.equal(result.candles.length, 0);
        assert.equal(result.error?.kind, "RATE_LIMITED");
      }
    );
  });
});

test("getLiveXAUUSDCandles: malformed response shape surfaces INVALID_RESPONSE", async () => {
  await resetCache();
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => new Response(JSON.stringify({ unexpected: true }), { status: 200 }),
      async () => {
        const result = await getLiveXAUUSDCandles();
        assert.equal(result.candles.length, 0);
        assert.equal(result.error?.kind, "INVALID_RESPONSE");
      }
    );
  });
});

test("getLiveXAUUSDCandles: network failure surfaces NETWORK_ERROR", async () => {
  await resetCache();
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => {
        throw new TypeError("fetch failed");
      },
      async () => {
        const result = await getLiveXAUUSDCandles();
        assert.equal(result.candles.length, 0);
        assert.equal(result.error?.kind, "NETWORK_ERROR");
      }
    );
  });
});

test("getLiveXAUUSDCandles: a successful response is cached, so a second call within the TTL does not re-fetch", async () => {
  await resetCache();
  let callCount = 0;
  const values = Array.from({ length: 5 }, (_, i) => rawCandle({ datetime: `2024-01-01 0${i}:00:00` }));
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => {
        callCount += 1;
        return new Response(JSON.stringify({ status: "ok", values }), { status: 200 });
      },
      async () => {
        await getLiveXAUUSDCandles();
        await getLiveXAUUSDCandles();
      }
    );
  });
  assert.equal(callCount, 1);
});

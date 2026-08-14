import { test } from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { getLiveQuote } from "../liveQuote.ts";

/**
 * getLiveQuote() is backed by the shared file cache (lib/backtest/cache.ts).
 * Only the exact cache file this module writes is removed — never the
 * whole cache directory — so these tests can't race with liveCandles.test.ts
 * writing/reading its own cache file in a concurrently-run test file.
 */
const CACHE_FILE = path.join(os.tmpdir(), "gold-signals-provider-cache", "twelvedata_live_quote_XAU_USD.json");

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

function rawQuote(overrides: Record<string, unknown> = {}) {
  return {
    symbol: "XAU/USD",
    close: "2050.10",
    open: "2040.00",
    high: "2055.00",
    low: "2038.00",
    previous_close: "2042.00",
    percent_change: "0.40",
    datetime: "2024-01-01 13:30:00",
    is_market_open: true,
    ...overrides,
  };
}

test("getLiveQuote: missing API key returns MISSING_API_KEY error, no quote and no fetch attempted", async () => {
  await resetCache();
  let called = false;
  await withApiKey("", async () => {
    await withMockedFetch(
      async () => {
        called = true;
        throw new Error("should not be called");
      },
      async () => {
        const result = await getLiveQuote();
        assert.equal(result.quote, null);
        assert.equal(result.error?.kind, "MISSING_API_KEY");
      }
    );
  });
  assert.equal(called, false);
});

test("getLiveQuote: valid provider response normalizes into a real LiveQuote, no error", async () => {
  await resetCache();
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => new Response(JSON.stringify(rawQuote()), { status: 200 }),
      async () => {
        const result = await getLiveQuote();
        assert.equal(result.error, null);
        assert.ok(result.quote);
        assert.equal(result.quote?.symbol, "XAUUSD");
        assert.equal(result.quote?.price, 2050.1);
        assert.equal(result.quote?.isMarketOpen, true);
        assert.ok(Number.isFinite(result.quote?.timestamp));
      }
    );
  });
});

test("getLiveQuote: rate-limited provider response surfaces RATE_LIMITED, never a fabricated quote", async () => {
  await resetCache();
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => new Response("", { status: 429 }),
      async () => {
        const result = await getLiveQuote();
        assert.equal(result.quote, null);
        assert.equal(result.error?.kind, "RATE_LIMITED");
      }
    );
  });
});

test("getLiveQuote: unauthorized API key surfaces MISSING_API_KEY from the provider itself", async () => {
  await resetCache();
  await withApiKey("bad-key", async () => {
    await withMockedFetch(
      async () => new Response("", { status: 401 }),
      async () => {
        const result = await getLiveQuote();
        assert.equal(result.quote, null);
        assert.equal(result.error?.kind, "MISSING_API_KEY");
      }
    );
  });
});

test("getLiveQuote: malformed response shape surfaces INVALID_RESPONSE, never a fabricated quote", async () => {
  await resetCache();
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => new Response(JSON.stringify({ unexpected: true }), { status: 200 }),
      async () => {
        const result = await getLiveQuote();
        assert.equal(result.quote, null);
        assert.equal(result.error?.kind, "INVALID_RESPONSE");
      }
    );
  });
});

test("getLiveQuote: network failure surfaces NETWORK_ERROR, never a fabricated quote", async () => {
  await resetCache();
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => {
        throw new TypeError("fetch failed");
      },
      async () => {
        const result = await getLiveQuote();
        assert.equal(result.quote, null);
        assert.equal(result.error?.kind, "NETWORK_ERROR");
      }
    );
  });
});

test("getLiveQuote: a successful response is cached, so a second call within the TTL does not re-fetch", async () => {
  await resetCache();
  let callCount = 0;
  await withApiKey("test-key", async () => {
    await withMockedFetch(
      async () => {
        callCount += 1;
        return new Response(JSON.stringify(rawQuote()), { status: 200 });
      },
      async () => {
        await getLiveQuote();
        await getLiveQuote();
      }
    );
  });
  assert.equal(callCount, 1);
});

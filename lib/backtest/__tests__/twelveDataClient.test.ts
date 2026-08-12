import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchTwelveDataTimeSeries, fetchTwelveDataQuote } from "../providers/twelveData/client.ts";
import { ProviderRequestError } from "../providers/twelveData/errors.ts";

const baseParams = { interval: "1h", startDate: "2024-01-01", endDate: "2024-01-02" };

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

test("fetchTwelveDataTimeSeries: missing API key rejects without calling fetch", async () => {
  let called = false;
  await withMockedFetch(
    async () => {
      called = true;
      throw new Error("should not be called");
    },
    async () => {
      await assert.rejects(
        () => fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "" }),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "MISSING_API_KEY"
      );
    }
  );
  assert.equal(called, false);
});

test("fetchTwelveDataTimeSeries: HTTP 429 maps to RATE_LIMITED", async () => {
  await withMockedFetch(
    async () => new Response("", { status: 429 }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "key" }),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "RATE_LIMITED"
      );
    }
  );
});

test("fetchTwelveDataTimeSeries: HTTP 401 maps to MISSING_API_KEY", async () => {
  await withMockedFetch(
    async () => new Response("", { status: 401 }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "bad-key" }),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "MISSING_API_KEY"
      );
    }
  );
});

test("fetchTwelveDataTimeSeries: other non-OK HTTP statuses map to NETWORK_ERROR", async () => {
  await withMockedFetch(
    async () => new Response("", { status: 500 }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "key" }),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "NETWORK_ERROR"
      );
    }
  );
});

test("fetchTwelveDataTimeSeries: non-JSON body maps to INVALID_RESPONSE", async () => {
  await withMockedFetch(
    async () => new Response("<html>not json</html>", { status: 200 }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "key" }),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "INVALID_RESPONSE"
      );
    }
  );
});

test("fetchTwelveDataTimeSeries: Twelve Data's own error envelope (code 429) maps to RATE_LIMITED", async () => {
  await withMockedFetch(
    async () =>
      new Response(JSON.stringify({ status: "error", code: 429, message: "You have run out of API credits" }), {
        status: 200,
      }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "key" }),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "RATE_LIMITED"
      );
    }
  );
});

test("fetchTwelveDataTimeSeries: unexpected response shape maps to INVALID_RESPONSE", async () => {
  await withMockedFetch(
    async () => new Response(JSON.stringify({ unexpected: true }), { status: 200 }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "key" }),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "INVALID_RESPONSE"
      );
    }
  );
});

test("fetchTwelveDataTimeSeries: network failure maps to NETWORK_ERROR", async () => {
  await withMockedFetch(
    async () => {
      throw new TypeError("fetch failed");
    },
    async () => {
      await assert.rejects(
        () => fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "key" }),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "NETWORK_ERROR"
      );
    }
  );
});

test("fetchTwelveDataTimeSeries: successful response returns the raw values array", async () => {
  const values = [
    { datetime: "2024-01-01 00:00:00", open: "2000", high: "2005", low: "1995", close: "2002" },
  ];
  await withMockedFetch(
    async () => new Response(JSON.stringify({ status: "ok", values }), { status: 200 }),
    async () => {
      const result = await fetchTwelveDataTimeSeries({ ...baseParams, apiKey: "key" });
      assert.deepEqual(result, values);
    }
  );
});

test("fetchTwelveDataTimeSeries: omitting startDate/endDate omits them from the request (live/most-recent mode)", async () => {
  let requestedUrl: string | undefined;
  await withMockedFetch(
    async (input) => {
      requestedUrl = input.toString();
      return new Response(JSON.stringify({ status: "ok", values: [] }), { status: 200 });
    },
    async () => {
      await fetchTwelveDataTimeSeries({ interval: "1h", outputSize: 300, apiKey: "key" });
    }
  );
  assert.ok(requestedUrl);
  const url = new URL(requestedUrl!);
  assert.equal(url.searchParams.has("start_date"), false);
  assert.equal(url.searchParams.has("end_date"), false);
  assert.equal(url.searchParams.get("outputsize"), "300");
});

test("fetchTwelveDataQuote: missing API key rejects without calling fetch", async () => {
  let called = false;
  await withMockedFetch(
    async () => {
      called = true;
      throw new Error("should not be called");
    },
    async () => {
      await assert.rejects(
        () => fetchTwelveDataQuote(""),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "MISSING_API_KEY"
      );
    }
  );
  assert.equal(called, false);
});

test("fetchTwelveDataQuote: HTTP 429 maps to RATE_LIMITED", async () => {
  await withMockedFetch(
    async () => new Response("", { status: 429 }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataQuote("key"),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "RATE_LIMITED"
      );
    }
  );
});

test("fetchTwelveDataQuote: HTTP 401 maps to MISSING_API_KEY", async () => {
  await withMockedFetch(
    async () => new Response("", { status: 401 }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataQuote("bad-key"),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "MISSING_API_KEY"
      );
    }
  );
});

test("fetchTwelveDataQuote: network failure maps to NETWORK_ERROR", async () => {
  await withMockedFetch(
    async () => {
      throw new TypeError("fetch failed");
    },
    async () => {
      await assert.rejects(
        () => fetchTwelveDataQuote("key"),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "NETWORK_ERROR"
      );
    }
  );
});

test("fetchTwelveDataQuote: Twelve Data's own error envelope (HTTP 200) maps to RATE_LIMITED", async () => {
  await withMockedFetch(
    async () =>
      new Response(JSON.stringify({ status: "error", code: 429, message: "Out of credits" }), {
        status: 200,
      }),
    async () => {
      await assert.rejects(
        () => fetchTwelveDataQuote("key"),
        (error: unknown) => error instanceof ProviderRequestError && error.kind === "RATE_LIMITED"
      );
    }
  );
});

test("fetchTwelveDataQuote: successful response returns the raw quote", async () => {
  const quote = {
    symbol: "XAU/USD",
    close: "2050.10",
    open: "2040.00",
    high: "2055.00",
    low: "2038.00",
    previous_close: "2042.00",
    percent_change: "0.40",
    datetime: "2024-01-01 13:30:00",
    is_market_open: true,
  };
  await withMockedFetch(
    async () => new Response(JSON.stringify(quote), { status: 200 }),
    async () => {
      const result = await fetchTwelveDataQuote("key");
      assert.deepEqual(result, quote);
    }
  );
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchTwelveDataTimeSeries } from "../providers/twelveData/client.ts";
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

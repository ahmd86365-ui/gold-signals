import { test } from "node:test";
import assert from "node:assert/strict";
import { describeDisplaySource } from "../displaySource.ts";

test("describeDisplaySource: LIVE mentions live data, never demo", () => {
  const text = describeDisplaySource("LIVE");
  assert.match(text, /live/i);
  assert.doesNotMatch(text, /demo/i);
});

test("describeDisplaySource: STALE mentions live data and explicitly flags staleness", () => {
  const text = describeDisplaySource("STALE");
  assert.match(text, /live/i);
  assert.match(text, /stale/i);
});

test("describeDisplaySource: DEMO mentions demo data, never live", () => {
  const text = describeDisplaySource("DEMO");
  assert.match(text, /demo/i);
  assert.doesNotMatch(text, /\blive\b/i);
});

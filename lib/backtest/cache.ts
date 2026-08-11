import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";

/**
 * Minimal server-side cache so repeated backtest requests for the same
 * (provider, symbol, timeframe, date range) don't re-hit a rate-limited
 * external API. Backed by JSON files under the OS temp directory —
 * intentionally simple, and isolated behind readCache/writeCache so it
 * can be swapped for Postgres/Redis/Supabase later without touching any
 * caller.
 */
const CACHE_DIR = path.join(os.tmpdir(), "gold-signals-provider-cache");
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

interface CacheEntry<T> {
  cachedAt: number;
  ttlMs: number;
  value: T;
}

function cacheKeyToFilename(key: string): string {
  const safe = key.replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(CACHE_DIR, `${safe}.json`);
}

export async function readCache<T>(key: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(cacheKeyToFilename(key), "utf-8");
    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - entry.cachedAt > entry.ttlMs) return null;
    return entry.value;
  } catch {
    return null;
  }
}

export async function writeCache<T>(
  key: string,
  value: T,
  ttlMs: number = DEFAULT_TTL_MS
): Promise<void> {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    const entry: CacheEntry<T> = { cachedAt: Date.now(), ttlMs, value };
    await fs.writeFile(cacheKeyToFilename(key), JSON.stringify(entry), "utf-8");
  } catch {
    // Caching is a best-effort optimization — a write failure must never break a request.
  }
}

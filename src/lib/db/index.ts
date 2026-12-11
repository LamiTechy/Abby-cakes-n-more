import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

/**
 * Neon serverless Postgres via the WebSocket driver.
 * Use the POOLED connection string (DATABASE_URL) — it plays nicely with
 * serverless instances. Real transactions are available, which we rely on
 * for capacity checks / double-booking prevention.
 *
 * When DATABASE_URL is absent the app runs in DEMO MODE: the catalogue is
 * served from src/data/items.ts and orders live in memory (see lib/demo-store).
 */
export const dbEnabled = Boolean(process.env.DATABASE_URL);

declare global {
  var __abbyPool: Pool | undefined;
  var __abbyDb: ReturnType<typeof drizzle<typeof schema>> | undefined;
}

/* Transient WebSocket blips show up as ErrorEvent / "Connection terminated"
   on the first query after an idle period or during heavy parallel load.
   Retry those a couple of times before giving up. */
const TRANSIENT =
  /ErrorEvent|Connection terminated|ECONNRESET|ECONNREFUSED|socket hang up|WebSocket|closed the connection|timeout/i;

function isTransient(err: unknown): boolean {
  let e = err as { message?: unknown; type?: unknown; cause?: unknown } | undefined;
  for (let i = 0; i < 6 && e; i++) {
    if (e.type === "error") return true;
    if (typeof e.message === "string" && TRANSIENT.test(e.message)) return true;
    e = e.cause as typeof e;
  }
  return false;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Query timed out after ${ms}ms`)), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      }
    );
  });
}

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      // 8s cap per attempt: a stalled WebSocket must not blow the 60s
      // static-generation budget (build prerender hard-fails after 60s).
      return await withTimeout(fn(), 8_000);
    } catch (err) {
      lastErr = err;
      if (!isTransient(err) || attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 250 * attempt));
    }
  }
  throw lastErr;
}

/** True when the caller passed a node-style callback — Neon/pg internals do
 *  this (e.g. pool.query → pool.connect(cb)), so we must pass straight through. */
function isCallbackStyle(args: unknown[]): boolean {
  return args.length > 0 && typeof args[args.length - 1] === "function";
}

/** Patch pool.query / pool.connect with retries (plain queries only — queries
 *  inside an open transaction run on the acquired client and must not retry). */
function hardenPool(pool: Pool): Pool {
  if ((pool as unknown as { __abbyHardened?: boolean }).__abbyHardened) return pool;
  const originalQuery = pool.query.bind(pool) as (...a: unknown[]) => unknown;
  pool.query = ((...args: unknown[]) => {
    if (isCallbackStyle(args)) return originalQuery(...args);
    return withRetry(() => originalQuery(...args) as Promise<unknown>);
  }) as typeof pool.query;
  const originalConnect = pool.connect.bind(pool) as (...a: unknown[]) => unknown;
  pool.connect = ((...args: unknown[]) => {
    if (isCallbackStyle(args)) return originalConnect(...args);
    return withRetry(() => originalConnect(...args) as Promise<unknown>);
  }) as typeof pool.connect;
  (pool as unknown as { __abbyHardened?: boolean }).__abbyHardened = true;
  return pool;
}

function createDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. This action needs a Neon database — see README (Demo mode is read-only)."
    );
  }
  const pool = hardenPool(
    globalThis.__abbyPool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
  );
  globalThis.__abbyPool = pool;
  const db = drizzle(pool, { schema });
  globalThis.__abbyDb = db;
  return db;
}

export function getDb() {
  return globalThis.__abbyDb ?? createDb();
}

export type Db = NonNullable<typeof globalThis.__abbyDb>;
export { schema };

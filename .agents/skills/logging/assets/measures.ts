// Adds up what a request spends in the database and in the cache.
import { AsyncLocalStorage } from "node:async_hooks";

export type Measures = {
  db_ms: number;
  db_queries: number;
  cache?: "hit" | "miss";
};

const storage = new AsyncLocalStorage<Measures>();

export function newMeasures(): Measures {
  return { db_ms: 0, db_queries: 0 };
}

export function withMeasures<T>(measures: Measures, work: () => T): T {
  return storage.run(measures, work);
}

export function elapsedSince(start: number): number {
  return Math.round(performance.now() - start);
}

export function recordQuery(durationMs: number): void {
  const current = storage.getStore();
  if (!current) return;
  current.db_ms += Math.round(durationMs);
  current.db_queries += 1;
}

export function recordCache(result: "hit" | "miss"): void {
  const current = storage.getStore();
  if (current) current.cache = result;
}

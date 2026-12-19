/**
 * Bounded per-key sliding-window rate limiter.
 * Automatically prunes expired buckets and caps total tracked keys
 * so long-lived server processes never leak memory.
 */
export interface RateLimiter {
  allow: (key: string) => boolean;
}

export function createRateLimiter(options: {
  maxRequests: number;
  windowMs: number;
  maxKeys?: number;
}): RateLimiter {
  const { maxRequests, windowMs, maxKeys = 5000 } = options;
  const buckets = new Map<string, number[]>();
  let ops = 0;

  const prune = (now: number) => {
    for (const [key, timestamps] of buckets) {
      const fresh = timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else if (fresh.length !== timestamps.length) {
        buckets.set(key, fresh);
      }
    }
    if (buckets.size > maxKeys) {
      const excess = buckets.size - maxKeys;
      let removed = 0;
      for (const k of buckets.keys()) {
        buckets.delete(k);
        removed++;
        if (removed >= excess) break;
      }
    }
  };

  return {
    allow(key: string): boolean {
      const now = Date.now();
      ops++;
      if (ops % 200 === 0 || buckets.size > maxKeys) {
        prune(now);
      }
      const prev = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
      if (prev.length >= maxRequests) {
        buckets.set(key, prev);
        return false;
      }
      prev.push(now);
      buckets.set(key, prev);
      return true;
    },
  };
}

/** Sliding-window rate limiter kept in memory. Suitable for a single instance; see docs/SECURITY.md for multi-instance options. */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  private max: number;
  private windowMs: number;
  constructor(max: number, windowMs: number) { this.max = max; this.windowMs = windowMs; }
  hit(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
    const list = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (list.length >= this.max) { this.hits.set(key, list); return { ok: false, retryAfter: Math.ceil((this.windowMs - (now - list[0]!)) / 1000) }; }
    list.push(now); this.hits.set(key, list);
    if (this.hits.size > 10_000) for (const [k, v] of this.hits) if (!v.some((t) => now - t < this.windowMs)) this.hits.delete(k);
    return { ok: true };
  }
}

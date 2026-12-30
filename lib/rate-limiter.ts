/**
 * Simple in-memory rate limiter.
 *
 * Tracks requests per key (e.g., email address or IP) within a sliding time
 * window. Not shared across serverless instances — fine for a single-node
 * deployment. For multi-instance, replace with Upstash Redis or similar.
 */
interface WindowEntry {
  count: number;
  resetAt: number;
}

const windows = new Map<string, WindowEntry>();

const DEFAULT_LIMIT = 5;
const DEFAULT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  key: string,
  options: {
    limit?: number;
    windowMs?: number;
  } = {},
): RateLimitResult {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const now = Date.now();

  const existing = windows.get(key);

  if (!existing || now >= existing.resetAt) {
    // Start a new window
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  // Within window
  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: limit - existing.count,
    resetAt: existing.resetAt,
  };
}

export function rateLimitCheck(
  key: string,
  options?: { limit?: number; windowMs?: number },
): { allowed: boolean; remaining: number; resetAt: number } {
  return rateLimit(key, options);
}

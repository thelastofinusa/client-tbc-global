import { eq } from "drizzle-orm";
import { db } from "~/db";
import { rateLimits } from "~/db/schema";

/**
 * Rate limiter with database backing for serverless deployments and an
 * in-memory fallback when called synchronously or before migration.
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

/**
 * Database-backed rate limiter (shared across serverless instances).
 * Falls back to in-memory `rateLimit` if the `rate_limits` table is unavailable.
 */
export async function rateLimitDb(
  key: string,
  options: {
    limit?: number;
    windowMs?: number;
  } = {},
): Promise<RateLimitResult> {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);

  try {
    const [existing] = await db
      .select()
      .from(rateLimits)
      .where(eq(rateLimits.key, key))
      .limit(1);

    if (!existing || now >= existing.resetAt) {
      await db
        .insert(rateLimits)
        .values({ key, count: 1, resetAt: nextReset })
        .onConflictDoUpdate({
          target: rateLimits.key,
          set: { count: 1, resetAt: nextReset },
        });
      return {
        allowed: true,
        remaining: Math.max(0, limit - 1),
        resetAt: nextReset.getTime(),
      };
    }

    if (existing.count >= limit) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: existing.resetAt.getTime(),
      };
    }

    const nextCount = existing.count + 1;
    await db
      .update(rateLimits)
      .set({ count: nextCount })
      .where(eq(rateLimits.key, key));

    return {
      allowed: true,
      remaining: Math.max(0, limit - nextCount),
      resetAt: existing.resetAt.getTime(),
    };
  } catch {
    return rateLimit(key, options);
  }
}

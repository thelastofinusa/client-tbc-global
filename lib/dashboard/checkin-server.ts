import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Check-in codes are an HMAC of (session + its random salt + the current time window).
 * No code is stored: the server recomputes the current and previous window and compares.
 */
const DEFAULT_WINDOW_MS = 30_000;

function secret(): string {
  const value =
    process.env.ATTENDANCE_QR_SECRET ?? process.env.BETTER_AUTH_SECRET;
  if (!value)
    throw new Error("Missing ATTENDANCE_QR_SECRET (or BETTER_AUTH_SECRET).");
  return value;
}

export interface SigningSession {
  id: string;
  tokenSalt: string;
}

/** Random per-session salt stored in attendance_sessions.token_salt. */
export function newTokenSalt(): string {
  return randomBytes(12).toString("hex");
}

function sign(session: SigningSession, windowIndex: number): string {
  return createHmac("sha256", secret())
    .update(`${session.id}:${session.tokenSalt}:${windowIndex}`)
    .digest("hex")
    .slice(0, 10)
    .toUpperCase();
}

function same(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function issueCode(
  session: SigningSession,
  windowMs = DEFAULT_WINDOW_MS,
  now = Date.now(),
) {
  const windowIndex = Math.floor(now / windowMs);
  return {
    code: sign(session, windowIndex),
    /** Accepted until the end of the next window (one to two windows). */
    expiresAt: (windowIndex + 2) * windowMs,
  };
}

export function isValidCode(
  session: SigningSession,
  code: string,
  windowMs = DEFAULT_WINDOW_MS,
  now = Date.now(),
): boolean {
  const windowIndex = Math.floor(now / windowMs);
  const value = code.trim().toUpperCase();
  return (
    same(value, sign(session, windowIndex)) ||
    same(value, sign(session, windowIndex - 1))
  );
}

/** Today's date in Nigeria, e.g. "2026-11-29". */
export function lagosDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

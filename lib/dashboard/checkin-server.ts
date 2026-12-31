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

function parseMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatMinutes12h(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(mins).padStart(2, "0")} ${period}`;
}

export function isWithinCheckInWindow(input: {
  weekday?: string;
  startTime?: string;
  endTime?: string;
  opensBeforeMinutes: number;
  closesAfterMinutes: number | null;
  now?: Date;
}): { allowed: true } | { allowed: false; reason: string } {
  const now = input.now ?? new Date();
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const currentWeekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const currentMinute = hour * 60 + minute;

  if (
    input.weekday &&
    currentWeekday &&
    currentWeekday.toLowerCase() !== input.weekday.trim().toLowerCase()
  ) {
    return {
      allowed: false,
      reason: `Check-in is only available on ${input.weekday}.`,
    };
  }

  if (!input.startTime || !input.endTime) {
    return { allowed: true };
  }

  const startMinute = parseMinutes(input.startTime);
  const endMinute = parseMinutes(input.endTime);
  if (startMinute === null || endMinute === null) {
    return { allowed: true };
  }

  const opensAtMinute = startMinute - input.opensBeforeMinutes;
  if (currentMinute < opensAtMinute) {
    return {
      allowed: false,
      reason: `Check-in opens at ${formatMinutes12h(opensAtMinute)} (${input.opensBeforeMinutes} minutes before the service).`,
    };
  }

  if (input.closesAfterMinutes !== null) {
    const closesAtMinute = endMinute + input.closesAfterMinutes;
    if (currentMinute > closesAtMinute) {
      return {
        allowed: false,
        reason: `Check-in closed at ${formatMinutes12h(closesAtMinute)}.`,
      };
    }
  }

  return { allowed: true };
}

/**
 * Check-in codes.
 *
 * The QR code holds a plain link to the dashboard scan page, e.g.
 *   https://site.com/dashboard/scan?session=<uuid>&service=<sanity id>&name=Saturday+Service
 *     &day=Saturday&time=2%3A00+PM&code=7K2M9QX4TB&exp=1763870000000&rot=30
 *
 * Scanning it with the in-dashboard scanner reads the data directly; scanning it with a phone's
 * normal camera opens the page and checks in. The code is verified on the server (checkin-server.ts).
 */

/** Default rotation; the real value comes from app_settings.qr_refresh_seconds (see rotateSeconds). */
export const CODE_ROTATE_SECONDS = 30;

export interface CheckInData {
  sessionId: string;
  /** Sanity _id of the service (or event/expression) this session is for. */
  serviceId: string;
  service: string;
  day: string;
  time: string;
  code: string;
  /** Epoch ms after which the code is no longer accepted. */
  expiresAt: number;
  rotateSeconds: number;
}

export const SCAN_PATH = "/dashboard/scan";

export function buildCheckInUrl(origin: string, data: CheckInData): string {
  const params = new URLSearchParams({
    session: data.sessionId,
    service: data.serviceId,
    name: data.service,
    day: data.day,
    time: data.time,
    code: data.code,
    exp: String(data.expiresAt),
    rot: String(data.rotateSeconds),
  });
  return `${origin}${SCAN_PATH}?${params.toString()}`;
}

function fromParams(params: URLSearchParams): CheckInData | null {
  const sessionId = params.get("session");
  const code = params.get("code");
  const exp = Number(params.get("exp"));
  if (!sessionId || !code || !Number.isFinite(exp)) return null;

  return {
    sessionId,
    serviceId: params.get("service") ?? "",
    service: params.get("name") ?? "Service",
    day: params.get("day") ?? "",
    time: params.get("time") ?? "",
    code,
    expiresAt: exp,
    rotateSeconds: Number(params.get("rot")) || CODE_ROTATE_SECONDS,
  };
}

/** Accepts a scanned link, a bare "?session=…" query string, or JSON. */
export function parseCheckIn(text: string): CheckInData | null {
  const value = text.trim();
  if (!value) return null;

  try {
    return fromParams(new URL(value).searchParams);
  } catch {
    // not a URL
  }

  if (value.startsWith("?")) return fromParams(new URLSearchParams(value));

  try {
    const json = JSON.parse(value) as Partial<CheckInData>;
    if (json.sessionId && json.code && typeof json.expiresAt === "number") {
      return {
        sessionId: json.sessionId,
        serviceId: json.serviceId ?? "",
        service: json.service ?? "Service",
        day: json.day ?? "",
        time: json.time ?? "",
        code: json.code,
        expiresAt: json.expiresAt,
        rotateSeconds: json.rotateSeconds ?? CODE_ROTATE_SECONDS,
      };
    }
  } catch {
    // not JSON
  }

  return null;
}

export function isExpired(data: CheckInData, now = Date.now()): boolean {
  return now > data.expiresAt;
}

export type CheckInResult =
  | {
      status: "added" | "duplicate";
      service: { id: string; name: string; day: string; time: string };
      code: string;
      at: number;
    }
  | { status: "error"; message: string };

export type IssueCodeResult =
  | { ok: true; data: CheckInData }
  | { ok: false; message: string };

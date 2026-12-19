export function baseUrl() {
  return process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : process.env.NEXT_PUBLIC_BASE_URL;
}

/** `?next=` from the URL, if it's a path on this site (`//host` and `/\host` would leave it). */
export const safeNext = (next: string | undefined | null) =>
  next && /^\/(?![/\\])/.test(next) ? next : null;

export function isActivePath(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function getInitials(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export async function sleep(duration = 1500, name = "Timer"): Promise<void> {
  await new Promise((resolve) => setTimeout(() => resolve({ name }), duration));
}

export function buildHref(pathname: string, next: string | null) {
  return next ? { pathname, query: { next } } : pathname;
}

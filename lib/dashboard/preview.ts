import { cookies } from "next/headers";
import type { Role } from "./types";

/** Cookie name for the super-admin "View as" role preview. */
export const PREVIEW_COOKIE = "tbcg:preview_role";

/**
 * Reads the previewed role from the request cookies. Never touches the
 * database. Returns null when no preview cookie is set.
 */
export async function readPreviewRole(): Promise<Role | null> {
  const store = await cookies();
  const value = store.get(PREVIEW_COOKIE)?.value;
  if (!value) return null;
  return (
    ["super_admin", "admin", "usher", "media", "attendee"] as Role[]
  ).includes(value as Role)
    ? (value as Role)
    : null;
}

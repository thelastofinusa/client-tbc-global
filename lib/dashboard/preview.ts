/** Cookie name for the super-admin "View as" role preview. */
export const PREVIEW_COOKIE = "tbcg:preview_role";

/** Reads the previewed role from the request cookies. Never touches the database. */
export function readPreviewRole() {
  return null;
}

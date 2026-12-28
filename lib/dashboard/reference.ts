const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** e.g. TBCG-SP-7K2Q. The database enforces uniqueness, so callers retry on a collision. */
export function makeReferenceCode(
  prefix: string,
  type: "partner" | "sponsor",
): string {
  const body = Array.from(
    crypto.getRandomValues(new Uint8Array(4)),
    (byte) => ALPHABET[byte % ALPHABET.length],
  ).join("");
  return `${prefix.trim().toUpperCase() || "TBCG"}-${type === "partner" ? "PT" : "SP"}-${body}`;
}

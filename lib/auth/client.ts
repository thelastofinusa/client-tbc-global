"use client";

import { createAuthClient } from "@neon/auth/next";
import type { Route } from "next";

// Talks to the same-origin proxy at /api/auth.
export const authClient = createAuthClient();

export async function signOut(redirect?: Route) {
  await authClient.signOut();
  // Full load on purpose: drops every signed-in page the client router has cached.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  location.assign(redirect ?? "/");
}

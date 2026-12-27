"use server";

import { sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "~/db";
import { user as userTable } from "~/db/schema";
import { auth } from "~/lib/auth/auth";
import { getDashboardViewer } from "~/lib/dashboard/access";

/**
 * Deletes the signed-in user's account. Better Auth has no self-serve delete endpoint,
 * so the user row is removed directly: Postgres cascades sessions, linked accounts,
 * members, attendance records, notes, and other related data.
 */
export async function deleteAccount() {
  const viewer = await getDashboardViewer();
  if (!viewer) {
    throw new Error("Unauthorized: Please sign in.");
  }
  await auth.api.signOut({ headers: await headers() });
  await db.execute(sql`delete from "user" where id = ${viewer.id}`);
}

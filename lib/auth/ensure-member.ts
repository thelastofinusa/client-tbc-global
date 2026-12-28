import { db } from "~/db";
import { members } from "~/db/schema";
import { notifyRoles } from "~/lib/dashboard/side-effects";

export function superAdminEmails(): string[] {
  return (process.env.SUPER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

export interface NewAccount {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
}

/**
 * Creates the church profile (members row) for a Better Auth user. Safe to call many times.
 * Verified emails in SUPER_ADMIN_EMAILS become approved super admins; everyone else starts as a pending attendee.
 */
export async function ensureMember(account: NewAccount) {
  const owner =
    account.emailVerified &&
    superAdminEmails().includes(account.email.toLowerCase());

  const created = await db
    .insert(members)
    .values({
      userId: account.id,
      fullName: account.name.trim() || "Member",
      role: owner ? "super_admin" : "attendee",
      status: owner ? "approved" : "pending",
      approvedAt: owner ? new Date() : null,
    })
    .onConflictDoNothing()
    .returning({ id: members.userId });

  if (created.length > 0 && !owner) {
    try {
      await notifyRoles(["super_admin"], {
        type: "registration",
        title: "New registration",
        body: `${account.name || account.email} is waiting for approval.`,
        href: "/dashboard/members",
      });
      // Also email SUPER_ADMIN_EMAILS here (Resend).
    } catch (err) {
      console.error("Failed to notify super admins:", err);
    }
  }
}

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "~/db";
import { members, user as userTable } from "~/db/schema";
import { auth } from "~/lib/auth/auth";
import { ensureMember, superAdminEmails } from "~/lib/auth/ensure-member";
import { canAccess, type DashboardSection } from "./access-control";
import { readPreviewRole } from "./preview";
import { ROLES } from "./roles";
import type { MemberStatus, Role } from "./types";

export interface DashboardViewer {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  imageUrl: string;
  initials: string;
  phone: string;
  location: string;
  address: string;
  birthday: string;
  /** The role whose dashboard is shown right now. */
  role: Role;
  /** The role the account really has in the database. Super admins can preview other roles. */
  baseRole: Role;
  status: MemberStatus;
  /** Everyone registers as an attendee now, so this equals the real role. Kept for older components. */
  requestedRole: Role;
  emailVerified: boolean;
}

async function withDbRetry<T>(
  fn: () => Promise<T>,
  retries = 2,
  delayMs = 150,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === retries) break;
      await new Promise((resolve) =>
        setTimeout(resolve, delayMs * (attempt + 1)),
      );
    }
  }
  throw lastError;
}

function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as string[]).includes(value);
}

function isStatus(value: unknown): value is MemberStatus {
  return (
    value === "pending" ||
    value === "approved" ||
    value === "rejected" ||
    value === "suspended"
  );
}

async function loadAccount(userId: string) {
  const [row] = await db
    .select({ account: userTable, member: members })
    .from(userTable)
    .leftJoin(members, eq(members.userId, userTable.id))
    .where(eq(userTable.id, userId))
    .limit(1);
  return row ?? null;
}

/**
 * The current dashboard viewer. Returns null only when signed out.
 *
 * Identity comes from Better Auth (`user`); role, status and profile come from `members`.
 * A missing members row is created on the spot, so a signed-in person is never locked out.
 * Verified emails listed in SUPER_ADMIN_EMAILS are promoted to super_admin.
 */
export const getDashboardViewer = cache(
  async (): Promise<DashboardViewer | null> => {
    await connection();

    const requestHeaders = await headers();
    let session: Awaited<ReturnType<typeof auth.api.getSession>> | null = null;

    try {
      session = await withDbRetry(() =>
        auth.api.getSession({
          headers: requestHeaders,
          // The dashboard must see role/status changes immediately.
          query: { disableCookieCache: true },
        }),
      );
    } catch (err) {
      // Don't hide this: a failing database would otherwise look like "signed out".
      console.error("Dashboard session lookup failed:", err);
      return null;
    }

    if (!session?.user) return null;

    let row = await loadAccount(session.user.id);
    if (!row) return null;

    if (!row.member) {
      await ensureMember(row.account);
      row = await loadAccount(session.user.id);
    }
    if (!row?.member) {
      console.error("Could not create a members row for", session.user.id);
      return null;
    }

    const { account } = row;
    let member = row.member;

    const shouldBeOwner =
      account.emailVerified &&
      superAdminEmails().includes(account.email.toLowerCase());
    const needsFix =
      (shouldBeOwner && member.role !== "super_admin") ||
      (member.role === "super_admin" && member.status !== "approved");

    if (needsFix) {
      try {
        const [updated] = await db
          .update(members)
          .set({
            role: "super_admin",
            status: "approved",
            approvedAt: member.approvedAt ?? new Date(),
          })
          .where(eq(members.userId, member.userId))
          .returning();
        if (updated) member = updated;
      } catch (err) {
        console.error("Failed to promote super admin:", err);
      }
    }

    const fullName = member.fullName || account.name || "Member";
    const initials =
      fullName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("") || "MB";

    const baseRole: Role = isRole(member.role) ? member.role : "attendee";
    const preview = baseRole === "super_admin" ? await readPreviewRole() : null;

    return {
      id: account.id,
      firstName: fullName.split(" ")[0] ?? "there",
      lastName: fullName.split(" ").slice(1).join(" "),
      fullName,
      email: account.email,
      imageUrl: account.image ?? session.user?.image ?? "",
      initials,
      phone: member.phone ?? "",
      location: member.location ?? "",
      address: member.address ?? "",
      birthday: member.birthday ?? "",
      role: preview ?? baseRole,
      baseRole,
      status: isStatus(member.status) ? member.status : "pending",
      requestedRole: baseRole,
      emailVerified: account.emailVerified,
    };
  },
);

/**
 * Call at the top of every server action / route handler that changes data.
 * Checks the REAL baseRole in the database.
 */
export async function requireSuperAdmin(): Promise<DashboardViewer> {
  const viewer = await getDashboardViewer();
  if (viewer?.baseRole !== "super_admin") {
    throw new Error("Forbidden: super admin only.");
  }
  return viewer;
}

/** Requires a signed-in, non-suspended, non-rejected user. */
export async function requireAuth(): Promise<DashboardViewer> {
  const viewer = await getDashboardViewer();
  if (!viewer) {
    throw new Error("Unauthorized: Please sign in.");
  }
  if (
    viewer.baseRole !== "super_admin" &&
    (viewer.status === "suspended" || viewer.status === "rejected")
  ) {
    throw new Error("Forbidden: this account can't use the dashboard.");
  }
  return viewer;
}

/** Requires an approved member (or a super admin). Use for check-in and anything members-only. */
export async function requireApproved(): Promise<DashboardViewer> {
  const viewer = await requireAuth();
  if (viewer.baseRole !== "super_admin" && viewer.status !== "approved") {
    throw new Error(
      "Forbidden: your registration is still waiting for approval.",
    );
  }
  return viewer;
}

/** Requires the REAL role to be allowed on a dashboard section (and an approved account). */
export async function requireAccess(
  section: DashboardSection,
): Promise<DashboardViewer> {
  const viewer = await requireApproved();
  if (!canAccess(viewer.baseRole, section)) {
    throw new Error("Forbidden: your role can't do this.");
  }
  return viewer;
}

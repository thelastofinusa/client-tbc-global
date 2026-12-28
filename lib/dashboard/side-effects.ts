import { and, eq, inArray } from "drizzle-orm";
import { db } from "~/db";
import {
  auditLog,
  members,
  notifications,
  type notificationType,
} from "~/db/schema";
import type { Role } from "./types";

type NotificationType = (typeof notificationType.enumValues)[number];

interface NotificationInput {
  type: NotificationType;
  title: string;
  body?: string;
  href?: string;
}

/** Records a sensitive action. Never throws: a logging failure must not block the action itself. */
export async function audit(entry: {
  actorId: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  meta?: Record<string, unknown>;
}) {
  try {
    await db.insert(auditLog).values({
      actorId: entry.actorId,
      action: entry.action,
      targetType: entry.targetType ?? null,
      targetId: entry.targetId ?? null,
      meta: entry.meta ?? null,
    });
  } catch (err) {
    console.error("Audit log failed:", err);
  }
}

/** One row per recipient, so everyone has their own read state. */
export async function notifyUsers(userIds: string[], input: NotificationInput) {
  const unique = [...new Set(userIds)];
  if (unique.length === 0) return;
  await db.insert(notifications).values(
    unique.map((userId) => ({
      userId,
      type: input.type,
      title: input.title,
      body: input.body ?? null,
      href: input.href ?? null,
    })),
  );
}

export async function notifyRoles(roles: Role[], input: NotificationInput) {
  const rows = await db
    .select({ id: members.userId })
    .from(members)
    .where(and(inArray(members.role, roles), eq(members.status, "approved")));
  await notifyUsers(
    rows.map((row) => row.id),
    input,
  );
}

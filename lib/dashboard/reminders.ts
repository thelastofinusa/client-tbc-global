"use server";

import { format, parseISO } from "date-fns";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "~/db";
import {
  attendanceRecords,
  attendanceSessions,
  members,
  reminders,
  user as userTable,
} from "~/db/schema";
import { sendEmail } from "~/lib/email";
import { requireAccess } from "./access";
import { audit } from "./side-effects";

export type ReminderResult =
  | { ok: true; alreadySent: boolean }
  | { ok: false; error: string };

export type BatchReminderResult = ReminderResult & { memberId: string };

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatServiceTime(value?: string) {
  if (!value) return "";
  const [hourPart, minutePart] = value.split(":");
  const hour = Number(hourPart);
  const minute = Number(minutePart);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return value;
  }
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

async function getNextGatheringSummary() {
  try {
    const { queryActiveServices } = await import(
      "~/sanity/queries/service.query"
    );
    const services = await queryActiveServices();
    const next = services[0];
    if (!next) return "our next gathering";
    const weekday = next.weekday
      ? `${next.weekday.charAt(0).toUpperCase()}${next.weekday.slice(1)}`
      : "";
    const time = [next.startTime, next.endTime]
      .map(formatServiceTime)
      .filter(Boolean)
      .join("–");
    return [
      next.title,
      [weekday, time].filter(Boolean).join(" · "),
      next.location?.name,
    ]
      .filter(Boolean)
      .join(" · ");
  } catch {
    return "our next gathering";
  }
}

async function sendReminderToMember(
  sentBy: string,
  sessionId: string,
  memberId: string,
  nextGathering: string,
): Promise<ReminderResult> {
  const [session] = await db
    .select({
      id: attendanceSessions.id,
      title: attendanceSessions.sourceTitle,
      sessionDate: attendanceSessions.sessionDate,
    })
    .from(attendanceSessions)
    .where(eq(attendanceSessions.id, sessionId))
    .limit(1);
  if (!session) {
    return { ok: false, error: "That attendance session no longer exists." };
  }

  const [attendance] = await db
    .select({ id: attendanceRecords.id, status: attendanceRecords.status })
    .from(attendanceRecords)
    .where(
      and(
        eq(attendanceRecords.sessionId, sessionId),
        eq(attendanceRecords.memberId, memberId),
      ),
    )
    .limit(1);
  if (attendance) {
    return {
      ok: false,
      error:
        attendance.status === "excused"
          ? "This member was excused from that session."
          : "This member already checked in to that session.",
    };
  }

  const [target] = await db
    .select({
      id: members.userId,
      fullName: members.fullName,
      status: members.status,
      emailReminders: members.emailReminders,
      email: userTable.email,
      accountName: userTable.name,
    })
    .from(members)
    .innerJoin(userTable, eq(userTable.id, members.userId))
    .where(eq(members.userId, memberId))
    .limit(1);
  if (!target) {
    return { ok: false, error: "That member no longer exists." };
  }
  if (target.status !== "approved") {
    return { ok: false, error: "Only approved members can receive reminders." };
  }
  if (!target.emailReminders) {
    return {
      ok: false,
      error: "This member has opted out of email reminders.",
    };
  }
  const email = target.email?.trim();
  if (!email) {
    return { ok: false, error: "This member has no email address on file." };
  }

  const [existing] = await db
    .select({ id: reminders.id })
    .from(reminders)
    .where(
      and(eq(reminders.sessionId, sessionId), eq(reminders.memberId, memberId)),
    )
    .limit(1);
  if (existing) {
    return { ok: true, alreadySent: true };
  }

  const fullName = target.fullName || target.accountName || "friend";
  const firstName = fullName.trim().split(/\s+/)[0] || "friend";
  const sessionDate = format(parseISO(session.sessionDate), "EEEE d MMMM");
  const subject = "We missed you at church";
  const html = `
    <p>Hello ${escapeHtml(firstName)},</p>
    <p>We missed you at church on ${escapeHtml(sessionDate)} at ${escapeHtml(session.title)}. We hope you are well and that this week has been kind to you.</p>
    <p>Our next gathering is <strong>${escapeHtml(nextGathering)}</strong>. We would love to see you there.</p>
    <p>With love,<br/>Living Flames</p>
  `.trim();

  const delivery = await sendEmail({
    to: email,
    template: "absentee-reminder",
    subject,
    html,
    relatedType: "attendance_session",
    relatedId: sessionId,
  });
  if (!delivery.success) {
    return {
      ok: false,
      error: delivery.error ?? "The reminder email could not be sent.",
    };
  }

  const inserted = await db
    .insert(reminders)
    .values({ sessionId, memberId, sentBy })
    .onConflictDoNothing()
    .returning({ id: reminders.id });

  if (inserted.length > 0) {
    await audit({
      actorId: sentBy,
      action: "attendance.reminder_sent",
      targetType: "member",
      targetId: memberId,
      meta: { sessionId },
    });
  }

  return { ok: true, alreadySent: inserted.length === 0 };
}

async function assertReminderAccess() {
  const viewer = await requireAccess("attendance");
  if (viewer.baseRole !== "admin" && viewer.baseRole !== "super_admin") {
    return null;
  }
  return viewer;
}

/** Admins: send one absentee reminder email for a session. */
export async function sendAttendanceReminder(
  sessionId: string,
  memberId: string,
): Promise<ReminderResult> {
  const viewer = await assertReminderAccess();
  if (!viewer) {
    return { ok: false, error: "Only admins can send attendance reminders." };
  }
  if (!sessionId || !memberId) {
    return { ok: false, error: "Missing session or member." };
  }

  const nextGathering = await getNextGatheringSummary();
  const result = await sendReminderToMember(
    viewer.id,
    sessionId,
    memberId,
    nextGathering,
  );
  if (result.ok && !result.alreadySent) {
    revalidatePath("/dashboard/attendance");
  }
  return result;
}

/** Admins: send reminders to a list of absent members in one action. */
export async function sendAttendanceReminders(
  sessionId: string,
  memberIds: string[],
): Promise<{ results: BatchReminderResult[] }> {
  const viewer = await assertReminderAccess();
  if (!viewer) {
    return {
      results: memberIds.map((memberId) => ({
        memberId,
        ok: false as const,
        error: "Only admins can send attendance reminders.",
      })),
    };
  }
  if (!sessionId || memberIds.length === 0) {
    return { results: [] };
  }

  const uniqueIds = [...new Set(memberIds.filter(Boolean))];
  const nextGathering = await getNextGatheringSummary();
  const queue = [...uniqueIds];
  const results: BatchReminderResult[] = [];

  const worker = async () => {
    while (queue.length > 0) {
      const memberId = queue.shift();
      if (!memberId) continue;
      const result = await sendReminderToMember(
        viewer.id,
        sessionId,
        memberId,
        nextGathering,
      );
      results.push({ memberId, ...result });
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(4, queue.length) }, () => worker()),
  );

  if (results.some((result) => result.ok && !result.alreadySent)) {
    revalidatePath("/dashboard/attendance");
  }
  return { results };
}

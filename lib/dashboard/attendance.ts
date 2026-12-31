"use server";

import { format, parseISO } from "date-fns";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "~/db";
import {
  attendanceRecords,
  attendanceSessions,
  members,
  user as userTable,
  visitors,
} from "~/db/schema";
import { getServiceById } from "~/lib/data/services";
import {
  type VisitorStatus,
  visitorSchema,
  visitorStatusSchema,
} from "~/lib/validators/visitor";
import { requireAccess, requireApproved } from "./access";
import type { CheckInResult, IssueCodeResult } from "./checkin";
import {
  issueCode,
  isValidCode,
  isWithinCheckInWindow,
  lagosDate,
  newTokenSalt,
} from "./checkin-server";
import { closeExpiredSessions, getAppSettings } from "./data";
import { audit } from "./side-effects";

/** Finds today's session for a gathering, opening (or re-opening) it when needed. */
async function openSession(input: {
  sourceType: "service" | "event" | "expression";
  sourceId: string;
  sourceTitle: string;
  openedBy: string;
  autoCloseHours: number;
}) {
  const date = lagosDate();
  const autoCloseAt = new Date(
    Date.now() + input.autoCloseHours * 60 * 60 * 1000,
  );

  const [created] = await db
    .insert(attendanceSessions)
    .values({
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      sourceTitle: input.sourceTitle,
      sessionDate: date,
      tokenSalt: newTokenSalt(),
      openedBy: input.openedBy,
      autoCloseAt,
    })
    .onConflictDoNothing()
    .returning();
  if (created) return created;

  const [existing] = await db
    .select()
    .from(attendanceSessions)
    .where(
      and(
        eq(attendanceSessions.sourceType, input.sourceType),
        eq(attendanceSessions.sourceId, input.sourceId),
        eq(attendanceSessions.sessionDate, date),
      ),
    )
    .limit(1);
  if (!existing) throw new Error("Could not open attendance. Try again.");

  if (existing.status === "closed") {
    const [reopened] = await db
      .update(attendanceSessions)
      .set({ status: "open", closedAt: null, closedBy: null, autoCloseAt })
      .where(eq(attendanceSessions.id, existing.id))
      .returning();
    return reopened ?? existing;
  }
  return existing;
}

/** Ushers/admins: get the current signed code for a service (opens today's session if needed). */
export async function issueCheckInCode(
  serviceId: string,
): Promise<IssueCodeResult> {
  const viewer = await requireAccess("attendance");

  const service = await getServiceById(serviceId);
  if (!service) {
    return { ok: false, message: "That service no longer exists." };
  }

  if (!service.attendanceEnabled) {
    return {
      ok: false,
      message: "Attendance tracking is not enabled for this service.",
    };
  }

  await closeExpiredSessions();
  const settings = await getAppSettings();
  const windowCheck = isWithinCheckInWindow({
    weekday: service.weekday,
    startTime: service.startTime,
    endTime: service.endTime,
    opensBeforeMinutes: settings.windowOpensBeforeMinutes,
    closesAfterMinutes: settings.windowClosesAfterMinutes,
  });
  if (!windowCheck.allowed) {
    return { ok: false, message: windowCheck.reason };
  }

  const session = await openSession({
    sourceType: "service",
    sourceId: service.id,
    sourceTitle: service.name,
    openedBy: viewer.id,
    autoCloseHours: settings.autoCloseAfterHours,
  });

  const { code, expiresAt } = issueCode(
    session,
    settings.qrRefreshSeconds * 1000,
  );
  return {
    ok: true,
    data: {
      sessionId: session.id,
      serviceId: service.id,
      service: service.name,
      day: service.day,
      time: service.time,
      code,
      expiresAt,
      rotateSeconds: settings.qrRefreshSeconds,
    },
  };
}

/** Ushers/admins: close a session and optionally record the total headcount (members plus everyone else). */
export async function closeAttendanceSession(
  sessionId: string,
  headcount?: number,
) {
  const viewer = await requireAccess("attendance");

  if (
    headcount !== undefined &&
    (!Number.isInteger(headcount) || headcount < 0)
  ) {
    throw new Error("Headcount must be a whole number.");
  }

  await db
    .update(attendanceSessions)
    .set({
      status: "closed",
      closedAt: new Date(),
      closedBy: viewer.id,
      ...(headcount !== undefined ? { headcount } : {}),
    })
    .where(eq(attendanceSessions.id, sessionId));

  await audit({
    actorId: viewer.id,
    action: "attendance.session_closed",
    targetType: "attendance_session",
    targetId: sessionId,
    meta: { headcount: headcount ?? null },
  });
  revalidatePath("/dashboard", "layout");
  return { success: true };
}

/** Any approved member: check in with a scanned or typed code. */
export async function submitCheckIn(input: {
  sessionId?: string;
  serviceId?: string;
  code: string;
}): Promise<CheckInResult> {
  const viewer = await requireApproved();

  const code = input.code.trim();
  if (!code) return { status: "error", message: "Enter or scan a code." };

  await closeExpiredSessions();
  const settings = await getAppSettings();

  const open = await db
    .select()
    .from(attendanceSessions)
    .where(eq(attendanceSessions.status, "open"));

  const session = open
    .filter(
      (s) =>
        (!input.sessionId || s.id === input.sessionId) &&
        (!input.serviceId || s.sourceId === input.serviceId),
    )
    .find((s) => isValidCode(s, code, settings.qrRefreshSeconds * 1000));

  if (!session) {
    return {
      status: "error",
      message:
        "That code isn't valid or has expired. Ask the usher to show the current one.",
    };
  }

  const service =
    session.sourceType === "service"
      ? await getServiceById(session.sourceId)
      : null;

  if (session.sourceType === "service" && service) {
    if (!service.attendanceEnabled) {
      return {
        status: "error",
        message: "Attendance tracking is not enabled for this service.",
      };
    }
    const windowCheck = isWithinCheckInWindow({
      weekday: service.weekday,
      startTime: service.startTime,
      endTime: service.endTime,
      opensBeforeMinutes: settings.windowOpensBeforeMinutes,
      closesAfterMinutes: settings.windowClosesAfterMinutes,
    });
    if (!windowCheck.allowed) {
      return { status: "error", message: windowCheck.reason };
    }
  }

  const inserted = await db
    .insert(attendanceRecords)
    .values({
      sessionId: session.id,
      memberId: viewer.id,
      method: "scan",
      status: "present",
    })
    .onConflictDoNothing()
    .returning({ id: attendanceRecords.id });

  revalidatePath("/dashboard", "layout");

  return {
    status: inserted.length > 0 ? "added" : "duplicate",
    service: {
      id: session.sourceId,
      name: session.sourceTitle,
      day: service?.day ?? format(parseISO(session.sessionDate), "EEEE"),
      time: service?.time ?? "",
    },
    code: code.toUpperCase(),
    at: Date.now(),
  };
}

/** Ushers and above mark someone present; only admins can excuse an absence. */
export async function markMemberAttendance(input: {
  sessionId: string;
  memberId: string;
  status?: "present" | "excused";
  note?: string;
}) {
  const viewer = await requireAccess("attendance");
  const status = input.status ?? "present";
  const isAdmin =
    viewer.baseRole === "admin" || viewer.baseRole === "super_admin";

  if (status === "excused" && !isAdmin) {
    throw new Error("Only admins can excuse an absence.");
  }

  const settings = await getAppSettings();
  if (
    status === "present" &&
    !settings.allowManualMarking &&
    viewer.baseRole !== "super_admin"
  ) {
    throw new Error("Manual marking is turned off in settings.");
  }

  const [session] = await db
    .select({ id: attendanceSessions.id })
    .from(attendanceSessions)
    .where(eq(attendanceSessions.id, input.sessionId))
    .limit(1);
  if (!session) throw new Error("That attendance session no longer exists.");

  const [member] = await db
    .select({ status: members.status })
    .from(members)
    .where(eq(members.userId, input.memberId))
    .limit(1);
  if (member?.status !== "approved")
    throw new Error("Only approved members can be marked.");

  const note = input.note?.trim() || null;
  await db
    .insert(attendanceRecords)
    .values({
      sessionId: input.sessionId,
      memberId: input.memberId,
      status,
      method: "manual",
      markedBy: viewer.id,
      note,
    })
    .onConflictDoUpdate({
      target: [attendanceRecords.sessionId, attendanceRecords.memberId],
      set: {
        status,
        method: "manual",
        markedBy: viewer.id,
        note,
        checkedInAt: new Date(),
      },
    });

  await audit({
    actorId: viewer.id,
    action:
      status === "excused"
        ? "attendance.excused"
        : "attendance.marked_manually",
    targetType: "member",
    targetId: input.memberId,
    meta: { sessionId: input.sessionId },
  });
  revalidatePath("/dashboard", "layout");
  return { success: true };
}

/** Ushers and above: add a first-timer or guest to a session. */
export async function addVisitor(input: {
  sessionId: string;
  fullName: string;
  phone?: string;
  email?: string;
  note?: string;
}) {
  const viewer = await requireAccess("attendance");

  const parsed = visitorSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Please check the visitor details.",
    );
  }
  const { fullName, email, phone, note, sessionId } = parsed.data;

  const [session] = await db
    .select({ id: attendanceSessions.id })
    .from(attendanceSessions)
    .where(eq(attendanceSessions.id, sessionId))
    .limit(1);
  if (!session) throw new Error("That session no longer exists.");

  const [visitor] = await db
    .insert(visitors)
    .values({
      fullName,
      phone: phone || null,
      email: email?.toLowerCase() || null,
      note: note || null,
      firstSessionId: sessionId,
      addedBy: viewer.id,
    })
    .returning({ id: visitors.id });
  if (!visitor) throw new Error("Could not add the visitor.");

  await db.insert(attendanceRecords).values({
    sessionId,
    visitorId: visitor.id,
    method: "manual",
    markedBy: viewer.id,
  });

  await audit({
    actorId: viewer.id,
    action: "visitor.added",
    targetType: "visitor",
    targetId: visitor.id,
    meta: { sessionId },
  });

  revalidatePath("/dashboard", "layout");
  return { success: true, visitorId: visitor.id };
}

/** Ushers and above: update a visitor's follow-up status. */
export async function setVisitorStatus(
  visitorId: string,
  status: VisitorStatus,
) {
  const viewer = await requireAccess("attendance");

  const parsedStatus = visitorStatusSchema.safeParse(status);
  if (!parsedStatus.success) {
    throw new Error("That visitor status is not valid.");
  }

  const [visitor] = await db
    .select({ id: visitors.id })
    .from(visitors)
    .where(eq(visitors.id, visitorId))
    .limit(1);
  if (!visitor) throw new Error("Visitor not found.");

  await db
    .update(visitors)
    .set({ status: parsedStatus.data })
    .where(eq(visitors.id, visitorId));

  await audit({
    actorId: viewer.id,
    action: "visitor.status_changed",
    targetType: "visitor",
    targetId: visitorId,
    meta: { status },
  });

  revalidatePath("/dashboard", "layout");
  return { success: true };
}

/**
 * Ushers and above: turn a visitor into a member record.
 * Reuses an existing account if the email matches, otherwise creates a shell user.
 */
export async function convertVisitorToMember(visitorId: string) {
  const viewer = await requireAccess("attendance");

  const [visitor] = await db
    .select()
    .from(visitors)
    .where(eq(visitors.id, visitorId))
    .limit(1);
  if (!visitor) throw new Error("Visitor not found.");
  if (visitor.convertedMemberId) {
    throw new Error("This visitor has already been converted to a member.");
  }

  const email = visitor.email?.trim().toLowerCase();
  if (!email) {
    throw new Error("Add an email address before converting this visitor.");
  }

  const result = await db.transaction(async (tx) => {
    const [existingUser] = await tx
      .select({ id: userTable.id })
      .from(userTable)
      .where(eq(userTable.email, email))
      .limit(1);

    let userId = existingUser?.id;
    if (!userId) {
      userId = crypto.randomUUID();
      await tx.insert(userTable).values({
        id: userId,
        name: visitor.fullName,
        email,
        emailVerified: false,
      });
    }

    const [existingMember] = await tx
      .select({ userId: members.userId })
      .from(members)
      .where(eq(members.userId, userId))
      .limit(1);

    if (!existingMember) {
      await tx.insert(members).values({
        userId,
        fullName: visitor.fullName,
        phone: visitor.phone,
        status: "pending",
      });
    }

    await tx
      .update(visitors)
      .set({ status: "joined", convertedMemberId: userId })
      .where(eq(visitors.id, visitorId));

    return { userId };
  });

  await audit({
    actorId: viewer.id,
    action: "visitor.converted",
    targetType: "visitor",
    targetId: visitorId,
    meta: { memberId: result.userId },
  });

  revalidatePath("/dashboard", "layout");
  return { success: true, memberId: result.userId };
}

export type AttendanceSessionOption = {
  id: string;
  title: string;
  date: string;
  status: string;
};

/** Sessions available for the visitor form, most recent first. */
export async function getVisitorSessionOptions(): Promise<
  AttendanceSessionOption[]
> {
  const rows = await db
    .select({
      id: attendanceSessions.id,
      title: attendanceSessions.sourceTitle,
      date: attendanceSessions.sessionDate,
      status: attendanceSessions.status,
    })
    .from(attendanceSessions)
    .orderBy(
      desc(attendanceSessions.sessionDate),
      desc(attendanceSessions.openedAt),
    )
    .limit(20);

  return rows;
}

export async function getVisitors(): Promise<VisitorRow[]> {
  const rows = await db
    .select({
      visitor: visitors,
      addedByName: userTable.name,
      addedByEmail: userTable.email,
      firstSessionTitle: attendanceSessions.sourceTitle,
      firstSessionDate: attendanceSessions.sessionDate,
    })
    .from(visitors)
    .leftJoin(userTable, eq(visitors.addedBy, userTable.id))
    .leftJoin(
      attendanceSessions,
      eq(visitors.firstSessionId, attendanceSessions.id),
    )
    .orderBy(desc(visitors.createdAt));

  return rows.map(({ visitor, ...extra }) => ({
    id: visitor.id,
    fullName: visitor.fullName,
    email: visitor.email,
    phone: visitor.phone,
    status: visitor.status,
    note: visitor.note,
    addedBy: visitor.addedBy,
    addedByName: extra.addedByName ?? extra.addedByEmail ?? null,
    createdAt: visitor.createdAt.toISOString(),
    firstSessionId: visitor.firstSessionId,
    firstSessionTitle: extra.firstSessionTitle ?? null,
    firstSessionDate: extra.firstSessionDate ?? null,
    convertedMemberId: visitor.convertedMemberId,
  }));
}

export type VisitorRow = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  status: string;
  note: string | null;
  addedBy: string | null;
  addedByName: string | null;
  createdAt: string;
  firstSessionId: string | null;
  firstSessionTitle: string | null;
  firstSessionDate: string | null;
  convertedMemberId: string | null;
};

import { format, parseISO } from "date-fns";
import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  isNotNull,
  lt,
  max,
  or,
  sql,
} from "drizzle-orm";
import { connection } from "next/server";
import { db } from "~/db";
import {
  appSettings,
  attendanceRecords,
  attendanceSessions,
  auditLog,
  eventRegistrations,
  events,
  memberNotes,
  members,
  notifications,
  services,
  supporterPayments,
  supporters,
  user as userTable,
  visitors,
} from "~/db/schema";
import { ROLES } from "./roles";
import type {
  Event,
  Member,
  MemberNote,
  MemberStatus,
  Role,
  Service,
  SessionRosterEntry,
  Supporter,
  SupporterType,
} from "./types";

const isoDay = (value: Date | null) =>
  value ? value.toISOString().slice(0, 10) : null;

const asRole = (value: string): Role =>
  (ROLES as string[]).includes(value) ? (value as Role) : "attendee";

const asStatus = (value: string): MemberStatus =>
  value === "approved" || value === "suspended" || value === "rejected"
    ? value
    : "pending";

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] ?? "Member",
    lastName: parts.slice(1).join(" "),
  };
}

/* ───────────────────────── Settings and housekeeping ───────────────────────── */

export type AppSettings = typeof appSettings.$inferSelect;

/** Returns the single settings row, creating it with defaults on first use. */
export async function getAppSettings(): Promise<AppSettings> {
  const [row] = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.id, 1))
    .limit(1);
  if (row) return row;

  await db.insert(appSettings).values({ id: 1 }).onConflictDoNothing();
  const [created] = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.id, 1))
    .limit(1);
  if (!created) throw new Error("Could not load app settings.");
  return created;
}

/** Sessions close lazily: any read after auto_close_at closes them. */
export async function closeExpiredSessions() {
  await db
    .update(attendanceSessions)
    .set({ status: "closed", closedAt: new Date() })
    .where(
      and(
        eq(attendanceSessions.status, "open"),
        isNotNull(attendanceSessions.autoCloseAt),
        lt(attendanceSessions.autoCloseAt, new Date()),
      ),
    );
}

/* ───────────────────────── Members ───────────────────────── */

/**
 * Share of closed sessions in the last 8 weeks a member was present at,
 * counting only sessions opened after they were approved.
 */
async function attendanceRates(
  starts: Map<string, Date>,
): Promise<Map<string, number>> {
  const rates = new Map<string, number>();
  const since = new Date(Date.now() - 56 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const sessions = await db
    .select({
      id: attendanceSessions.id,
      openedAt: attendanceSessions.openedAt,
    })
    .from(attendanceSessions)
    .where(
      and(
        eq(attendanceSessions.status, "closed"),
        gte(attendanceSessions.sessionDate, since),
      ),
    );
  if (sessions.length === 0) return rates;

  const records = await db
    .select({
      memberId: attendanceRecords.memberId,
      sessionId: attendanceRecords.sessionId,
    })
    .from(attendanceRecords)
    .where(
      and(
        inArray(
          attendanceRecords.sessionId,
          sessions.map((s) => s.id),
        ),
        eq(attendanceRecords.status, "present"),
        isNotNull(attendanceRecords.memberId),
      ),
    );

  const presentBy = new Map<string, Set<string>>();
  for (const record of records) {
    if (!record.memberId) continue;
    const set = presentBy.get(record.memberId) ?? new Set<string>();
    set.add(record.sessionId);
    presentBy.set(record.memberId, set);
  }

  for (const [memberId, start] of starts) {
    const eligible = sessions.filter((s) => s.openedAt >= start);
    if (eligible.length === 0) continue;
    const present = eligible.filter((s) =>
      presentBy.get(memberId)?.has(s.id),
    ).length;
    rates.set(memberId, Math.round((present / eligible.length) * 100));
  }
  return rates;
}

async function lastPresentDates(): Promise<Map<string, Date>> {
  const rows = await db
    .select({
      memberId: attendanceRecords.memberId,
      last: max(attendanceRecords.checkedInAt),
    })
    .from(attendanceRecords)
    .where(
      and(
        eq(attendanceRecords.status, "present"),
        isNotNull(attendanceRecords.memberId),
      ),
    )
    .groupBy(attendanceRecords.memberId);

  const map = new Map<string, Date>();
  for (const row of rows)
    if (row.memberId && row.last) map.set(row.memberId, row.last);
  return map;
}

/** Full member list with contact details. Only call behind requireAccess("members"). */
export async function getMembers(): Promise<Member[]> {
  const rows = await db
    .select({ account: userTable, member: members })
    .from(members)
    .innerJoin(userTable, eq(userTable.id, members.userId))
    .orderBy(desc(members.createdAt));

  const starts = new Map(
    rows.map(({ member }) => [
      member.userId,
      member.approvedAt ?? member.createdAt,
    ]),
  );
  const [rates, lastSeen] = await Promise.all([
    attendanceRates(starts),
    lastPresentDates(),
  ]);

  return rows.map(({ account, member }) => {
    const { firstName, lastName } = splitName(member.fullName || account.name);
    const role = asRole(member.role);
    return {
      id: member.userId,
      firstName,
      lastName,
      email: account.email,
      phone: member.phone ?? undefined,
      imageUrl: account.image ?? undefined,
      role,
      requestedRole: role,
      status: asStatus(member.status),
      joinedAt: isoDay(member.createdAt) ?? "",
      approvedAt: member.approvedAt ? member.approvedAt.toISOString() : null,
      attendanceRate: rates.get(member.userId) ?? 0,
      lastAttended: isoDay(lastSeen.get(member.userId) ?? null),
    };
  });
}

/** Private staff notes grouped by member. Only call behind requireAccess("members"). */
export async function getMemberNotesByMember(): Promise<
  Record<string, MemberNote[]>
> {
  const rows = await db
    .select({
      note: memberNotes,
      authorName: userTable.name,
      authorEmail: userTable.email,
    })
    .from(memberNotes)
    .leftJoin(userTable, eq(memberNotes.authorId, userTable.id))
    .orderBy(desc(memberNotes.createdAt));

  const grouped: Record<string, MemberNote[]> = {};
  for (const { note, authorName, authorEmail } of rows) {
    const entry: MemberNote = {
      id: note.id,
      memberId: note.memberId,
      authorId: note.authorId,
      authorName: authorName ?? "Former staff member",
      authorEmail,
      kind: note.kind === "follow_up" ? "follow_up" : "general",
      sessionId: note.sessionId,
      body: note.body,
      createdAt: note.createdAt.toISOString(),
    };
    const list = grouped[note.memberId] ?? [];
    list.push(entry);
    grouped[note.memberId] = list;
  }
  return grouped;
}

export async function getPendingCount(): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(members)
    .where(eq(members.status, "pending"));
  return row?.n ?? 0;
}

/* ───────────────────────── Attendance ───────────────────────── */

export interface AttendanceSnapshot {
  /** Date of the most recent session. Null until the first session. */
  lastServiceDate: string | null;
  lastSessionId: string | null;
  lastSessionTitle: string | null;
  presentCount: number;
  previousCount: number;
  headcount: number | null;
  /** Approved members (approved before the session opened) with no present or excused record. */
  absent: Member[];
  trend: { week: string; present: number }[];
}

export async function getAttendanceSnapshot(): Promise<AttendanceSnapshot> {
  await closeExpiredSessions();

  const recent = await db
    .select()
    .from(attendanceSessions)
    .orderBy(
      desc(attendanceSessions.sessionDate),
      desc(attendanceSessions.openedAt),
    )
    .limit(8);

  const last = recent[0];
  if (!last) {
    return {
      lastServiceDate: null,
      lastSessionId: null,
      lastSessionTitle: null,
      presentCount: 0,
      previousCount: 0,
      headcount: null,
      absent: [],
      trend: [],
    };
  }

  const ids = recent.map((s) => s.id);
  const [counts, seenRows, settings, allMembers] = await Promise.all([
    db
      .select({ sessionId: attendanceRecords.sessionId, n: count() })
      .from(attendanceRecords)
      .where(
        and(
          inArray(attendanceRecords.sessionId, ids),
          eq(attendanceRecords.status, "present"),
        ),
      )
      .groupBy(attendanceRecords.sessionId),
    db
      .select({ memberId: attendanceRecords.memberId })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.sessionId, last.id),
          isNotNull(attendanceRecords.memberId),
        ),
      ),
    getAppSettings(),
    getMembers(),
  ]);

  const perSession = new Map(
    counts.map((row) => [row.sessionId, Number(row.n)]),
  );
  const seen = new Set(seenRows.map((row) => row.memberId));

  const absent = allMembers.filter(
    (m) =>
      m.status === "approved" &&
      !seen.has(m.id) &&
      (!settings.absencesFromApproval ||
        !m.approvedAt ||
        new Date(m.approvedAt) <= last.openedAt),
  );

  return {
    lastServiceDate: last.sessionDate,
    lastSessionId: last.id,
    lastSessionTitle: last.sourceTitle,
    presentCount: perSession.get(last.id) ?? 0,
    previousCount: recent[1]
      ? (perSession.get(recent[1].id) ?? 0)
      : (perSession.get(last.id) ?? 0),
    headcount: last.headcount,
    absent,
    trend: [...recent].reverse().map((s) => ({
      week: format(parseISO(s.sessionDate), "d MMM"),
      present: perSession.get(s.id) ?? 0,
    })),
  };
}

/** Who has checked in to a session. Names only, safe to show to ushers. */
export async function getSessionRoster(
  sessionId: string,
): Promise<SessionRosterEntry[]> {
  const [memberRows, visitorRows] = await Promise.all([
    db
      .select({
        id: attendanceRecords.id,
        name: members.fullName,
        status: attendanceRecords.status,
        method: attendanceRecords.method,
        at: attendanceRecords.checkedInAt,
      })
      .from(attendanceRecords)
      .innerJoin(members, eq(members.userId, attendanceRecords.memberId))
      .where(eq(attendanceRecords.sessionId, sessionId)),
    db
      .select({
        id: attendanceRecords.id,
        name: visitors.fullName,
        status: attendanceRecords.status,
        method: attendanceRecords.method,
        at: attendanceRecords.checkedInAt,
      })
      .from(attendanceRecords)
      .innerJoin(visitors, eq(visitors.id, attendanceRecords.visitorId))
      .where(eq(attendanceRecords.sessionId, sessionId)),
  ]);

  return [
    ...memberRows.map((row) => ({
      ...row,
      at: row.at.getTime(),
      isVisitor: false,
    })),
    ...visitorRows.map((row) => ({
      ...row,
      at: row.at.getTime(),
      isVisitor: true,
    })),
  ].sort((a, b) => b.at - a.at);
}

export interface MyAttendanceRecord {
  id: string;
  service: string;
  day: string;
  time: string;
  status: "present" | "excused";
  method: "scan" | "manual" | "ticket";
  scannedAt: number;
}

export async function getMyAttendance(userId: string) {
  const [rows, [profile]] = await Promise.all([
    db
      .select({ record: attendanceRecords, session: attendanceSessions })
      .from(attendanceRecords)
      .innerJoin(
        attendanceSessions,
        eq(attendanceSessions.id, attendanceRecords.sessionId),
      )
      .where(eq(attendanceRecords.memberId, userId))
      .orderBy(desc(attendanceRecords.checkedInAt))
      .limit(100),
    db
      .select({ approvedAt: members.approvedAt, createdAt: members.createdAt })
      .from(members)
      .where(eq(members.userId, userId))
      .limit(1),
  ]);

  const rates = profile
    ? await attendanceRates(
        new Map([[userId, profile.approvedAt ?? profile.createdAt]]),
      )
    : new Map<string, number>();

  const lastPresent = rows.find((row) => row.record.status === "present");
  const timeFormat = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    hour: "numeric",
    minute: "2-digit",
  });

  return {
    records: rows.map<MyAttendanceRecord>(({ record, session }) => ({
      id: record.id,
      service: session.sourceTitle,
      day: format(parseISO(session.sessionDate), "EEEE, d MMM"),
      time: timeFormat.format(record.checkedInAt),
      status: record.status,
      method: record.method,
      scannedAt: record.checkedInAt.getTime(),
    })),
    attendanceRate: rates.get(userId) ?? 0,
    lastAttended: isoDay(lastPresent?.record.checkedInAt ?? null),
  };
}

/* ───────────────────────── Supporters ───────────────────────── */

export async function getSupporters(type: SupporterType): Promise<Supporter[]> {
  const rows = await db
    .select({
      s: supporters,
      paid: sql<number>`coalesce(sum(${supporterPayments.amountKobo}), 0)::float8`,
    })
    .from(supporters)
    .leftJoin(
      supporterPayments,
      eq(supporterPayments.supporterId, supporters.id),
    )
    .where(eq(supporters.type, type))
    .groupBy(supporters.id)
    .orderBy(desc(supporters.createdAt));

  return rows.map(({ s, paid }) => ({
    id: s.id,
    type: s.type,
    name: s.fullName,
    email: s.email,
    phone: s.phone ?? undefined,
    plan: s.plan,
    projectTitle: s.projectTitle ?? undefined,
    referenceCode: s.referenceCode,
    status: s.status,
    intendedAmountKobo: s.intendedAmountKobo,
    totalPaidKobo: Number(paid),
    anonymous: s.anonymous,
    message: s.message ?? undefined,
    submittedAt: s.createdAt.toISOString(),
    supportingSince: s.supportingSince,
  }));
}

async function countByType(status: "pledged" | "confirmed") {
  const rows = await db
    .select({ type: supporters.type, n: count() })
    .from(supporters)
    .where(eq(supporters.status, status))
    .groupBy(supporters.type);

  const lookup = new Map(rows.map((row) => [row.type, Number(row.n)]));
  return {
    sponsors: lookup.get("sponsor") ?? 0,
    partners: lookup.get("partner") ?? 0,
  };
}

/** Pledges still waiting for an admin to check the bank. */
export const getNewSubmissionCounts = () => countByType("pledged");

/** Confirmed supporters only. These are the public home-page numbers. */
export const getTotalSubmissionCounts = () => countByType("confirmed");

export async function getImpactCounts() {
  // Live counts: compute per request instead of freezing them at build time.
  await connection();

  const [[row], supportersCount] = await Promise.all([
    db
      .select({ n: count() })
      .from(members)
      .where(eq(members.status, "approved")),
    getTotalSubmissionCounts(),
  ]);
  return { members: row?.n ?? 0, ...supportersCount };
}

/* ───────────────────────── Notifications ───────────────────────── */

export async function getMyNotifications(userId: string, limit = 20) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function getUnreadNotificationCount(
  userId: string,
): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        sql`${notifications.readAt} IS NULL`,
      ),
    );
  return row?.n ?? 0;
}

/* ───────────────────────── Audit Log ───────────────────────── */

export type AuditLogEntry = {
  id: string;
  actorId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  meta: Record<string, unknown> | null;
  createdAt: string;
};

export async function getAuditLog({
  limit = 20,
  offset = 0,
  search,
}: {
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<{ logs: AuditLogEntry[]; total: number }> {
  const term = search?.trim();
  const where = term
    ? or(
        ilike(auditLog.action, `%${term}%`),
        ilike(auditLog.targetType, `%${term}%`),
        ilike(auditLog.targetId, `%${term}%`),
        ilike(userTable.name, `%${term}%`),
        ilike(userTable.email, `%${term}%`),
      )
    : undefined;

  const [rows, [{ count }]] = await Promise.all([
    db
      .select({
        id: auditLog.id,
        actorId: auditLog.actorId,
        actorName: userTable.name,
        actorEmail: userTable.email,
        action: auditLog.action,
        targetType: auditLog.targetType,
        targetId: auditLog.targetId,
        meta: auditLog.meta,
        createdAt: auditLog.createdAt,
      })
      .from(auditLog)
      .leftJoin(userTable, eq(auditLog.actorId, userTable.id))
      .where(where)
      .orderBy(desc(auditLog.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<string>`count(*)` })
      .from(auditLog)
      .leftJoin(userTable, eq(auditLog.actorId, userTable.id))
      .where(where),
  ]);

  const logs: AuditLogEntry[] = rows.map((row) => ({
    ...row,
    meta: row.meta ?? null,
    createdAt: row.createdAt.toISOString(),
  }));

  return {
    logs,
    total: Number(count),
  };
}

/* ───────────────────────── Events (Neon) ───────────────────────── */

export async function getEvents(): Promise<Event[]> {
  const rows = await db.select().from(events).orderBy(events.startsAt);

  const registrations = await db
    .select({
      eventId: eventRegistrations.eventId,
      n: count(),
    })
    .from(eventRegistrations)
    .where(eq(eventRegistrations.status, "registered"))
    .groupBy(eventRegistrations.eventId);

  const countByEvent = new Map(
    registrations.map((r) => [r.eventId, Number(r.n)]),
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    expression: row.expression ?? null,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    venue: row.venue,
    location: row.location ?? null,
    registrationEnabled: row.registrationEnabled,
    registrationClosesAt: row.registrationClosesAt
      ? row.registrationClosesAt.toISOString()
      : null,
    capacity: row.capacity,
    about: row.about ?? null,
    bannerImage: row.bannerImage ?? null,
    featured: row.featured,
    isCancelled: row.isCancelled,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    registeredCount: countByEvent.get(row.id) ?? 0,
    capacityReached:
      row.capacity !== null
        ? (countByEvent.get(row.id) ?? 0) >= row.capacity
        : false,
  }));
}

export async function getEventById(id: string): Promise<Event | null> {
  const [row] = await db
    .select()
    .from(events)
    .where(eq(events.id, id))
    .limit(1);
  if (!row) return null;

  const [regCount] = await db
    .select({ n: count() })
    .from(eventRegistrations)
    .where(
      and(
        eq(eventRegistrations.eventId, row.id),
        eq(eventRegistrations.status, "registered"),
      ),
    );

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    expression: row.expression ?? null,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    venue: row.venue,
    location: row.location ?? null,
    registrationEnabled: row.registrationEnabled,
    registrationClosesAt: row.registrationClosesAt
      ? row.registrationClosesAt.toISOString()
      : null,
    capacity: row.capacity,
    about: row.about ?? null,
    bannerImage: row.bannerImage ?? null,
    featured: row.featured,
    isCancelled: row.isCancelled,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    registeredCount: Number(regCount?.n ?? 0),
    capacityReached:
      row.capacity !== null ? Number(regCount?.n ?? 0) >= row.capacity : false,
  };
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  const [row] = await db
    .select()
    .from(events)
    .where(eq(events.slug, slug))
    .limit(1);
  if (!row) return null;

  const [regCount] = await db
    .select({ n: count() })
    .from(eventRegistrations)
    .where(
      and(
        eq(eventRegistrations.eventId, row.id),
        eq(eventRegistrations.status, "registered"),
      ),
    );

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    expression: row.expression ?? null,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    venue: row.venue,
    location: row.location ?? null,
    registrationEnabled: row.registrationEnabled,
    registrationClosesAt: row.registrationClosesAt
      ? row.registrationClosesAt.toISOString()
      : null,
    capacity: row.capacity,
    about: row.about ?? null,
    bannerImage: row.bannerImage ?? null,
    featured: row.featured,
    isCancelled: row.isCancelled,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    registeredCount: Number(regCount?.n ?? 0),
    capacityReached:
      row.capacity !== null ? Number(regCount?.n ?? 0) >= row.capacity : false,
  };
}

/* ───────────────────────── Services (Neon) ───────────────────────── */

export async function getServices(): Promise<Service[]> {
  const rows = await db
    .select()
    .from(services)
    .orderBy(services.order, services.title);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    weekday: row.weekday,
    startTime: row.startTime,
    endTime: row.endTime,
    location: row.location ?? null,
    featured: row.featured,
    attendanceEnabled: row.attendanceEnabled,
    isActive: row.isActive,
    order: row.order,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const [row] = await db
    .select()
    .from(services)
    .where(eq(services.slug, slug))
    .limit(1);
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    weekday: row.weekday,
    startTime: row.startTime,
    endTime: row.endTime,
    location: row.location ?? null,
    featured: row.featured,
    attendanceEnabled: row.attendanceEnabled,
    isActive: row.isActive,
    order: row.order,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getServiceById(id: string): Promise<Service | null> {
  const [row] = await db
    .select()
    .from(services)
    .where(eq(services.id, id))
    .limit(1);
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    weekday: row.weekday,
    startTime: row.startTime,
    endTime: row.endTime,
    location: row.location ?? null,
    featured: row.featured,
    attendanceEnabled: row.attendanceEnabled,
    isActive: row.isActive,
    order: row.order,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

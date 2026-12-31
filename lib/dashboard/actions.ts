"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db } from "~/db";
import {
  appSettings,
  eventRegistrations,
  events,
  memberNotes,
  members,
  notifications,
  services,
  supporterPayments,
  supporters,
  user as userTable,
} from "~/db/schema";
import { rateLimitDb } from "~/lib/rate-limiter";
import { verifyTurnstileToken } from "~/lib/turnstile";
import { type EventInput, eventSchema } from "~/lib/validators/event";
import { memberNoteSchema } from "~/lib/validators/member-note";
import { type ServiceInput, serviceSchema } from "~/lib/validators/service";
import { supporterPledgeSchema } from "~/lib/validators/supporter";
import { sendEmail } from "../email";
import { requireAccess, requireAuth, requireSuperAdmin } from "./access";
import {
  type AppSettings,
  getAppSettings,
  getUnreadNotificationCount,
} from "./data";
import { PREVIEW_COOKIE } from "./preview";
import { makeReferenceCode } from "./reference";
import { ROLES } from "./roles";
import { audit, notifyRoles, notifyUsers } from "./side-effects";
import type {
  MemberNote,
  MemberStatus,
  Role,
  SupporterPlan,
  SupporterType,
} from "./types";

/* ─────────────────────────────────────────────────────────────
 * Profile
 * ───────────────────────────────────────────────────────────── */

export async function updateUserProfile(data: {
  name: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  location?: string;
  address?: string;
  birthday?: string;
}) {
  const viewer = await requireAuth();

  const name =
    data.name.trim() ||
    [data.firstName, data.lastName].filter(Boolean).join(" ").trim() ||
    viewer.fullName;

  await db
    .update(userTable)
    .set({ name, updatedAt: new Date() })
    .where(eq(userTable.id, viewer.id));
  await db
    .update(members)
    .set({
      fullName: name,
      phone: data.phone?.trim() || null,
      location: data.location?.trim() || null,
      address: data.address?.trim() || null,
      birthday: data.birthday?.trim() || null,
    })
    .where(eq(members.userId, viewer.id));

  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/settings");
  return { success: true };
}

/** Call after sign-up succeeds to save the phone number and the privacy consent. */
export async function completeRegistration(data: {
  phone?: string;
  consent: boolean;
}) {
  const viewer = await requireAuth();
  if (!data.consent)
    throw new Error("Please accept the privacy notice to continue.");

  await db
    .update(members)
    .set({ phone: data.phone?.trim() || null, privacyConsentAt: new Date() })
    .where(eq(members.userId, viewer.id));

  revalidatePath("/dashboard", "layout");
  return { success: true };
}

/* ─────────────────────────────────────────────────────────────
 * Members (super admin only)
 * ───────────────────────────────────────────────────────────── */

async function findMemberByEmail(email: string) {
  const [target] = await db
    .select({ id: userTable.id, role: members.role, status: members.status })
    .from(userTable)
    .innerJoin(members, eq(members.userId, userTable.id))
    .where(eq(userTable.email, email.toLowerCase()))
    .limit(1);
  return target ?? null;
}

type ActionResult = { ok: true } | { ok: false; error: string };

async function updateMember(
  email: string,
  change: { role?: Role; status?: MemberStatus; statusReason?: string | null },
): Promise<ActionResult> {
  const viewer = await requireSuperAdmin();
  const key = email.toLowerCase();

  if (key === viewer.email.toLowerCase()) {
    const demoting = change.role !== undefined && change.role !== "super_admin";
    const suspending =
      change.status !== undefined && change.status !== "approved";
    if (demoting || suspending) {
      return {
        ok: false,
        error:
          "You can't demote or suspend your own account. Use “View as” to preview other roles.",
      };
    }
  }

  const target = await findMemberByEmail(key);
  if (!target) {
    return { ok: false, error: "That member no longer exists." };
  }

  const approving =
    change.status === "approved" && target.status !== "approved";

  await db
    .update(members)
    .set({
      ...change,
      ...(approving ? { approvedAt: new Date(), approvedBy: viewer.id } : {}),
    })
    .where(eq(members.userId, target.id));

  await audit({
    actorId: viewer.id,
    action:
      change.role && change.role !== target.role
        ? "member.role_changed"
        : "member.updated",
    targetType: "member",
    targetId: target.id,
    meta: {
      before: { role: target.role, status: target.status },
      after: {
        role: change.role ?? target.role,
        status: change.status ?? target.status,
      },
    },
  });

  if (approving) {
    await notifyUsers([target.id], {
      type: "approval",
      title: "You're approved",
      body: "Welcome to the family. You can now check in at services.",
      href: "/dashboard",
    });

    await sendEmail({
      to: email,
      template: "member-approval",
      subject: "You're approved — welcome to the family",
      html: `<p>Hello,</p><p>Your registration has been approved. You can now check in at services.</p><p><a href="${process.env.BETTER_AUTH_URL ?? "http://localhost:3000"}/dashboard">Go to Dashboard</a></p>`,
      relatedType: "member",
      relatedId: target.id,
    });
  }

  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function setMemberRole(
  email: string,
  role: Role,
): Promise<ActionResult> {
  if (!ROLES.includes(role)) return { ok: false, error: "Unknown role." };
  return updateMember(email, { role });
}

export async function approveMember(
  email: string,
  role: Role,
): Promise<ActionResult> {
  if (!ROLES.includes(role)) return { ok: false, error: "Unknown role." };
  return updateMember(email, { role, status: "approved", statusReason: null });
}

export async function setMemberStatus(
  email: string,
  status: MemberStatus,
): Promise<ActionResult> {
  return updateMember(email, { status });
}

export async function rejectMember(
  email: string,
  reason?: string,
): Promise<ActionResult> {
  return updateMember(email, {
    status: "rejected",
    statusReason: reason?.trim() || null,
  });
}

/* ─────────────────────────────────────────────────────────────
 * Private staff notes (admins and super admins)
 * ───────────────────────────────────────────────────────────── */

export type AddMemberNoteResult =
  | { ok: true; note: MemberNote }
  | { ok: false; error: string };

/** Adds a private staff note. Admins and super admins only; never visible to attendees. */
export async function addMemberNote(input: {
  memberId: string;
  kind: string;
  body: string;
  sessionId?: string | null;
}): Promise<AddMemberNoteResult> {
  const viewer = await requireAccess("members");
  if (viewer.baseRole !== "admin" && viewer.baseRole !== "super_admin") {
    return { ok: false, error: "Only admins can add member notes." };
  }

  const parsed = memberNoteSchema.safeParse({
    memberId: input.memberId,
    kind: input.kind,
    body: input.body,
    sessionId: input.sessionId || undefined,
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the note.",
    };
  }

  const { memberId, kind, body, sessionId } = parsed.data;
  const [member] = await db
    .select({ userId: members.userId })
    .from(members)
    .where(eq(members.userId, memberId))
    .limit(1);
  if (!member) {
    return { ok: false, error: "That member no longer exists." };
  }

  const [note] = await db
    .insert(memberNotes)
    .values({
      memberId,
      authorId: viewer.id,
      kind,
      sessionId: sessionId ?? null,
      body,
    })
    .returning();
  if (!note) {
    return { ok: false, error: "Could not save the note. Please try again." };
  }

  await audit({
    actorId: viewer.id,
    action: "member.note_added",
    targetType: "member",
    targetId: memberId,
    meta: { noteId: note.id, kind: note.kind },
  });
  revalidatePath("/dashboard/members");

  return {
    ok: true,
    note: {
      id: note.id,
      memberId: note.memberId,
      authorId: note.authorId,
      authorName: viewer.fullName,
      authorEmail: viewer.email,
      kind: note.kind === "follow_up" ? "follow_up" : "general",
      sessionId: note.sessionId,
      body: note.body,
      createdAt: note.createdAt.toISOString(),
    },
  };
}

/** Deletes an account entirely (their check-ins and notes go with them). */
export async function removeMember(email: string): Promise<ActionResult> {
  const viewer = await requireSuperAdmin();
  const key = email.toLowerCase();

  if (key === viewer.email.toLowerCase()) {
    throw new Error("You can't remove your own account here.");
  }

  const target = await findMemberByEmail(key);
  if (target?.role === "super_admin") {
    throw new Error("Super admins can't be removed from the dashboard.");
  }

  await db.delete(userTable).where(eq(userTable.email, key));
  await audit({
    actorId: viewer.id,
    action: "member.removed",
    targetType: "member",
    targetId: target?.id,
  });
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

/* ─────────────────────────────────────────────────────────────
 * "View as" preview (cookie only, never touches the database)
 * ───────────────────────────────────────────────────────────── */

export async function setPreviewRole(role: Role) {
  const viewer = await requireSuperAdmin();
  if (!ROLES.includes(role)) throw new Error("Unknown role.");

  const store = await cookies();
  if (role === viewer.baseRole) {
    store.delete(PREVIEW_COOKIE);
  } else {
    store.set(PREVIEW_COOKIE, role, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
  }

  revalidatePath("/dashboard", "layout");
}

/* ─────────────────────────────────────────────────────────────
 * Supporters (sponsors and partners). The site takes no payments:
 * an admin records money after checking the bank.
 * ───────────────────────────────────────────────────────────── */

function revalidateSupporters() {
  revalidatePath("/dashboard/sponsors");
  revalidatePath("/dashboard/partners");
  revalidatePath("/"); // public counters
}

/** Records the first (or any later) payment. The first one confirms the pledge. */
export async function confirmSupporter(input: {
  id: string;
  amountKobo: number;
  paidAt?: string;
  bankReference?: string;
  note?: string;
}) {
  const [row] = await db
    .select()
    .from(supporters)
    .where(eq(supporters.id, input.id))
    .limit(1);
  if (!row) throw new Error("That pledge no longer exists.");

  const viewer = await requireAccess(
    row.type === "partner" ? "partners" : "sponsors",
  );

  if (!Number.isInteger(input.amountKobo) || input.amountKobo <= 0) {
    throw new Error("Enter the amount received, in kobo.");
  }
  if (row.status === "declined" || row.status === "cancelled") {
    throw new Error("Reopen this pledge before recording a payment.");
  }

  // Payment first: if the status update fails, nothing is counted without money behind it.
  await db.insert(supporterPayments).values({
    supporterId: row.id,
    amountKobo: input.amountKobo,
    paidAt: input.paidAt ? new Date(input.paidAt) : new Date(),
    bankReference: input.bankReference?.trim() || null,
    note: input.note?.trim() || null,
    recordedBy: viewer.id,
  });

  if (row.status !== "confirmed") {
    await db
      .update(supporters)
      .set({
        status: "confirmed",
        confirmedAt: new Date(),
        confirmedBy: viewer.id,
      })
      .where(eq(supporters.id, row.id));
  }

  await audit({
    actorId: viewer.id,
    action: "supporter.payment_recorded",
    targetType: "supporter",
    targetId: row.id,
    meta: { amountKobo: input.amountKobo, first: row.status !== "confirmed" },
  });

  await sendEmail({
    to: row.email,
    template: "supporter-payment",
    subject: "Thank you for your support",
    html: `<p>Hello ${row.fullName},</p><p>Thank you for your payment of ₦${(input.amountKobo / 100).toLocaleString()}. Your pledge has been confirmed.</p>`,
    relatedType: "supporter",
    relatedId: row.id,
  });

  revalidateSupporters();
  return { success: true };
}

/* ─────────────────────────────────────────────────────────────
 * Events (Neon). Super admin only.
 * ───────────────────────────────────────────────────────────── */

function revalidateEvents() {
  revalidatePath("/dashboard/events");
  revalidatePath("/");
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 96);
}

/** Create a new event. Super admin only. */
export async function createEvent(input: EventInput) {
  const viewer = await requireSuperAdmin();

  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid event data.");
  }
  const data = parsed.data;

  if (new Date(data.endsAt) < new Date(data.startsAt)) {
    throw new Error("End time must be after or equal to the start time.");
  }

  const baseSlug = data.slug?.trim() || slugify(data.title);
  let slug = baseSlug;
  for (let suffix = 2; suffix <= 20; suffix++) {
    const [existing] = await db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.slug, slug))
      .limit(1);
    if (!existing) break;
    slug = `${baseSlug.slice(0, 90)}-${suffix}`;
  }

  const [row] = await db
    .insert(events)
    .values({
      title: data.title,
      slug,
      summary: data.summary,
      expression: data.expression || null,
      startsAt: new Date(data.startsAt),
      endsAt: new Date(data.endsAt),
      venue: data.venue,
      location: data.location ?? null,
      registrationEnabled: data.registrationEnabled ?? false,
      registrationClosesAt: data.registrationClosesAt
        ? new Date(data.registrationClosesAt)
        : null,
      capacity: data.capacity ?? null,
      about: data.about ?? null,
      bannerImage: data.bannerImage ?? null,
      featured: data.featured ?? false,
      isCancelled: data.isCancelled ?? false,
    })
    .returning();

  await audit({
    actorId: viewer.id,
    action: "event.created",
    targetType: "event",
    targetId: row.id,
    meta: { title: row.title, slug: row.slug },
  });
  revalidateEvents();
  return { success: true, id: row.id };
}

/** Update an existing event. Super admin only. */
export async function updateEvent(id: string, input: Partial<EventInput>) {
  const viewer = await requireSuperAdmin();

  const parsed = eventSchema.partial().safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid event data.");
  }
  const data = parsed.data;

  const [existing] = await db
    .select()
    .from(events)
    .where(eq(events.id, id))
    .limit(1);
  if (!existing) {
    throw new Error("That event no longer exists.");
  }

  if (data.startsAt && data.endsAt) {
    if (new Date(data.endsAt) < new Date(data.startsAt)) {
      throw new Error("End time must be after or equal to the start time.");
    }
  } else if (data.startsAt && !data.endsAt) {
    if (new Date(data.startsAt) > existing.endsAt) {
      throw new Error("End time must be after or equal to the start time.");
    }
  } else if (!data.startsAt && data.endsAt) {
    if (new Date(data.endsAt) < existing.startsAt) {
      throw new Error("End time must be after or equal to the start time.");
    }
  }

  if (data.slug && data.slug !== existing.slug) {
    const [collision] = await db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.slug, data.slug))
      .limit(1);
    if (collision) {
      throw new Error("An event with this slug already exists.");
    }
  }

  await db
    .update(events)
    .set({
      ...(data.title !== undefined && { title: data.title }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.summary !== undefined && { summary: data.summary }),
      ...(data.expression !== undefined && {
        expression: data.expression || null,
      }),
      ...(data.startsAt !== undefined && { startsAt: new Date(data.startsAt) }),
      ...(data.endsAt !== undefined && { endsAt: new Date(data.endsAt) }),
      ...(data.venue !== undefined && { venue: data.venue }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.registrationEnabled !== undefined && {
        registrationEnabled: data.registrationEnabled,
      }),
      ...(data.registrationClosesAt !== undefined && {
        registrationClosesAt: data.registrationClosesAt
          ? new Date(data.registrationClosesAt)
          : null,
      }),
      ...(data.capacity !== undefined && { capacity: data.capacity }),
      ...(data.about !== undefined && { about: data.about }),
      ...(data.bannerImage !== undefined && { bannerImage: data.bannerImage }),
      ...(data.featured !== undefined && { featured: data.featured }),
      ...(data.isCancelled !== undefined && { isCancelled: data.isCancelled }),
    })
    .where(eq(events.id, id));

  await audit({
    actorId: viewer.id,
    action: "event.updated",
    targetType: "event",
    targetId: id,
    meta: { keys: Object.keys(data) },
  });
  revalidateEvents();
  return { success: true };
}

/** Delete an event. Super admin only. Blocks if registrations exist. */
export async function deleteEvent(id: string) {
  const viewer = await requireSuperAdmin();

  const [existing] = await db
    .select({ id: events.id, title: events.title })
    .from(events)
    .where(eq(events.id, id))
    .limit(1);
  if (!existing) {
    throw new Error("That event no longer exists.");
  }

  const [regCount] = await db
    .select({ n: count() })
    .from(eventRegistrations)
    .where(eq(eventRegistrations.eventId, id));
  if (Number(regCount?.n ?? 0) > 0) {
    throw new Error(
      "Cannot delete an event that has registrations. Cancel or move registrations first.",
    );
  }

  await db.delete(events).where(eq(events.id, id));

  await audit({
    actorId: viewer.id,
    action: "event.deleted",
    targetType: "event",
    targetId: id,
    meta: { title: existing.title },
  });
  revalidateEvents();
  return { success: true };
}

/* ─────────────────────────────────────────────────────────────
 * Services (Neon). Super admin only.
 * ───────────────────────────────────────────────────────────── */

function revalidateServices() {
  revalidatePath("/dashboard/services");
  revalidatePath("/"); // public counters
}

function slugifyService(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 96);
}

/** Create a new service. Super admin only. */
export async function createService(input: ServiceInput) {
  const viewer = await requireSuperAdmin();

  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid service data.");
  }
  const data = parsed.data;

  if (data.endTime <= data.startTime) {
    throw new Error("End time must be after the start time.");
  }

  const slug = data.slug || slugifyService(data.title);

  const [existing] = await db
    .select({ id: services.id })
    .from(services)
    .where(eq(services.slug, slug))
    .limit(1);
  if (existing) {
    throw new Error("A service with this slug already exists.");
  }

  const [row] = await db
    .insert(services)
    .values({
      title: data.title,
      slug,
      description: data.description ?? null,
      weekday: data.weekday,
      startTime: data.startTime,
      endTime: data.endTime,
      location: data.location ?? null,
      featured: data.featured ?? false,
      attendanceEnabled: data.attendanceEnabled ?? true,
      isActive: data.isActive ?? true,
      order: data.order ?? 1,
    })
    .returning();

  await audit({
    actorId: viewer.id,
    action: "service.created",
    targetType: "service",
    targetId: row.id,
    meta: { title: row.title, slug: row.slug },
  });
  revalidateServices();
  return { success: true, id: row.id };
}

/** Update an existing service. Super admin only. */
export async function updateService(id: string, input: Partial<ServiceInput>) {
  const viewer = await requireSuperAdmin();

  const parsed = serviceSchema.partial().safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid service data.");
  }
  const data = parsed.data;

  const [existing] = await db
    .select()
    .from(services)
    .where(eq(services.id, id))
    .limit(1);
  if (!existing) {
    throw new Error("That service no longer exists.");
  }

  if (data.startTime && data.endTime && data.endTime <= data.startTime) {
    throw new Error("End time must be after the start time.");
  }

  if (data.slug && data.slug !== existing.slug) {
    const [collision] = await db
      .select({ id: services.id })
      .from(services)
      .where(eq(services.slug, data.slug))
      .limit(1);
    if (collision) {
      throw new Error("A service with this slug already exists.");
    }
  }

  await db
    .update(services)
    .set({
      ...(data.title !== undefined && { title: data.title }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.weekday !== undefined && { weekday: data.weekday }),
      ...(data.startTime !== undefined && { startTime: data.startTime }),
      ...(data.endTime !== undefined && { endTime: data.endTime }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.featured !== undefined && { featured: data.featured }),
      ...(data.attendanceEnabled !== undefined && {
        attendanceEnabled: data.attendanceEnabled,
      }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
      ...(data.order !== undefined && { order: data.order }),
    })
    .where(eq(services.id, id));

  await audit({
    actorId: viewer.id,
    action: "service.updated",
    targetType: "service",
    targetId: id,
    meta: { keys: Object.keys(data) },
  });
  revalidateServices();
  return { success: true };
}

/** Delete a service. Super admin only. */
export async function deleteService(id: string) {
  const viewer = await requireSuperAdmin();

  const [existing] = await db
    .select({ id: services.id, title: services.title })
    .from(services)
    .where(eq(services.id, id))
    .limit(1);
  if (!existing) {
    throw new Error("That service no longer exists.");
  }

  await db.delete(services).where(eq(services.id, id));

  await audit({
    actorId: viewer.id,
    action: "service.deleted",
    targetType: "service",
    targetId: id,
    meta: { title: existing.title },
  });
  revalidateServices();
  return { success: true };
}

/** Mark an event registration as present via QR scan (separate from attendance). */
export async function markEventRegistrationCheckedIn(input: {
  ticketCode: string;
  eventId: string;
  method?: "scan" | "manual";
}) {
  const viewer = await requireAccess("events");

  const [registration] = await db
    .select()
    .from(eventRegistrations)
    .where(eq(eventRegistrations.ticketCode, input.ticketCode))
    .limit(1);
  if (!registration) {
    throw new Error("Invalid ticket code.");
  }
  if (registration.eventId !== input.eventId) {
    throw new Error("Ticket code does not belong to this event.");
  }
  if (registration.checkedInAt) {
    throw new Error("Already checked in.");
  }

  await db
    .update(eventRegistrations)
    .set({
      checkedInAt: new Date(),
      checkInMethod: input.method ?? "scan",
      checkedInBy: viewer.id,
    })
    .where(eq(eventRegistrations.id, registration.id));

  await audit({
    actorId: viewer.id,
    action: "event.registration_checked_in",
    targetType: "event_registration",
    targetId: registration.id,
    meta: { ticketCode: input.ticketCode, eventId: input.eventId },
  });
  revalidateEvents();
  return { success: true };
}

/* ─────────────────────────────────────────────────────────────
 * Settings (super admin only) and notifications
 * ───────────────────────────────────────────────────────────── */
export async function setSupporterStatus(
  id: string,
  status: "pledged" | "declined" | "cancelled",
  reason?: string,
) {
  const [row] = await db
    .select({ type: supporters.type })
    .from(supporters)
    .where(eq(supporters.id, id))
    .limit(1);
  if (!row) throw new Error("That pledge no longer exists.");

  const viewer = await requireAccess(
    row.type === "partner" ? "partners" : "sponsors",
  );

  await db
    .update(supporters)
    .set({
      status,
      declinedReason: status === "declined" ? reason?.trim() || null : null,
    })
    .where(eq(supporters.id, id));

  await audit({
    actorId: viewer.id,
    action: `supporter.${status}`,
    targetType: "supporter",
    targetId: id,
  });
  revalidateSupporters();
  return { success: true };
}

/** Backfills someone who already supports the church, so the public counters are honest at launch. */
export async function addExistingSupporter(input: {
  type: SupporterType;
  fullName: string;
  email: string;
  phone?: string;
  plan: SupporterPlan;
  projectId?: string;
  projectTitle?: string;
  amountKobo?: number;
  supportingSince?: string;
}) {
  const viewer = await requireAccess(
    input.type === "partner" ? "partners" : "sponsors",
  );

  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  if (!fullName || !email) throw new Error("Name and email are required.");
  if (input.type === "sponsor" && !input.projectId) {
    throw new Error("Choose the project this sponsor supports.");
  }

  const settings = await getAppSettings();

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const [row] = await db
        .insert(supporters)
        .values({
          type: input.type,
          projectId: input.projectId ?? null,
          projectTitle: input.projectTitle ?? null,
          fullName,
          email,
          phone: input.phone?.trim() || null,
          plan: input.plan,
          referenceCode: makeReferenceCode(
            settings.referencePrefix,
            input.type,
          ),
          status: "confirmed",
          source: "admin",
          supportingSince: input.supportingSince || null,
          confirmedAt: new Date(),
          confirmedBy: viewer.id,
        })
        .returning({ id: supporters.id });

      if (row && input.amountKobo && input.amountKobo > 0) {
        await db.insert(supporterPayments).values({
          supporterId: row.id,
          amountKobo: input.amountKobo,
          paidAt: new Date(),
          recordedBy: viewer.id,
          note: "Added by an admin",
        });
      }

      await audit({
        actorId: viewer.id,
        action: "supporter.added",
        targetType: "supporter",
        targetId: row?.id,
      });
      revalidateSupporters();
      return { success: true };
    } catch (err) {
      // Retry only when the random reference code collided.
      if (attempt === 2 || !String(err).includes("reference_code")) throw err;
    }
  }
}

/** Public-facing pledge creation from the website (no authentication required). */
export async function createSupporterPledge(input: {
  type: "partner" | "sponsor";
  fullName: string;
  email: string;
  phone?: string;
  plan?: string;
  projectId?: string;
  projectTitle?: string;
  notes?: string;
  company?: string;
  consent?: boolean;
  turnstileToken?: string;
}) {
  // Honeypot: bots fill hidden company field.
  if (input.company && input.company.trim().length > 0) {
    throw new Error("Submission rejected.");
  }

  const turnstile = await verifyTurnstileToken(input.turnstileToken);
  if (!turnstile.success) {
    throw new Error(turnstile.error ?? "Security check failed.");
  }

  const parsed = supporterPledgeSchema.safeParse({
    ...input,
    consent: input.consent ?? false,
  });
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Please check the form fields.",
    );
  }

  const fullName = parsed.data.fullName;
  const email = parsed.data.email.toLowerCase();
  if (parsed.data.type === "sponsor" && !parsed.data.projectId) {
    throw new Error("Choose the project this sponsor supports.");
  }

  const rl = await rateLimitDb(`pledge:${email}`, {
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (!rl.allowed) {
    throw new Error("Too many pledge requests. Please try again later.");
  }

  const settings = await getAppSettings();

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const [row] = await db
        .insert(supporters)
        .values({
          type: parsed.data.type,
          projectId: parsed.data.projectId ?? null,
          projectTitle: parsed.data.projectTitle ?? null,
          fullName,
          email,
          phone: parsed.data.phone?.trim() || null,
          plan: (parsed.data.plan as SupporterPlan) ?? "monthly",
          referenceCode: makeReferenceCode(
            settings.referencePrefix,
            parsed.data.type,
          ),
          status: "pledged",
          source: "web",
          supportingSince: null,
          consentAt: new Date(),
        })
        .returning({
          id: supporters.id,
          referenceCode: supporters.referenceCode,
        });

      if (!row) throw new Error("Could not create the pledge.");

      await audit({
        actorId: null,
        action: "supporter.pledged",
        targetType: "supporter",
        targetId: row.id,
      });

      // --- Notify admins (in-app + email) -----------------------------------

      await notifyRoles(["super_admin", "admin"], {
        type: "pledge",
        title: "New pledge received",
        body: `${fullName} (${
          input.type
        }) pledged ${input.projectTitle ? `for "${input.projectTitle}"` : ""}. Reference: ${row.referenceCode}`,
        href:
          input.type === "partner"
            ? "/dashboard/partners"
            : "/dashboard/sponsors",
      });

      const notifyEmails = (settings.notifyEmails ?? []).filter(Boolean);
      const pledgeTypeLabel =
        input.type === "sponsor" ? "Sponsorship" : "Partnership";
      for (const notifyEmail of notifyEmails) {
        try {
          await sendEmail({
            to: notifyEmail,
            template: "new-pledge",
            subject: `New ${pledgeTypeLabel} pledge — ${row.referenceCode}`,
            html: `
              <p>A new <strong>${pledgeTypeLabel.toLowerCase()}</strong> pledge has been received.</p>
              <p><strong>Name:</strong> ${fullName}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Phone:</strong> ${input.phone || "—"}</p>
              <p><strong>Type:</strong> ${input.type}</p>
              <p><strong>Project:</strong> ${input.projectTitle || "—"}</p>
              <p><strong>Plan:</strong> ${(input.plan as SupporterPlan) ?? "monthly"}</p>
              <p><strong>Reference code:</strong> ${row.referenceCode}</p>
              <p><strong>Notes:</strong> ${input.notes || "—"}</p>
            `,
            relatedType: "supporter",
            relatedId: row.id,
          });
        } catch {
          // Email failure must not block the pledge creation.
        }
      }

      // --- Follow-up email to the supporter (bank details + instructions) ---

      try {
        await sendEmail({
          to: email,
          template: "pledge-followup",
          subject: `Thank you for your ${pledgeTypeLabel.toLowerCase()} pledge — next steps`,
          html: `
            <p>Hello ${fullName},</p>
            <p>Thank you for your ${pledgeTypeLabel.toLowerCase()} pledge.</p>
            <p>Your reference code is <strong>${row.referenceCode}</strong> — please use this as the <strong>remark</strong> when you make your payment.</p>
            <p><strong>Bank details:</strong></p>
            <ul>
              <li>Bank: ${settings.bankName || "—"}</li>
              <li>Account name: ${settings.bankAccountName || "—"}</li>
              <li>Account number: ${settings.bankAccountNumber || "—"}</li>
            </ul>
            <p><strong>What to do next:</strong></p>
            <ul>
              <li>Make your payment to the account above using <strong>${row.referenceCode}</strong> as the remark.</li>
              <li>Send your payment receipt/screenshot to our WhatsApp contact, or call the number linked to your account.</li>
            </ul>
            <p>Once we verify your payment, your pledge will be confirmed. If you have any questions, please reach out.</p>
          `,
          relatedType: "supporter",
          relatedId: row.id,
        });
      } catch {
        // Email failure must not block the pledge creation.
      }

      revalidateSupporters();
      return { success: true, referenceCode: row.referenceCode };
    } catch (err) {
      if (attempt === 2 || !String(err).includes("reference_code")) throw err;
    }
  }
}

/* ─────────────────────────────────────────────────────────────
 * Settings (super admin only) and notifications
 * ───────────────────────────────────────────────────────────── */

export type AppSettingsPatch = Partial<
  Omit<AppSettings, "id" | "updatedAt" | "updatedBy">
>;

export async function updateAppSettings(patch: AppSettingsPatch) {
  const viewer = await requireSuperAdmin();
  const next: AppSettingsPatch = { ...patch };

  if (
    next.qrRefreshSeconds !== undefined &&
    ![15, 30, 60, 120].includes(next.qrRefreshSeconds)
  ) {
    throw new Error("QR refresh must be 15, 30, 60 or 120 seconds.");
  }
  if (next.autoCloseAfterHours !== undefined && next.autoCloseAfterHours < 1) {
    throw new Error("Sessions must stay open for at least one hour.");
  }
  if (next.notifyEmails) {
    next.notifyEmails = [
      ...new Set(
        next.notifyEmails
          .map((value) => value.trim().toLowerCase())
          .filter((value) => /^\S+@\S+\.\S+$/.test(value)),
      ),
    ];
  }

  await getAppSettings(); // makes sure the row exists
  await db
    .update(appSettings)
    .set({ ...next, updatedBy: viewer.id })
    .where(eq(appSettings.id, 1));

  // Log which settings changed, never their values (bank details are sensitive).
  await audit({
    actorId: viewer.id,
    action: "settings.updated",
    targetType: "app_settings",
    meta: { keys: Object.keys(next) },
  });

  revalidatePath("/dashboard/settings");
  return { success: true };
}

/** Returns the unread notification count for the signed-in user. */
export async function getUnreadNotificationCountAction(): Promise<number> {
  const viewer = await requireAuth();
  return getUnreadNotificationCount(viewer.id);
}

/** Marks the given notifications (or all of the viewer's) as read. */
export async function markNotificationsRead(ids?: string[]) {
  const viewer = await requireAuth();
  const rows = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(and(eq(notifications.userId, viewer.id)));

  const wanted = new Set(ids ?? rows.map((row) => row.id));
  for (const row of rows) {
    if (!wanted.has(row.id)) continue;
    await db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(eq(notifications.id, row.id), eq(notifications.userId, viewer.id)),
      );
  }

  revalidatePath("/dashboard", "layout");
}

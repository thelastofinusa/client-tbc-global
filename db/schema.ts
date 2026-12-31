import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

// Money is integer kobo everywhere (1 NGN = 100 kobo), as bigint in "number" mode so large project totals fit.
// No relative/alias imports here: scripts/seed.ts runs this file with plain Node.
// Content (services, events, expressions, projects, site copy) lives in Sanity. Rows here point at Sanity by
// `_id` and keep a title snapshot so history still reads correctly if the content is renamed.

const id = () => uuid("id").primaryKey().defaultRandom();
const tstz = (name: string) => timestamp(name, { withTimezone: true });
const createdAt = () => tstz("created_at").notNull().defaultNow();
const updatedAt = () =>
  tstz("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
const kobo = (name: string) => bigint(name, { mode: "number" });

// ───────────────────────── Better Auth tables ─────────────────────────
// These replace the old Neon Auth `authUsers` block. Ids are text (not uuid).
// `session`, `account` and `verification` are consumed by better-auth's drizzle adapter.

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ───────────────────────── Enums ─────────────────────────

export const memberRole = pgEnum("member_role", [
  "super_admin",
  "admin",
  "usher",
  "media",
  "attendee",
]);
export const memberStatus = pgEnum("member_status", [
  "pending",
  "approved",
  "rejected",
  "suspended",
]);
export const gatheringType = pgEnum("gathering_type", [
  "service",
  "event",
  "expression",
]);
export const sessionStatus = pgEnum("session_status", ["open", "closed"]);
export const attendanceMethod = pgEnum("attendance_method", [
  "scan",
  "manual",
  "ticket",
]);
export const attendanceStatus = pgEnum("attendance_status", [
  "present",
  "excused",
]);
export const visitorStatus = pgEnum("visitor_status", [
  "new",
  "contacted",
  "joined",
  "not_interested",
]);
export const noteKind = pgEnum("note_kind", ["general", "follow_up"]);
export const registrationStatus = pgEnum("registration_status", [
  "registered",
  "waitlisted",
  "cancelled",
]);
export const supporterType = pgEnum("supporter_type", ["partner", "sponsor"]);
export const supporterPlan = pgEnum("supporter_plan", [
  "weekly",
  "monthly",
  "one_time",
]);
export const supporterStatus = pgEnum("supporter_status", [
  "pledged",
  "confirmed",
  "declined",
  "cancelled",
]);
export const supporterSource = pgEnum("supporter_source", ["web", "admin"]);
export const deliveryStatus = pgEnum("delivery_status", ["sent", "failed"]);
export const notificationType = pgEnum("notification_type", [
  "registration",
  "approval",
  "pledge",
  "payment_confirmed",
  "event_registration",
  "absentee",
  "system",
]);

// ───────────────────────── People ─────────────────────────

// One row per person who registered. Created by ensureMember() on first authenticated request. An email listed in
// SUPER_ADMIN_EMAILS is created as super_admin + approved; everyone else starts as attendee + pending.
export const members = pgTable(
  "members",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    phone: text("phone"),
    birthday: text("birthday"),
    location: text("location"),
    address: text("address"),
    role: memberRole("role").notNull().default("attendee"),
    status: memberStatus("status").notNull().default("pending"),
    statusReason: text("status_reason"),
    approvedAt: tstz("approved_at"),
    approvedBy: text("approved_by").references(() => user.id, {
      onDelete: "set null",
    }),
    privacyConsentAt: tstz("privacy_consent_at").notNull().defaultNow(),
    emailReminders: boolean("email_reminders").notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("members_role_idx").on(t.role),
    index("members_status_idx").on(t.status),
  ],
);

// Private staff notes about a member (admin and super admin only). kind "follow_up" is a pastoral follow-up entry.
export const memberNotes = pgTable(
  "member_notes",
  {
    id: id(),
    memberId: text("member_id")
      .notNull()
      .references(() => members.userId, { onDelete: "cascade" }),
    authorId: text("author_id").references(() => user.id, {
      onDelete: "set null",
    }),
    kind: noteKind("kind").notNull().default("general"),
    sessionId: uuid("session_id").references(() => attendanceSessions.id, {
      onDelete: "set null",
    }),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("member_notes_member_idx").on(t.memberId, t.createdAt)],
);

// First-timers and guests added by ushers (or created from an event ticket check-in). Not members.
export const visitors = pgTable(
  "visitors",
  {
    id: id(),
    fullName: text("full_name").notNull(),
    phone: text("phone"),
    email: text("email"),
    status: visitorStatus("status").notNull().default("new"),
    note: text("note"),
    firstSessionId: uuid("first_session_id").references(
      () => attendanceSessions.id,
      {
        onDelete: "set null",
      },
    ),
    addedBy: text("added_by").references(() => user.id, {
      onDelete: "set null",
    }),
    convertedMemberId: text("converted_member_id").references(
      () => members.userId,
      {
        onDelete: "set null",
      },
    ),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("visitors_status_idx").on(t.status)],
);

// ───────────────────────── Attendance ─────────────────────────

// A session = one gathering on one date. sourceId is the Sanity _id of the service, event or expression.
// tokenSalt is mixed into the signed QR token (HMAC with ATTENDANCE_QR_SECRET) so tokens are per session.
// Sessions auto-close lazily: any read after autoCloseAt closes them. Only one session per gathering per day.
export const attendanceSessions = pgTable(
  "attendance_sessions",
  {
    id: id(),
    sourceType: gatheringType("source_type").notNull(),
    sourceId: text("source_id").notNull(),
    sourceTitle: text("source_title").notNull(),
    sessionDate: date("session_date").notNull(),
    status: sessionStatus("status").notNull().default("open"),
    tokenSalt: text("token_salt").notNull(),
    openedAt: tstz("opened_at").notNull().defaultNow(),
    openedBy: text("opened_by").references(() => user.id, {
      onDelete: "set null",
    }),
    autoCloseAt: tstz("auto_close_at"),
    closedAt: tstz("closed_at"),
    closedBy: text("closed_by").references(() => user.id, {
      onDelete: "set null",
    }),
    headcount: integer("headcount"),
    notes: text("notes"),
    createdAt: createdAt(),
  },
  (t) => [
    unique("attendance_sessions_gathering_day_uq").on(
      t.sourceType,
      t.sourceId,
      t.sessionDate,
    ),
    index("attendance_sessions_status_idx").on(t.status),
    index("attendance_sessions_date_idx").on(t.sessionDate),
    check(
      "attendance_sessions_headcount_ck",
      sql`${t.headcount} IS NULL OR ${t.headcount} >= 0`,
    ),
  ],
);

// Exactly one subject per record: a member OR a visitor. Absent = approved member (approved before the session
// opened) with no record. "excused" records stop someone counting as absent. registrationId notes which event
// registration produced a ticket check-in.
export const attendanceRecords = pgTable(
  "attendance_records",
  {
    id: id(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => attendanceSessions.id, { onDelete: "cascade" }),
    memberId: text("member_id").references(() => members.userId, {
      onDelete: "cascade",
    }),
    visitorId: uuid("visitor_id").references(() => visitors.id, {
      onDelete: "cascade",
    }),
    registrationId: uuid("registration_id").references(
      () => eventRegistrations.id,
      {
        onDelete: "set null",
      },
    ),
    status: attendanceStatus("status").notNull().default("present"),
    method: attendanceMethod("method").notNull(),
    markedBy: text("marked_by").references(() => user.id, {
      onDelete: "set null",
    }),
    note: text("note"),
    checkedInAt: tstz("checked_in_at").notNull().defaultNow(),
  },
  (t) => [
    unique("attendance_records_session_member_uq").on(t.sessionId, t.memberId),
    unique("attendance_records_session_visitor_uq").on(
      t.sessionId,
      t.visitorId,
    ),
    index("attendance_records_member_idx").on(t.memberId, t.checkedInAt),
    check(
      "attendance_records_one_subject_ck",
      sql`(${t.memberId} IS NULL) <> (${t.visitorId} IS NULL)`,
    ),
  ],
);

// One absentee reminder per person per session. Delivery detail lives in email_log.
export const reminders = pgTable(
  "reminders",
  {
    id: id(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => attendanceSessions.id, { onDelete: "cascade" }),
    memberId: text("member_id")
      .notNull()
      .references(() => members.userId, { onDelete: "cascade" }),
    sentBy: text("sent_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [unique("reminders_session_member_uq").on(t.sessionId, t.memberId)],
);

// ───────────────────────── Events ─────────────────────────

// Events are authored in Neon (not Sanity). The dashboard lets admins create,
// update and delete events; the public site lists and registers for them.
// Capacity is checked inside a transaction (sum of party_size where status =
// registered) and overflow is waitlisted. When capacity reaches 0 or the event
// date passes, registration closes.
export const events = pgTable(
  "events",
  {
    id: id(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    summary: text("summary").notNull(),
    expression: text("expression"),
    startsAt: tstz("starts_at").notNull(),
    endsAt: tstz("ends_at").notNull(),
    venue: text("venue").notNull().default("Kudenda, Kaduna"),
    location: jsonb("location").$type<{
      name?: string;
      mapProvider?: string;
      mapUrl?: string;
    }>(),
    registrationEnabled: boolean("registration_enabled")
      .notNull()
      .default(false),
    registrationClosesAt: tstz("registration_closes_at"),
    capacity: integer("capacity"),
    about: jsonb("about").$type<string[]>(),
    bannerImage: jsonb("banner_image").$type<{
      url?: string;
      alt?: string;
    }>(),
    featured: boolean("featured").notNull().default(false),
    isCancelled: boolean("is_cancelled").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("events_slug_idx").on(t.slug),
    index("events_starts_at_idx").on(t.startsAt),
    index("events_is_cancelled_idx").on(t.isCancelled),
    check("events_ends_after_starts_ck", sql`${t.endsAt} >= ${t.startsAt}`),
    check(
      "events_capacity_ck",
      sql`${t.capacity} IS NULL OR ${t.capacity} >= 1`,
    ),
  ],
);

// Registrations for Neon events. Guests can register without an account
// (memberId null). Store email lower-cased.
// Capacity is checked inside a transaction (sum of party_size where status =
// registered) and overflow is waitlisted.
export const eventRegistrations = pgTable(
  "event_registrations",
  {
    id: id(),
    eventId: text("event_id").notNull(),
    eventTitle: text("event_title").notNull(),
    eventStartsAt: tstz("event_starts_at"),
    memberId: text("member_id").references(() => members.userId, {
      onDelete: "set null",
    }),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    partySize: integer("party_size").notNull().default(1),
    status: registrationStatus("status").notNull().default("registered"),
    ticketCode: text("ticket_code").notNull().unique(),
    answers: jsonb("answers").$type<Record<string, string>>(),
    addedBy: text("added_by").references(() => user.id, {
      onDelete: "set null",
    }),
    reminderSentAt: tstz("reminder_sent_at"),
    cancelledAt: tstz("cancelled_at"),
    consentAt: tstz("consent_at").notNull().defaultNow(),
    // QR check-in (separate from attendance_records): marks a registrant as
    // present at the event. Not the same as service attendance.
    checkedInAt: tstz("checked_in_at"),
    checkInMethod: text("check_in_method"), // "scan" | "manual"
    checkedInBy: text("checked_in_by").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: createdAt(),
  },
  (t) => [
    unique("event_registrations_event_email_uq").on(t.eventId, t.email),
    index("event_registrations_event_idx").on(t.eventId, t.status),
    index("event_registrations_member_idx").on(t.memberId),
    check("event_registrations_party_size_ck", sql`${t.partySize} >= 1`),
  ],
);

// ───────────────────────── Services (Neon) ─────────────────────────

// Services are recurring weekly gatherings authored in Neon (not Sanity). The
// dashboard lets admins create, update and delete services. Public pages list
// active services. Attendance sessions reference services by Sanity _id for
// historical records, but new services live here.
export const services = pgTable(
  "services",
  {
    id: id(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    weekday: text("weekday").notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    location: jsonb("location").$type<{
      name?: string;
      mapProvider?: string;
      mapUrl?: string;
    }>(),
    featured: boolean("featured").notNull().default(false),
    attendanceEnabled: boolean("attendance_enabled").notNull().default(true),
    isActive: boolean("is_active").notNull().default(true),
    order: integer("order").notNull().default(1),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("services_slug_idx").on(t.slug),
    index("services_weekday_idx").on(t.weekday),
    index("services_is_active_idx").on(t.isActive),
    check("services_order_ck", sql`${t.order} >= 1`),
  ],
);

// ───────────────────────── Supporters ─────────────────────────

// Every sponsor/partner pledge, from the public form or added by an admin for existing supporters.
// The site takes no payments: status moves pledged -> confirmed when an admin records the first payment.
// Public counters count confirmed rows only. Sponsors must name a project (Sanity _id).
export const supporters = pgTable(
  "supporters",
  {
    id: id(),
    type: supporterType("type").notNull(),
    projectId: text("project_id"),
    projectTitle: text("project_title"),
    memberId: text("member_id").references(() => members.userId, {
      onDelete: "set null",
    }),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    plan: supporterPlan("plan").notNull(),
    intendedAmountKobo: kobo("intended_amount_kobo"),
    anonymous: boolean("anonymous").notNull().default(false),
    showPublicly: boolean("show_publicly").notNull().default(false),
    message: text("message"),
    referenceCode: text("reference_code").notNull().unique(),
    status: supporterStatus("status").notNull().default("pledged"),
    source: supporterSource("source").notNull().default("web"),
    supportingSince: date("supporting_since"),
    confirmedAt: tstz("confirmed_at"),
    confirmedBy: text("confirmed_by").references(() => user.id, {
      onDelete: "set null",
    }),
    declinedReason: text("declined_reason"),
    consentAt: tstz("consent_at").notNull().defaultNow(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("supporters_status_idx").on(t.status, t.type),
    index("supporters_project_idx").on(t.projectId),
    check(
      "supporters_sponsor_project_ck",
      sql`${t.type} = 'partner' OR ${t.projectId} IS NOT NULL`,
    ),
    check(
      "supporters_intended_amount_ck",
      sql`${t.intendedAmountKobo} IS NULL OR ${t.intendedAmountKobo} >= 0`,
    ),
  ],
);

// Ledger of money actually received (recorded by an admin after checking the bank). Recurring partners get one row
// per payment. Project totals = sum of payments of that project's confirmed supporters.
export const supporterPayments = pgTable(
  "supporter_payments",
  {
    id: id(),
    supporterId: uuid("supporter_id")
      .notNull()
      .references(() => supporters.id, { onDelete: "cascade" }),
    amountKobo: kobo("amount_kobo").notNull(),
    paidAt: tstz("paid_at").notNull(),
    bankReference: text("bank_reference"),
    note: text("note"),
    recordedBy: text("recorded_by").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: createdAt(),
  },
  (t) => [
    index("supporter_payments_supporter_idx").on(t.supporterId, t.paidAt),
    check("supporter_payments_amount_ck", sql`${t.amountKobo} > 0`),
  ],
);

// ───────────────────────── System ─────────────────────────

// In-app notifications, one row per recipient (fan out when you create them) so each person has their own read state.
export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    type: notificationType("type").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    href: text("href"),
    readAt: tstz("read_at"),
    createdAt: createdAt(),
  },
  (t) => [index("notifications_user_idx").on(t.userId, t.readAt, t.createdAt)],
);

// Append-only record of sensitive actions: role changes, approvals, payment confirmations, manual attendance,
// settings changes, exports. action looks like "member.role_changed". meta holds before/after values.
export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    actorId: text("actor_id").references(() => user.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    targetType: text("target_type"),
    targetId: text("target_id"),
    meta: jsonb("meta").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [
    index("audit_log_created_idx").on(t.createdAt),
    index("audit_log_actor_idx").on(t.actorId),
  ],
);

// Every transactional email sent through Resend (welcome, approved, pledge receipt, event ticket, absentee reminder).
export const emailLog = pgTable(
  "email_log",
  {
    id: id(),
    toEmail: text("to_email").notNull(),
    template: text("template").notNull(),
    subject: text("subject").notNull(),
    status: deliveryStatus("status").notNull(),
    providerId: text("provider_id"),
    error: text("error"),
    relatedType: text("related_type"),
    relatedId: text("related_id"),
    createdAt: createdAt(),
  },
  (t) => [
    index("email_log_created_idx").on(t.createdAt),
    index("email_log_related_idx").on(t.relatedType, t.relatedId),
  ],
);

// Single-row settings edited by the super admin (id is always 1; insert it in the seed script).
// Church profile, social links and tagline stay in Sanity siteSettings; bank details live here because they are
// money-related and every change is audit-logged.
export const appSettings = pgTable(
  "app_settings",
  {
    id: integer("id").primaryKey().default(1),
    qrRefreshSeconds: integer("qr_refresh_seconds").notNull().default(30),
    windowOpensBeforeMinutes: integer("window_opens_before_minutes")
      .notNull()
      .default(30),
    windowClosesAfterMinutes: integer("window_closes_after_minutes").default(
      60,
    ), // null = ushers close manually
    autoCloseAfterHours: integer("auto_close_after_hours").notNull().default(6),
    allowManualMarking: boolean("allow_manual_marking").notNull().default(true),
    absencesFromApproval: boolean("absences_from_approval")
      .notNull()
      .default(true),
    bankName: text("bank_name"),
    bankAccountName: text("bank_account_name"),
    bankAccountNumber: text("bank_account_number"),
    referencePrefix: text("reference_prefix").notNull().default("TBCG"),
    registrationsPaused: boolean("registrations_paused")
      .notNull()
      .default(false),
    notifyEmails: text("notify_emails")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    notifyOnRegistration: boolean("notify_on_registration")
      .notNull()
      .default(true),
    notifyOnPledge: boolean("notify_on_pledge").notNull().default(true),
    weeklySummary: boolean("weekly_summary").notNull().default(false),
    absenteeEmails: boolean("absentee_emails").notNull().default(true),
    updatedBy: text("updated_by").references(() => user.id, {
      onDelete: "set null",
    }),
    updatedAt: updatedAt(),
  },
  (t) => [check("app_settings_singleton_ck", sql`${t.id} = 1`)],
);

// ───────────────────────── AI (only if the site gets AI features) ─────────────────────────

// Free AI credits per Fingerprint visitor per day.
export const aiUsage = pgTable(
  "ai_usage",
  {
    visitorId: text("visitor_id").notNull(),
    feature: text("feature").notNull(),
    day: date("day").notNull().defaultNow(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.visitorId, t.feature, t.day] })],
);

// AI chat provider configuration for production failover. Admins set the enabled providers and their
// fallback order; dev mode prompts the user to pick.
export const aiProviders = pgTable("ai_providers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  provider: text("provider").notNull().unique(),
  model: text("model").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  fallbackOrder: integer("fallback_order").notNull().default(999),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Singleton settings for the floating TBCGM ministry assistant widget (id is always 1).
// The API key is stored encrypted (AES-256-GCM, see lib/ai-agent/crypto.ts) and never sent to clients.
export const aiAgentSettings = pgTable(
  "ai_agent_settings",
  {
    id: integer("id").primaryKey().default(1),
    enabled: boolean("enabled").notNull().default(false),
    provider: text("provider").notNull().default("openai"),
    model: text("model").notNull().default("gpt-4.1-mini"),
    apiKeyEncrypted: text("api_key_encrypted"),
    // Optional base URL for Ollama / OpenAI-compatible endpoints.
    baseUrl: text("base_url"),
    updatedBy: text("updated_by").references(() => user.id, {
      onDelete: "set null",
    }),
    updatedAt: updatedAt(),
  },
  (t) => [check("ai_agent_settings_singleton_ck", sql`${t.id} = 1`)],
);

// Database-backed rate limiting across serverless instances.
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: tstz("reset_at").notNull(),
});

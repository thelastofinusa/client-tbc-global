CREATE TYPE "public"."attendance_method" AS ENUM('scan', 'manual', 'ticket');--> statement-breakpoint
CREATE TYPE "public"."attendance_status" AS ENUM('present', 'excused');--> statement-breakpoint
CREATE TYPE "public"."delivery_status" AS ENUM('sent', 'failed');--> statement-breakpoint
CREATE TYPE "public"."gathering_type" AS ENUM('service', 'event', 'expression');--> statement-breakpoint
CREATE TYPE "public"."member_role" AS ENUM('super_admin', 'admin', 'usher', 'media', 'attendee');--> statement-breakpoint
CREATE TYPE "public"."member_status" AS ENUM('pending', 'approved', 'rejected', 'suspended');--> statement-breakpoint
CREATE TYPE "public"."note_kind" AS ENUM('general', 'follow_up');--> statement-breakpoint
CREATE TYPE "public"."notification_type" AS ENUM('registration', 'approval', 'pledge', 'payment_confirmed', 'event_registration', 'absentee', 'system');--> statement-breakpoint
CREATE TYPE "public"."registration_status" AS ENUM('registered', 'waitlisted', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."session_status" AS ENUM('open', 'closed');--> statement-breakpoint
CREATE TYPE "public"."supporter_plan" AS ENUM('weekly', 'monthly', 'one_time');--> statement-breakpoint
CREATE TYPE "public"."supporter_source" AS ENUM('web', 'admin');--> statement-breakpoint
CREATE TYPE "public"."supporter_status" AS ENUM('pledged', 'confirmed', 'declined', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."supporter_type" AS ENUM('partner', 'sponsor');--> statement-breakpoint
CREATE TYPE "public"."visitor_status" AS ENUM('new', 'contacted', 'joined', 'not_interested');--> statement-breakpoint
CREATE TABLE "app_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"qr_refresh_seconds" integer DEFAULT 30 NOT NULL,
	"window_opens_before_minutes" integer DEFAULT 30 NOT NULL,
	"window_closes_after_minutes" integer DEFAULT 60,
	"auto_close_after_hours" integer DEFAULT 6 NOT NULL,
	"allow_manual_marking" boolean DEFAULT true NOT NULL,
	"absences_from_approval" boolean DEFAULT true NOT NULL,
	"bank_name" text,
	"bank_account_name" text,
	"bank_account_number" text,
	"reference_prefix" text DEFAULT 'TBCG' NOT NULL,
	"registrations_paused" boolean DEFAULT false NOT NULL,
	"notify_emails" text[] DEFAULT '{}'::text[] NOT NULL,
	"notify_on_registration" boolean DEFAULT true NOT NULL,
	"notify_on_pledge" boolean DEFAULT true NOT NULL,
	"weekly_summary" boolean DEFAULT false NOT NULL,
	"absentee_emails" boolean DEFAULT true NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "app_settings_singleton_ck" CHECK ("app_settings"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "attendance_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"member_id" uuid,
	"visitor_id" uuid,
	"registration_id" uuid,
	"status" "attendance_status" DEFAULT 'present' NOT NULL,
	"method" "attendance_method" NOT NULL,
	"marked_by" uuid,
	"note" text,
	"checked_in_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attendance_records_session_member_uq" UNIQUE("session_id","member_id"),
	CONSTRAINT "attendance_records_session_visitor_uq" UNIQUE("session_id","visitor_id"),
	CONSTRAINT "attendance_records_one_subject_ck" CHECK (("attendance_records"."member_id" IS NULL) <> ("attendance_records"."visitor_id" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "attendance_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_type" "gathering_type" NOT NULL,
	"source_id" text NOT NULL,
	"source_title" text NOT NULL,
	"session_date" date NOT NULL,
	"status" "session_status" DEFAULT 'open' NOT NULL,
	"token_salt" text NOT NULL,
	"opened_at" timestamp with time zone DEFAULT now() NOT NULL,
	"opened_by" uuid,
	"auto_close_at" timestamp with time zone,
	"closed_at" timestamp with time zone,
	"closed_by" uuid,
	"headcount" integer,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attendance_sessions_gathering_day_uq" UNIQUE("source_type","source_id","session_date"),
	CONSTRAINT "attendance_sessions_headcount_ck" CHECK ("attendance_sessions"."headcount" IS NULL OR "attendance_sessions"."headcount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"target_type" text,
	"target_id" text,
	"meta" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"to_email" text NOT NULL,
	"template" text NOT NULL,
	"subject" text NOT NULL,
	"status" "delivery_status" NOT NULL,
	"provider_id" text,
	"error" text,
	"related_type" text,
	"related_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "event_registrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" text NOT NULL,
	"event_title" text NOT NULL,
	"event_starts_at" timestamp with time zone,
	"member_id" uuid,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"party_size" integer DEFAULT 1 NOT NULL,
	"status" "registration_status" DEFAULT 'registered' NOT NULL,
	"ticket_code" text NOT NULL,
	"answers" jsonb,
	"added_by" uuid,
	"reminder_sent_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"consent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "event_registrations_ticket_code_unique" UNIQUE("ticket_code"),
	CONSTRAINT "event_registrations_event_email_uq" UNIQUE("event_id","email"),
	CONSTRAINT "event_registrations_party_size_ck" CHECK ("event_registrations"."party_size" >= 1)
);
--> statement-breakpoint
CREATE TABLE "member_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"member_id" uuid NOT NULL,
	"author_id" uuid,
	"kind" "note_kind" DEFAULT 'general' NOT NULL,
	"session_id" uuid,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "members" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"full_name" text NOT NULL,
	"phone" text,
	"role" "member_role" DEFAULT 'attendee' NOT NULL,
	"status" "member_status" DEFAULT 'pending' NOT NULL,
	"status_reason" text,
	"approved_at" timestamp with time zone,
	"approved_by" uuid,
	"privacy_consent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"email_reminders" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" "notification_type" NOT NULL,
	"title" text NOT NULL,
	"body" text,
	"href" text,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reminders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"sent_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reminders_session_member_uq" UNIQUE("session_id","member_id")
);
--> statement-breakpoint
CREATE TABLE "supporter_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"supporter_id" uuid NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"paid_at" timestamp with time zone NOT NULL,
	"bank_reference" text,
	"note" text,
	"recorded_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "supporter_payments_amount_ck" CHECK ("supporter_payments"."amount_kobo" > 0)
);
--> statement-breakpoint
CREATE TABLE "supporters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "supporter_type" NOT NULL,
	"project_id" text,
	"project_title" text,
	"member_id" uuid,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"plan" "supporter_plan" NOT NULL,
	"intended_amount_kobo" bigint,
	"anonymous" boolean DEFAULT false NOT NULL,
	"show_publicly" boolean DEFAULT false NOT NULL,
	"message" text,
	"reference_code" text NOT NULL,
	"status" "supporter_status" DEFAULT 'pledged' NOT NULL,
	"source" "supporter_source" DEFAULT 'web' NOT NULL,
	"supporting_since" date,
	"confirmed_at" timestamp with time zone,
	"confirmed_by" uuid,
	"declined_reason" text,
	"consent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "supporters_reference_code_unique" UNIQUE("reference_code"),
	CONSTRAINT "supporters_sponsor_project_ck" CHECK ("supporters"."type" = 'partner' OR "supporters"."project_id" IS NOT NULL),
	CONSTRAINT "supporters_intended_amount_ck" CHECK ("supporters"."intended_amount_kobo" IS NULL OR "supporters"."intended_amount_kobo" >= 0)
);
--> statement-breakpoint
CREATE TABLE "visitors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"phone" text,
	"email" text,
	"status" "visitor_status" DEFAULT 'new' NOT NULL,
	"note" text,
	"first_session_id" uuid,
	"added_by" uuid,
	"converted_member_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "categories" CASCADE;--> statement-breakpoint
ALTER TABLE "app_settings" ADD CONSTRAINT "app_settings_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_session_id_attendance_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."attendance_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_member_id_members_user_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_visitor_id_visitors_id_fk" FOREIGN KEY ("visitor_id") REFERENCES "public"."visitors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_registration_id_event_registrations_id_fk" FOREIGN KEY ("registration_id") REFERENCES "public"."event_registrations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_marked_by_user_id_fk" FOREIGN KEY ("marked_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_sessions" ADD CONSTRAINT "attendance_sessions_opened_by_user_id_fk" FOREIGN KEY ("opened_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_sessions" ADD CONSTRAINT "attendance_sessions_closed_by_user_id_fk" FOREIGN KEY ("closed_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_member_id_members_user_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("user_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_registrations" ADD CONSTRAINT "event_registrations_added_by_user_id_fk" FOREIGN KEY ("added_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "member_notes" ADD CONSTRAINT "member_notes_member_id_members_user_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "member_notes" ADD CONSTRAINT "member_notes_author_id_user_id_fk" FOREIGN KEY ("author_id") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "member_notes" ADD CONSTRAINT "member_notes_session_id_attendance_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."attendance_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_approved_by_user_id_fk" FOREIGN KEY ("approved_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_session_id_attendance_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."attendance_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_member_id_members_user_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_sent_by_user_id_fk" FOREIGN KEY ("sent_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supporter_payments" ADD CONSTRAINT "supporter_payments_supporter_id_supporters_id_fk" FOREIGN KEY ("supporter_id") REFERENCES "public"."supporters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supporter_payments" ADD CONSTRAINT "supporter_payments_recorded_by_user_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supporters" ADD CONSTRAINT "supporters_member_id_members_user_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("user_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supporters" ADD CONSTRAINT "supporters_confirmed_by_user_id_fk" FOREIGN KEY ("confirmed_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visitors" ADD CONSTRAINT "visitors_first_session_id_attendance_sessions_id_fk" FOREIGN KEY ("first_session_id") REFERENCES "public"."attendance_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visitors" ADD CONSTRAINT "visitors_added_by_user_id_fk" FOREIGN KEY ("added_by") REFERENCES "neon_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visitors" ADD CONSTRAINT "visitors_converted_member_id_members_user_id_fk" FOREIGN KEY ("converted_member_id") REFERENCES "public"."members"("user_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attendance_records_member_idx" ON "attendance_records" USING btree ("member_id","checked_in_at");--> statement-breakpoint
CREATE INDEX "attendance_sessions_status_idx" ON "attendance_sessions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "attendance_sessions_date_idx" ON "attendance_sessions" USING btree ("session_date");--> statement-breakpoint
CREATE INDEX "audit_log_created_idx" ON "audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_log_actor_idx" ON "audit_log" USING btree ("actor_id");--> statement-breakpoint
CREATE INDEX "email_log_created_idx" ON "email_log" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "email_log_related_idx" ON "email_log" USING btree ("related_type","related_id");--> statement-breakpoint
CREATE INDEX "event_registrations_event_idx" ON "event_registrations" USING btree ("event_id","status");--> statement-breakpoint
CREATE INDEX "event_registrations_member_idx" ON "event_registrations" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "member_notes_member_idx" ON "member_notes" USING btree ("member_id","created_at");--> statement-breakpoint
CREATE INDEX "members_role_idx" ON "members" USING btree ("role");--> statement-breakpoint
CREATE INDEX "members_status_idx" ON "members" USING btree ("status");--> statement-breakpoint
CREATE INDEX "notifications_user_idx" ON "notifications" USING btree ("user_id","read_at","created_at");--> statement-breakpoint
CREATE INDEX "supporter_payments_supporter_idx" ON "supporter_payments" USING btree ("supporter_id","paid_at");--> statement-breakpoint
CREATE INDEX "supporters_status_idx" ON "supporters" USING btree ("status","type");--> statement-breakpoint
CREATE INDEX "supporters_project_idx" ON "supporters" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "visitors_status_idx" ON "visitors" USING btree ("status");
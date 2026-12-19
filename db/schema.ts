import {
  boolean,
  date,
  integer,
  pgSchema,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// Money is integer cents everywhere. No relative/alias imports here: scripts/seed.ts runs this file with plain Node.

// Neon Auth owns this table (managed Better Auth). Declared only so app tables can reference it; drizzle.config.ts
// limits migrations to the public schema, so we never create or alter it.
export const authUsers = pgSchema("neon_auth").table("user", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role"),
});

// App-owned user profile linked 1:1 to Neon Auth's user record.
export const users = pgTable("users", {
  id: uuid("id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  email: text("email").notNull().unique(),
  firstName: text("first_name").notNull().default(""),
  lastName: text("last_name").notNull().default(""),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
  role: text("role").notNull().default("member"),
  isActive: boolean("is_active").notNull().default(true),
  lastCheckInAt: timestamp("last_check_in_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  imageUrl: text("image_url").notNull(),
  position: integer("position").notNull().default(0),
});

// Free AI credits per Fingerprint visitor per day (PLAN.md "AI quotas").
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
// fallback order; dev mode prompts the shopper to pick. See src/lib/ai/providers.ts.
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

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

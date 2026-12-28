import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins/email-otp";
import { db } from "~/db";
import * as schema from "~/db/schema";
import { ensureMember, superAdminEmails } from "./ensure-member";

/** Base URL for auth callbacks/emails. BETTER_AUTH_URL wins; otherwise localhost in dev,
 *  Vercel's production domain in production. */
export const baseURL =
  process.env.BETTER_AUTH_URL ??
  (process.env.NODE_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined
    : "http://localhost:3000");

/** Local development origin, so trust it when running on localhost. */
const localhostOrigin =
  process.env.NODE_ENV !== "production" ? "http://localhost:3000" : undefined;

/** Preview deployments get their own URL, so trust those too. */
const trustedOrigins = [
  baseURL,
  localhostOrigin,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
].filter((value): value is string => Boolean(value));

/** Google OAuth is server-only; only configure it when credentials exist. */
type SocialProviders = Parameters<typeof betterAuth>[0]["socialProviders"];

const googleProvider: SocialProviders | undefined =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          prompt: "select_account" as const,
        },
      }
    : undefined;

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  // Church fields (role, status, phone...) live in the `members` table, not on the auth user.
  session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "email-password"],
    },
  },
  socialProviders: googleProvider,
  emailAndPassword: {
    enabled: true,
    /** Everyone registers as an attendee; email verification gates dashboard access. */
    requireEmailVerification: true,
  },
  databaseHooks: {
    user: {
      create: {
        after: async (created) => {
          try {
            await ensureMember(created);
          } catch (err) {
            // getDashboardViewer() creates the row on first visit if this fails.
            console.error("ensureMember failed:", err);
          }
        },
      },
    },
  },
  hooks: {
    // Super admin emails must use Google, so nobody can pre-register one with a password.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const email = String(ctx.body?.email ?? "").toLowerCase();
      if (superAdminEmails().includes(email)) {
        throw new APIError("BAD_REQUEST", {
          message: 'Use "Continue with Google" for this email address.',
        });
      }
    }),
  },
  plugins: [
    emailOTP({
      sendVerificationOTP: async ({ email, otp, type }) => {
        if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
          throw new Error(
            "Email is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD in .env.local.",
          );
        }
        // Send via local API route that uses nodemailer (server-only).
        const res = await fetch(`${baseURL}/api/email/verification/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, type }),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? "Failed to send verification email.");
        }
      },
      sendVerificationOnSignUp: true,
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;

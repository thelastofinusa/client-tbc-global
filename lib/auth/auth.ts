import { render } from "@react-email/render";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins/email-otp";
import { VerificationOTP } from "~/components/email/verification-otp";
import { VerificationSuccess } from "~/components/email/verification-success";
import { db } from "~/db";
import * as schema from "~/db/schema";
import { sendEmail } from "~/lib/email";
import { rateLimitDb } from "~/lib/rate-limiter";
import { verifyTurnstileToken } from "~/lib/turnstile";
import { ensureMember, superAdminEmails } from "./ensure-member";

function normalizeOrigin(value: string | undefined) {
  const trimmed = value?.trim().replace(/\/+$/, "");
  if (!trimmed) return undefined;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const configuredBaseURL = normalizeOrigin(process.env.BETTER_AUTH_URL);
const vercelProdOrigin = normalizeOrigin(
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
);
const vercelOrigin = normalizeOrigin(process.env.VERCEL_URL);
const vercelBranchOrigin = normalizeOrigin(process.env.VERCEL_BRANCH_URL);
const devOrigin =
  process.env.NODE_ENV !== "production" ? "http://localhost:3000" : undefined;

/**
 * Resolve the auth base URL from BETTER_AUTH_URL. Empty values are ignored so
 * a copied `.env.example` cannot override the Vercel production fallback.
 */
export const baseURL =
  configuredBaseURL ??
  (process.env.NODE_ENV === "production"
    ? (vercelProdOrigin ?? vercelOrigin ?? vercelBranchOrigin)
    : devOrigin);

const configuredTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((item) => normalizeOrigin(item))
  .filter((value): value is string => Boolean(value));

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      ...configuredTrustedOrigins,
      vercelProdOrigin, // always trust the production alias
      vercelOrigin,
      vercelBranchOrigin,
      devOrigin,
    ].filter((value): value is string => Boolean(value)),
  ),
);

const requireEmailVerification =
  process.env.REQUIRE_EMAIL_VERIFICATION !== "false";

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
    requireEmailVerification,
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
    // Also enforce DB-backed rate limits and Turnstile verification on auth endpoints.
    before: createAuthMiddleware(async (ctx) => {
      if (
        ctx.path === "/sign-in/email" ||
        ctx.path === "/sign-up/email" ||
        ctx.path === "/forget-password/email-otp"
      ) {
        const token = ctx.headers?.get("x-turnstile-token");
        const check = await verifyTurnstileToken(token);
        if (!check.success) {
          throw new APIError("BAD_REQUEST", {
            message: check.error ?? "Security check failed.",
          });
        }
      }

      if (ctx.path === "/sign-in/email") {
        const email = String(ctx.body?.email ?? "")
          .trim()
          .toLowerCase();
        if (email) {
          const rl = await rateLimitDb(`sign-in:${email}`, {
            limit: 10,
            windowMs: 15 * 60 * 1000,
          });
          if (!rl.allowed) {
            throw new APIError("TOO_MANY_REQUESTS", {
              message: "Too many sign-in attempts. Try again later.",
            });
          }
        }
        return;
      }

      if (ctx.path !== "/sign-up/email") return;
      const email = String(ctx.body?.email ?? "")
        .trim()
        .toLowerCase();
      if (superAdminEmails().includes(email)) {
        throw new APIError("BAD_REQUEST", {
          message: 'Use "Continue with Google" for this email address.',
        });
      }
      if (email) {
        const rl = await rateLimitDb(`sign-up:${email}`, {
          limit: 5,
          windowMs: 60 * 60 * 1000,
        });
        if (!rl.allowed) {
          throw new APIError("TOO_MANY_REQUESTS", {
            message: "Too many sign-up attempts. Try again later.",
          });
        }
      }
    }),
    // Send welcome/verified confirmation after email OTP verification without blocking sign-in.
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/email-otp/verify-email") return;
      const email = String(ctx.body?.email ?? "").trim();
      if (!email) return;
      try {
        const html = await render(VerificationSuccess({ email }));
        await sendEmail({
          to: email,
          subject: "Your email is verified",
          html,
          template: "verification-success",
          relatedType: "verification",
        });
      } catch (err) {
        console.error("Failed to send verification success email:", err);
      }
    }),
  },
  plugins: [
    emailOTP({
      sendVerificationOTP: async ({ email, otp, type }) => {
        const rl = await rateLimitDb(`otp:${email.toLowerCase()}`, {
          limit: 5,
          windowMs: 60 * 60 * 1000,
        });
        if (!rl.allowed) {
          throw new Error("Too many verification emails. Try again later.");
        }
        const html = await render(VerificationOTP({ email, otp, type }));
        const result = await sendEmail({
          to: email,
          subject: `Your verification code – ${type}`,
          html,
          template: "verification-otp",
          relatedType: "verification",
        });
        if (!result.success) {
          throw new Error(result.error ?? "Failed to send verification email.");
        }
      },
      sendVerificationOnSignUp: true,
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;

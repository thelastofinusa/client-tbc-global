# AGENTS.md — Living Flames (TBCG)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Repo at a glance

- **Next.js 16** (App Router, Turbopack, React 19, React Compiler), package manager **bun**.
- Path alias: `~/` → repo root (`tsconfig.json` `paths: { "~/*": ["./*"] }`).
- Auth: **Better Auth** (`better-auth`), NOT Neon Auth. Handler at `app/api/auth/[...path]/route.ts`. Server helpers in `lib/auth/auth.ts` (`auth` instance) and `lib/auth/access.ts` (`getDashboardViewer`, `requireAuth`, `requireSuperAdmin`, `requireApproved`, `requireAccess`). Client helpers in `lib/auth/client.ts` (`authClient`, `useSession`, `signOut`).
- CMS: **Sanity v7** + `next-sanity`. Schemas in `sanity/schemas/`, GROQ queries in `sanity/queries/`, client in `sanity/lib/client.ts`, fetch wrapper in `sanity/lib/fetch.ts`.
- DB: **Neon Serverless Postgres** + **Drizzle ORM**. `db/index.ts` — Drizzle access is server-side (no longer `server-only` so the Better Auth client can import `auth`).
- Auth env vars: `BETTER_AUTH_URL` (defaults to `http://localhost:3000` in dev), `BETTER_AUTH_TRUSTED_ORIGINS` (optional comma-separated extra origins), `BETTER_AUTH_SECRET` (required), `REQUIRE_EMAIL_VERIFICATION` (defaults to `true`), `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` (Google OAuth), `SUPER_ADMIN_EMAILS` (comma-separated, verified emails become super admins), `ATTENDANCE_QR_SECRET` (falls back to `BETTER_AUTH_SECRET`), `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASSWORD`/`EMAIL_FROM` (falls back to `GMAIL_USER`/`GMAIL_APP_PASSWORD` on `smtp.gmail.com:465`).
- Email OTP is configured via the `emailOTP` plugin with `sendVerificationOnSignUp: true` and `requireEmailVerification` (gated by `REQUIRE_EMAIL_VERIFICATION`). OTPs are sent directly in `sendVerificationOTP` via `lib/email.ts` (`sendEmail()`), and the "verified" email is sent from Better Auth's `after` hook for `/email-otp/verify-email`. Email templates use React Email components in `components/email/` (`verification-otp.tsx`, `verification-success.tsx`), rendered via `@react-email/render`.
- If OTP sending fails, the error is surfaced as a toast and no redirect occurs (both on sign-up and in the verify-email dialog). After successful verification, a "verification successful" email is sent (failure doesn't block the user).
- Settings page (`app/(routes)/dashboard/settings/page.tsx`): opts out of instant prerendering (`export const instant = false`) because `getDashboardViewer()` calls `connection()`. `SettingsForm` receives `viewer` prop and pre-populates name, email, location, phone, address, birthday fields. Submits via `updateUserProfile()` server action.
- Lint/format: **Biome** (`bun lint` / `bun format`). TypeScript strict, no separate `typecheck` script — `next build` type-checks.
- Lint/format: **Biome** (`bun lint` / `bun format`). TypeScript strict, no separate `typecheck` script — `next build` type-checks.

## Conventions

- **Path alias**: always import from `~/...`, never relative `../../` chains beyond one level.
- **Server components by default**: add `"use client"` only when you need browser APIs, hooks, or event handlers.
- **Server actions**: mark with `"use server"` (see `server/account.ts`, `server/ai.ts`).
- **Styling**: Tailwind CSS v4 + CSS variables in `app/globals.css` (`--primary` `#a42024`, `--accent` gold `#d4a656`, `--background`, `--foreground`, `--border`, `--radius`, hard-ink `--shadow-*` offsets, no blur). Use `cn()` from `lib/utils.ts` / `components.json` aliases. Neo-brutalist `.brutal-card*` / `.brutal-shadow-*` utilities live in `@layer components` in globals.css.
- **Theme**: `@teispace/next-themes`, `attribute="class"`, default `system`. Viewport is `colorScheme: "only light"` — no dark CSS variables are defined. Provider: `components/providers/theme.tsx`.
- **Auth state**: `AuthStateProvider` (`components/providers/auth-state.tsx`) decides signed-in once on the server; client reads via `useSignedIn()`. `Show` component (`components/shared/show.tsx`) conditionally renders `signed-in`/`signed-out`.
- **Fonts**: local Sansation / Cormorant Upright / Google Sans Code via `lib/fonts.ts` `fontVariables()`; applied on `<html>` in root layout.

## Server-only data access

- `db/index.ts` imports `"server-only"`. Never import `db` or anything from `db/schema.ts` in a client component or a route that can be statically prerendered.
- `lib/auth/auth.ts` reads cookies → callers inside `<Suspense>`. It calls `connection()` (from `next/server`) to opt out of static prerendering before the Neon SDK touches cookies.
- `lib/auth/client.ts` (`authClient`) is `"use client"`; talks to same-origin `/api/auth` proxy. Exports `useSession()` and `signOut()`.

## GROQ dereferencing rules

- Sanity references are dereferenced with `->` in queries, e.g. `expression -> { _id, title, slug, schedule }`, `category -> title`, `asset -> { ... }`.
- Result types in `sanity/queries/*.query.ts` omit raw `_ref` fields and expose dereferenced values. When writing a new query, project `->` fields into plain objects; do not return `_type: "reference"` blobs to the frontend.
- Images: transform via `sanity/lib/image.ts#urlFor` (`@sanity/image-url`) with `projectId`/`dataset` from `sanity/env.ts`.
- `sanity/lib/fetch.ts#sanityQuery` wraps reads with `next: { revalidate, tags: ["sanity"] }`. Default revalidate = `300` (5 minutes). Public read API routes also send `Cache-Control: public, s-maxage=300, stale-while-revalidate=900`; error and 404 responses use `no-store`. A Sanity webhook should purge the `"sanity"` tag on content changes.
- Auth (`/api/auth/*`) and ImageKit upload-auth routes (`/api/imagekit/*`) are intentionally left uncached — do not add caching headers to them.

## Next.js 16 prerendering / Suspense constraints

- **Avoid `new Date()` in server data helpers** that feed static/prerendered output — it freezes time at build. Do date work in client components/event handlers (see `app/(routes)/(landing)/services/event.ts`, `components/shared/event-status-badge.tsx`).
- `getUser()` opts out of static prerendering via `connection()` — pages using it must render inside `<Suspense>` (see `app/(routes)/(landing)/layout.tsx` `HeaderWithAuth`).
- Next.js 16 flags: `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`, `typedRoutes: true`. Don't add unnecessary `useMemo`/`useCallback`; the React Compiler memoizes.
- `typedRoutes`: use `Route` type from `next` for path strings (see `constants/navigation.ts`, `components/shared/back-button.tsx`).
- `app/api/*` route handlers are uncached entry points that call Sanity directly. Client page components fetch them with `{ cache: "no-store" }` on mount. Caching policy for these routes is pending a decision — do not add `revalidate`/`next.revalidate` yet.

## Scripts

| Script               | Purpose                                                |
| -------------------- | ------------------------------------------------------ |
| `bun dev`            | dev server (Turbopack)                                 |
| `bun dev:https`      | dev with HTTPS                                         |
| `bun build`          | production build (type-checks)                         |
| `bun start`          | production server                                      |
| `bun lint`           | Biome check                                            |
| `bun format`         | Biome format --write                                   |
| `bun db:push`        | push Drizzle schema to Neon                            |
| `bun db:generate`    | generate SQL migrations                                |
| `bun db:migrate`     | apply migrations                                       |
| `bun db:seed`        | references `scripts/seed.ts` — **file does not exist** |
| `bun sanity:typegen` | extract schema + generate `sanity.types.ts`            |
| `bun gen:splash`     | regenerate iOS splash images (`public/splash/`)        |
| `bun clean`          | wipe `.next`, `node_modules`, `.keltra`                |

> There is no `db:studio` or `clean:dev` script. `.env.local` contains real credentials — never commit it. `scripts/seed.ts` referenced by `db:seed` is missing.

## AI ministry assistant

- Floating widget (`components/ai-agent/ai-agent-widget.tsx`) rendered in `app/(routes)/client.tsx`; it hides itself unless `/api/ai-agent/status` reports enabled + configured.
- Chat endpoint: `app/api/ai-agent/chat/route.ts` (streams plain text, rate-limited via `rateLimitDb`: 5/min + 40/day per user or hashed IP, 2000-char messages, 12-message history). Scope is enforced by the system prompt in `lib/ai-agent/prompt.ts`.
- Assistant scope is **The Burning Church Global Ministries (TBCGM / Living Flames)** only — ministry identity, beliefs, services, events, projects, partnership, membership, and site usage. It is not a codebase assistant and refuses off-topic questions.
- Static ministry facts live in `lib/ai-agent/ministry-knowledge.ts`. Live context (site settings, weekly services, upcoming events, projects, expressions, partnership tracks, socials) is loaded on each chat request by `lib/ai-agent/live-context.ts` from Neon (`getServices`, `getEvents`) and Sanity queries, then injected into the system prompt as Markdown with page links.
- Providers: `lib/ai-agent/providers.ts` (OpenAI Responses, Anthropic Messages, Gemini, Ollama/OpenAI-compatible). Config + settings live in `lib/ai-agent/config.ts` / `lib/ai-agent/settings.ts`; the singleton `ai_agent_settings` row stores the provider/model and an AES-256-GCM-encrypted API key (`lib/ai-agent/crypto.ts`).
- Only approved `admin` / `super_admin` users can manage it, via the card on `/dashboard/settings` (`components/dashboard/ai-agent-settings.tsx` → `server/ai-agent.ts`).

## Gotchas discovered in the codebase

- **README is stale**: it describes Better Auth / RBAC roles (`super_admin`, `usher`, `media`…) that do not exist. Auth is now Better Auth with role data stored in the `members` table.
- **`db:seed` is broken** (`scripts/seed.ts` missing).
- **`sanityQuery` default revalidate 1 day**: cached Sanity data can be stale until the `"sanity"` tag is purged by a webhook.
- **API routes call Sanity on every request** and are not revalidated; client components refetch with `cache: "no-store"` but the upstream Sanity fetch inside the route is still subject to the 86400s revalidate.
- **Middleware** (`proxy.ts`): Better Auth middleware via `auth.api.getSession()`; redirects signed-in users off auth routes to `/dashboard`, protects `/dashboard/:path*` from unsigned-in users.
- **Service worker** (`public/sw.js`): bypasses `/studio/` and `/api/`, disabled on localhost, network-first for navigations, cache-first for static assets. Update via `SKIP_WAITING`; `PwaUpdateBanner` polls `/release.json`.
- **PWA pull-to-refresh** (`components/pwa/pwa-pull-to-refresh.tsx`) only runs in standalone mode.
- **`db/schema.ts`** defines Better Auth tables (`user`, `session`, `account`, `verification`) alongside church tables (`members`, `services`, `events`, `supporters`, etc.) in the `public` schema.

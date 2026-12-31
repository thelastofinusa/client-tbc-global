# CLAUDE.md — Living Flames (TBCG)

Concise guide for Claude Code working in this repo.

## Stack

- **Next.js 16** App Router, Turbopack, React 19, React Compiler. Package manager: **bun**.
- **Auth**: Better Auth (`better-auth`) at `app/api/auth/[...path]/route.ts`; server helpers `lib/auth/auth.ts` (`auth` instance), `lib/dashboard/access.ts` (`getDashboardViewer`, `requireAuth`, `requireSuperAdmin`, `requireAccess`), and client helpers `lib/auth/client.ts` (`authClient`, `useSession`, `signOut`). Role and status data live in the `members` table.
- **Auth Env Vars**: `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, `BETTER_AUTH_SECRET`, `REQUIRE_EMAIL_VERIFICATION`, `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `SUPER_ADMIN_EMAILS`, `ATTENDANCE_QR_SECRET`, `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASSWORD`/`EMAIL_FROM` (falls back to `GMAIL_USER`/`GMAIL_APP_PASSWORD`).
- **CMS**: Sanity v7 + `next-sanity`. Schemas `sanity/schemas/`, GROQ queries `sanity/queries/`, client `sanity/lib/client.ts`, fetch wrapper `sanity/lib/fetch.ts`.
- **DB**: Neon Serverless Postgres + Drizzle. `db/index.ts` imports `"server-only"` (server-only data access).
- **Lint/format**: Biome (`bun lint`, `bun format`). Type-check via `next build` (no separate typecheck script).
- Path alias `~/` → repo root.

## Conventions

- Server components by default; add `"use client"` only for browser APIs/hooks/events.
- Server actions: `"use server"` (`server/account.ts`, `server/ai.ts`).
- Styling: Tailwind CSS v4 + CSS vars in `app/globals.css` (`--primary` `#a42024`, `--accent` gold `#d4a656`, hard-ink `--shadow-*`). Use `cn()`. Theme via `@teispace/next-themes` (`attribute="class"`, default `system`); viewport is light-only — no dark variables defined.
- Fonts: local Sansation/Cormorant/Google Sans Code via `lib/fonts.ts#fontVariables()`.

## GROQ rules

- Dereference with `->`: `expression -> { _id, title, slug, schedule }`, `category -> title`, `asset -> { ... }`.
- Query result types drop `_ref` references; project dereferenced values into plain objects.
- Images: `sanity/lib/image.ts#urlFor`.
- `sanityQuery` default revalidate = `300` (5 minutes), tag `"sanity"`. Public read API routes send `Cache-Control: public, s-maxage=300, stale-while-revalidate=900`; error and 404 responses use `no-store`. Purge via Sanity webhook.
- Auth (`/api/auth/*`) and ImageKit upload-auth (`/api/imagekit/*`) routes are uncached — do not add caching headers.

## Next.js 16 constraints

- **No `new Date()` in server data helpers** (freezes build time). Do dates client-side (`app/(routes)/(landing)/services/event.ts`, `components/shared/event-status-badge.tsx`).
- `getUser()` reads cookies → callers inside `<Suspense>`; it calls `connection()` to opt out of static prerendering.
- Flags: `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`, `typedRoutes: true`. Use `Route` type from `next` for paths. Don't add redundant `useMemo`/`useCallback`.
- `app/api/*` routes call Sanity directly; client components refetch them with `cache: "no-store"`. Caching policy for API routes is pending — do not add `revalidate` yet.

## Scripts

`bun dev` | `bun build` | `bun start` | `bun lint` | `bun format` | `bun db:push` | `bun db:generate` | `bun db:migrate` | `bun sanity:typegen` | `bun gen:splash`

## Gotchas

- README describes stale RBAC — actual auth is Better Auth with church roles and status stored in the `members` table.
- `bun db:seed` references missing `scripts/seed.ts` (only `scripts/generate-splash.ts` exists).
- No `db:studio` or `clean:dev` script.
- `.env.local` has real credentials — never commit.
- `drizzle.config.ts` limits migrations to the `public` schema.
- Service worker `public/sw.js` bypasses `/studio/` and `/api/`, disabled on localhost.
- Middleware `proxy.ts`: Better Auth (`auth.api.getSession()`), redirects signed-in users from auth routes to `/dashboard` and protects `/dashboard/:path*`.

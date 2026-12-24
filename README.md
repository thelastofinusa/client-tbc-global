# Living Flames

The Burning Church Global (TBCG) community platform — a Next.js 16 app for a church family in **Kudenda, Kaduna, Nigeria**. It combines a public marketing site (services, events, expressions, projects), member authentication and profiles, a member dashboard, an AI chat assistant, and PWA capabilities for offline/standalone use.

## What it is

A church/community portal built on:

- **Next.js 16** (App Router, Turbopack, React 19, React Compiler)
- **Neon Serverless Postgres** + **Drizzle ORM** for app data
- **Neon Auth** (`@neon/auth`) for sessions/roles, exposed through `/api/auth/*`
- **Sanity CMS** (v7, `next-sanity`) for editorial content: weekly services, dated events, expressions, projects, categories, partnership tracks
- **ImageKit** for image uploads (admin + avatar uploads via signed params)
- **Resend** for email (verification/reset OTP flows)
- **Tailwind CSS v4**, Base UI (`@base-ui/react`) + shadcn-style UI, `motion`, Lenis smooth scroll
- **Vercel Analytics**, PWA (service worker, web app manifest, standalone splash, pull-to-refresh)

## Architecture

```
app/                    Next.js App Router (root layout, metadata, manifest, not-found)
app/(routes)/           Shared route group → client layout (providers, toaster, analytics, PWA)
app/(routes)/(landing)/ Public pages: home, about, services, projects, partner, install
app/(routes)/(auth)/    Auth pages: sign-in, sign-up, forgot-password, verify-email
app/(routes)/dashboard/ Member dashboard (client-only): profile, avatar, email status
app/api/                Route handlers: Neon Auth, Sanity data proxies, ImageKit upload auth
app/studio/             Sanity Studio (`[[...tool]]` catch-all route)
components/             UI: providers, pwa, sanity, shadcn, shared, chanhdai
lib/                    auth (Neon), AI providers (OpenAI/Claude/Gemini/Ollama), utils, fonts, validators
server/                 Server actions: account deletion, AI provider config
db/                     Drizzle schema + Neon client (server-only)
sanity/                 Sanity schemas, GROQ queries, lib (client, fetch, image, generator), studio structure
public/                 Static assets: fonts, icons, splash images, sw.js, manifest, release.json
scripts/                generate-splash.ts (iOS splash screen generator)
config/                 site.config.ts (site title, slogan, maps, author, URL)
constants/              navigation items, auth page copy
```

### Data flow (Sanity-backed pages)

1. Sanity document types live in `sanity/schemas/` (`service`, `event`, `expression`, `project`, `projectCategory`, `partnershipTrack`).
2. GROQ queries live in `sanity/queries/*.query.ts` and are executed by `sanityQuery` in `sanity/lib/fetch.ts` via a `next-sanity` read client (`useCdn: false`, `perspective: "published"`).
3. `app/api/*` route handlers call those queries and return JSON.
4. Client page components (e.g. `services/_components/schedule.tsx`, `events.tsx`, `expressions.tsx`, `projects-feed.tsx`) fetch from `/api/...` with `{ cache: "no-store" }` on mount.

### Weekly services vs. referenced special event details

- **Services** (`service` schema): recurring weekly gatherings (e.g. Saturday Service). Fields: `weekday`, `startTime`/`endTime` (24h strings), `location`, `featured`, `attendanceEnabled`, `isActive`, `order`. Optionally references one **Expression** via `expression ->` (`expression` schema).
- **Events** (`event` schema): dated/one-off gatherings, conferences, outreaches (e.g. 3 Nights of Mercy). Fields: `startsAt`/`endsAt` (datetime), `venue`, `registrationEnabled`, `registrationClosesAt`, `capacity`, `about`, `bannerImage`, `featured`, `isCancelled`. Optionally references one **Expression**.
- **Expressions** (`expression` schema): the culture/gathering types services and events belong to (e.g. Weekly Services, ITYAC). Fields: `title`, `slug`, `tagline`, `schedule` (Weekly/Monthly/Yearly), `description`, `image`. Referenced by services and events through Sanity references, dereferenced in GROQ with `expression -> { ... }`.
- **Projects** (`project` schema): community/build initiatives. Fields: auto-generated `code` (PRJ-XXXXX), `category -> projectCategory`, `status`, `timeline`, `bannerImage`, `about` (block content), `purpose` (heading/description/objectives), `gallery`, `progress` (percentage, raised/goal amounts, supporters, milestones).

## Local setup

### Prerequisites

- [Bun](https://bun.sh/) (package manager, `bun@1.3.13`) — Node 20+ also works for most scripts.
- A Sanity project (dataset + project ID) and a Neon project (Postgres + Neon Auth).

### Install

```bash
# Clone
git clone <repo-url>
cd living-flames

# Install dependencies
bun install

# Copy environment variables
cp .env.example .env.local
# Then fill in .env.local (see below)

# Generate Sanity TypeScript types from the schema
bun run sanity:typegen

# Push the Drizzle schema to Neon (development)
bun run db:push

# Start the dev server
bun run dev
```

Open `http://localhost:3000`.

### Package scripts

| Script | Command | Purpose |
|---|---|---|
| `dev` | `next dev` | Local dev server (Turbopack) |
| `dev:https` | `bun dev -- --experimental-https` | Local dev with HTTPS |
| `build` | `next build` | Production build |
| `start` | `next start` | Production server |
| `lint` | `biome check` | Lint with Biome |
| `format` | `biome format --write` | Format with Biome |
| `db:generate` | `drizzle-kit generate` | Generate SQL migrations from `db/schema.ts` |
| `db:migrate` | `drizzle-kit migrate` | Apply migration files to Neon |
| `db:push` | `drizzle-kit push` | Push schema directly to Neon (dev) |
| `db:seed` | `node --env-file=.env --experimental-strip-types scripts/seed.ts` | Seed script (referenced file `scripts/seed.ts` does not yet exist) |
| `clean` | `rm -rf .next node_modules .keltra tsconfig.tsbuildinfo` | Wipe cache/install |
| `sanity:typegen` | `sanity schema extract && sanity typegen generate` | Regenerate `sanity.types.ts` from `schema.json` |
| `gen:splash` | `bun run scripts/generate-splash.ts` | Regenerate iOS splash images in `public/splash/` |

> There is no `db:studio` or `clean:dev` script in this repo. `db:seed` points at `scripts/seed.ts`, which is not present — only `scripts/generate-splash.ts` exists.

## Environment variables

Copy `.env.example` to `.env.local` and fill in values. `.env.local` is gitignored — do not commit it.

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_BASE_URL` | Yes | Site base URL (dev: `http://localhost:3000`; prod: your domain). Used by `lib/utils.ts#baseUrl()` and `siteConfig.url`. |
| `DATABASE_URL` | Yes | Pooled Neon Postgres connection string (app traffic). |
| `DATABASE_URL_UNPOOLED` | Yes | Direct (unpooled) Neon connection (Drizzle Kit migrations). |
| `NEON_AUTH_BASE_URL` | Yes | Neon Auth base URL. |
| `NEON_AUTH_COOKIE_SECRET` | Yes | Cookie signing secret (`openssl rand -base64 32`). |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Yes | ImageKit URL endpoint. |
| `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` | Yes | ImageKit public key. |
| `IMAGEKIT_PRIVATE_KEY` | Yes | ImageKit private key (server-side upload signing). |
| `OPENAI_API_KEY` | No | OpenAI provider for AI chat. |
| `ANTHROPIC_API_KEY` | No | Claude provider for AI chat. |
| `GEMINI_API_KEY` | No | Gemini provider for AI chat. |
| `OLLAMA_BASE_URL` | No | Ollama base URL (default `http://localhost:11434/v1`). |
| `RESEND_API_KEY` | No | Resend API key for email. |
| `EMAIL_FROM` | No | Sender address for Resend. |
| `ADMIN_ALERT_EMAIL` | No | Admin alert recipient. |
| `NEXT_PUBLIC_SANITY_DATASET` | Yes | Sanity dataset (e.g. `production`). |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Yes | Sanity project ID. |
| `NEXT_PUBLIC_SANITY_API_VERSION` | No | Sanity API version; defaults to `2026-12-21` in `sanity/env.ts`. |

### Neon Auth roles

Neon Auth's admin plugin assigns `role` (`admin` or `user`) on the session user. `lib/auth/server.ts` exposes `getUser()`, `requireUser()`, and `requireAdmin()`. Admin-only endpoints: `/api/imagekit/auth` (ImageKit upload signing). The dashboard is available to signed-in users; email verification gates avatar changes via `useRequireVerified()`.

## Sanity CMS

Studio entry: `/studio` (Next.js route `app/studio/[[...tool]]`).

Configured document types (`sanity/schemas/`, registered in `sanity/index.ts`):

- **service** — weekly recurring service (slug, expression reference, weekday, startTime/endTime, location, featured, attendanceEnabled, isActive, order). Custom validation prevents more than one featured active service and duplicate display orders.
- **event** — dated one-off gathering (slug, expression reference, startsAt/endsAt datetime, venue, registration fields, capacity, about, bannerImage, featured, isCancelled).
- **expression** — gathering/outreach type referenced by services and events (slug, order, tagline, schedule, description, image).
- **project** — community project (code PRJ-XXXXX, category reference, status, timeline, bannerImage, about block content, purpose/objectives, gallery, progress with milestones).
- **projectCategory** — project filter category (slug, title, description).
- **partnershipTrack** — partnership tier (id/slug, name, tagline, description, perks, order).
- **blockContent** — reusable Portable Text block array.

GROQ dereferencing convention: references are expanded with `->` in queries (e.g. `expression -> { _id, title, slug, schedule }`, `category -> title`, `asset -> { ... }`). Result types in `sanity/queries/*.query.ts` omit the raw `_ref` reference fields and expose the dereferenced values.

`sanity/lib/fetch.ts#sanityQuery` wraps every Sanity read with `next: { revalidate, tags: ["sanity"] }`. Default revalidate is `300` seconds (5 minutes). Public read API routes also send `Cache-Control: public, s-maxage=300, stale-while-revalidate=900` for short-lived CDN/browser caching; error and 404 responses use `Cache-Control: no-store`. A Sanity webhook is expected to purge the `"sanity"` tag on content changes; otherwise cached data can be stale up to the revalidate window.

Auth (`/api/auth/*`) and ImageKit upload-auth routes (`/api/imagekit/*`) are intentionally left uncached.

## PWA & metadata

**Metadata** (`app/layout.tsx`): `metadata` (title template `%s – Living Flames`, description, OpenGraph, Twitter card, robots, icons, Apple Web App capable with startup images) and `viewport` (theme color `#a42024`, light-only color scheme).

**Manifest** (`app/manifest.ts`): `display: "standalone"`, `orientation: "portrait"`, theme/background colors, 192/512/maskable icons, served at `/manifest.webmanifest`.

**Service worker** (`public/sw.js`, cache `tbcg-pwa-v3`):
- Disabled on localhost.
- Bypasses `/studio/` and `/api/` paths.
- Network-first for navigations (fresh pages when online, falls back to cache or `/`).
- Cache-first for `/_next/static/` and listed static assets.
- Update via `SKIP_WAITING` message; `PwaUpdateBanner` polls `/release.json` every 30 min and on visibility change.

**PWA components** (`components/pwa/`):
- `PwaRegister` — registers `/sw.js` in production (non-localhost), unregisters + clears `tbcg-pwa-*` caches in dev.
- `PwaUpdateBanner` — shows update/install notices; reads release notes from `/release.json`.
- `PwaPullToRefresh` — standalone-mode pull-to-refresh that reloads the page.
- `PwaSplash` — standalone-mode launch splash screen.

**Splash images**: `public/splash/apple-splash-*.png` are generated by `scripts/generate-splash.ts` (`bun run gen:splash`) using `sharp` and local fonts; referenced from the root layout's `appleWebApp.startupImage`.

## Styling & design tokens

`app/globals.css` (Tailwind CSS v4, `@import "tailwindcss"`, `tw-animate-css`, shadcn base CSS):

- CSS variables in `:root` for colors (`--background`, `--foreground`, `--primary` `#a42024`, `--accent` gold `#d4a656`, `--maroon`, `--navy`, `--cream`, etc.), radii, shadows (hard ink offsets, zero blur — neo-brutalist), chart colors, sidebar tokens, `--tracking-normal`, `--spacing`.
- `@layer components` utilities: `.brutal-card*` (border/shadow sizes), `.brutal-press` (active translate), `.brutal-shadow-*`.
- Theme via `@teispace/next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `enableColorScheme`), wrapped in `components/providers/theme.tsx`. No dark-mode CSS variables are defined — the viewport is `colorScheme: "only light"`.
- Fonts: local Sansation (sans), Cormorant Upright (serif), Google Sans Code (mono) via `next/font/local` in `lib/fonts.ts`.

## Lint / typecheck

- Lint: `bun lint` → `biome check` (Biome v2, `domains: { next, react: "recommended" }`, import organization on).
- Format: `bun format` → `biome format --write` (2-space, print width 100).
- TypeScript: no standalone `typecheck` script; `next build` runs type-checking via `tsconfig.json` (strict, `paths: { "~/*": ["./*"] }`).
- Path alias `~/` resolves to the repo root.

## Gotchas / constraints

- **Server-only data access**: `db/index.ts` imports `"server-only"` — Drizzle/Neon access must stay in server code. Server actions are marked `"use server"` (`server/account.ts`, `server/ai.ts`).
- **Neon Auth session reads cookies**: `getUser()` calls `connection()` (from `next/server`) to opt out of static prerendering, then wraps the Neon Auth client in a Proxy. Callers must render inside `<Suspense>` (see `app/(routes)/(landing)/layout.tsx`).
- **`new Date()` in server data helpers**: avoids freezing time at build time under Next.js 16 dynamic rendering. Client-side date formatting is fine (`app/(routes)/(landing)/services/event.ts`, `components/shared/event-status-badge.tsx`).
- **Sanity cache**: `sanityQuery` defaults to `revalidate: 300` (5 minutes) with tag `"sanity"`. Public read API routes send `Cache-Control: public, s-maxage=300, stale-while-revalidate=900`. Client components refetch `/api/*` with `cache: "no-store"` on every mount. Auth (`/api/auth/*`) and ImageKit upload-auth (`/api/imagekit/*`) routes remain uncached.
- **API routes are uncached entry points**: `/api/services`, `/api/events`, `/api/expressions`, `/api/partnership`, `/api/projects`, `/api/projects/[slug]` call Sanity directly on each request.
- **`db:seed` is broken**: references `scripts/seed.ts` which does not exist.
- **`.env.local` contains real credentials** — never commit it; `.env.example` is the template to share.
- **Images**: `next.config.ts` `images.remotePatterns` allows `https://ik.imagekit.io/**` and `cdn.sanity.io`. Sanity images are transformed via `sanity/lib/image.ts#urlFor` (`@sanity/image-url`).
- **React Compiler** (`reactCompiler: true`) and `cacheComponents: true` are enabled — components are memoized/cached by default; don't fight the compiler with unnecessary `useMemo`/`useCallback`.
- **Middleware** (`proxy.ts`): Neon Auth middleware; redirects signed-in users away from auth routes to `/dashboard`; lets `neon_auth_session_verifier` queries through first.

# Living Flames (TBCG)

Web platform and church management dashboard for **The Burning Candle Generation (Living Flames)** in Kudenda, Kaduna.

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack, React 19, React Compiler)
- **Package Manager**: `bun`
- **Auth**: Better Auth (`better-auth`) at `app/api/auth/[...path]/route.ts`, with Email OTP, Google OAuth, and church roles/statuses stored in the `members` table
- **Database**: Neon Serverless Postgres + Drizzle ORM (`db/schema.ts`)
- **CMS**: Sanity v7 + `next-sanity` (`sanity/schemas/`, `sanity/queries/`)
- **Styling**: Tailwind CSS v4 (`app/globals.css`)
- **Bot Protection**: Cloudflare Turnstile (`components/shared/turnstile.tsx`, `lib/turnstile.ts`) + DB-backed rate limiting (`lib/rate-limiter.ts`)
- **Linting & Formatting**: Biome

## Getting Started

1. Copy `.env.example` to `.env.local` and fill in your environment variables.
2. Push the Drizzle schema to Neon:
   ```bash
   bun db:push
   ```
3. Start the development server:
   ```bash
   bun dev
   ```

## Scripts

| Script               | Purpose                                         |
| -------------------- | ----------------------------------------------- |
| `bun dev`            | Start dev server (Turbopack)                    |
| `bun dev:https`      | Start dev server with HTTPS                     |
| `bun build`          | Production build                                |
| `bun typecheck`      | Run TypeScript type checking (`tsc --noEmit`)   |
| `bun start`          | Start production server                         |
| `bun lint`           | Run Biome lint & format checks                  |
| `bun format`         | Format codebase with Biome                      |
| `bun db:push`        | Push Drizzle schema to Neon                     |
| `bun db:generate`    | Generate SQL migrations                         |
| `bun db:migrate`     | Apply SQL migrations                            |
| `bun sanity:typegen` | Extract Sanity schema and generate types        |
| `bun gen:splash`     | Regenerate iOS splash images (`public/splash/`) |
| `bun clean`          | Remove `.next`, `node_modules`, and build cache |

## Dashboard Roles

Roles and approval statuses are managed in `members` and enforced via `lib/dashboard/access-control.ts`:

- `attendee` — Personal overview, QR check-in scan, personal attendance history
- `usher` — Live check-in QR code generation and session management
- `admin` — Member directory (read-only), absences/reminders, partner/sponsor pledges, services, events
- `media` — Services, events, and Sanity Studio access
- `super_admin` — Full access, member approvals, role management, settings, audit log

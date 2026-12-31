# DOC.md — Living Flames (TBCG)

A comprehensive technical documentation of **The Burning Church Global Ministries** member portal & public website.

---

## 1. Project Overview

**Name:** Living Flames (internal project: `living-flames`)
**Organization:** The Burning Church Global Ministries (TBCG)
**Location:** Kudenda, Kaduna, Nigeria
**Author / Developer:** Abdullahi Salihu (aka Osilama / thelastofinusa)

### What it is

Living Flames is a **church management and member portal** built as a **Progressive Web App (PWA)**. It serves two audiences:

1. **The public** (landing website) — discover the church, view services/events/projects, sign up as a member, register for events, and install the PWA on their phone.
2. **Members, ushers, admins, media, and super admins** (dashboard at `/dashboard`) — check in at services, record attendance, track supporters/sponsors, manage members, and view role-specific overviews. Member management (approve, suspend, change role, delete) is super admin only.

### Core purpose

A family of Christ "rooted in the word, formed in Christ, and set ablaze to reflect Him everywhere" needs a digital home where:

- People can register and verify their email to become members.
- Ushers can run QR-code check-in at the entrance.
- Admins can approve members, record payments, and run reports.
- Content (services, events, projects, expressions, social links, site settings) is edited in **Sanity Studio** and published to the site.
- The whole thing works as an installable PWA with offline caching, app splash screens, and pull-to-refresh.

---

## 2. Technology Stack

| Layer                 | Technology                                                              | Purpose                                                                                       |
| --------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Framework**         | Next.js 16.5.3 (App Router, Turbopack, React 19, React Compiler)        | Full-stack React framework                                                                    |
| **Package manager**   | bun@1.3.13                                                              | Dependency installs, scripts                                                                  |
| **Language**          | TypeScript 5 (strict)                                                   | Type safety                                                                                   |
| **Styling**           | Tailwind CSS v4 (`@tailwindcss/turbopack`) + CSS variables              | Utility-first styling, neo-brutalist theme                                                    |
| **Database**          | Neon Serverless Postgres + Drizzle ORM                                  | Relational data (members, attendance, supporters, auth)                                       |
| **Authentication**    | Better Auth (`better-auth`) + `emailOTP` plugin                         | Email/password, Google OAuth, email OTP verification                                          |
| **Email**             | nodemailer via Gmail SMTP (`smtp.gmail.com:587`)                        | Verification OTPs, success emails, member approvals, payment receipts, reminders              |
| **CMS**               | Sanity v7 + `next-sanity`                                               | Content (services, events, projects, expressions, socials, partnership tracks, site settings) |
| **Image uploads**     | ImageKit (`@imagekit/next`)                                             | Avatar uploads                                                                                |
| **Charts**            | Recharts                                                                | Attendance trend charts                                                                       |
| **Animations**        | Motion (Framer Motion)                                                  | Page transitions, counters, mobile menu                                                       |
| **Icons**             | lucide-react + react-icons                                              | Iconography                                                                                   |
| **Forms**             | react-hook-form + zod + `@hookform/resolvers`                           | Form validation                                                                               |
| **Toast**             | shadcn/ui `toast` (custom toast manager)                                | Notifications                                                                                 |
| **QR codes**          | `qrcode.react` + `jsqr`                                                 | Generate & scan check-in QR codes                                                             |
| **PWA**               | Service worker (`public/sw.js`), Web App Manifest, apple splash screens | Installable app, offline, updates                                                             |
| **Lint/format**       | Biome                                                                   | Linting and formatting                                                                        |
| **Analytics**         | `@vercel/analytics`                                                     | Web analytics                                                                                 |
| **AI (optional)**     | OpenAI SDK + `@anthropic-ai/sdk` + `@google/genai`                      | Provider-configurable AI (feature-ready, not wired to UI)                                     |
| **Deployment target** | Vercel                                                                  | Hosting, edge functions, env vars                                                             |

### Next.js 16 flags (in `next.config.ts`)

- `cacheComponents: true`
- `partialPrefetching: true`
- `reactCompiler: true` (React Compiler memoization — no manual `useMemo`/`useCallback` needed)
- `typedRoutes: true`
- `experimental.typedEnv: true`

### Key configuration files

- `next.config.ts` — Next.js config, wrapped by `withKeltra()` (Keltra framework wrapper). Image remote patterns: `ik.imagekit.io` and `cdn.sanity.io`. Headers for `sw.js` and `release.json`.
- `tsconfig.json` — Path alias `~/` → repo root.
- `drizzle.config.ts` — Drizzle migrations limited to `public` schema.
- `sanity.config.ts` — Sanity Studio config, mounted at `/studio`.
- `proxy.ts` — Middleware: protects `/dashboard/*`, redirects signed-in users off auth routes.
- `keltra.config.ts` — Keltra framework config.
- `biome.json` — Biome lint/format rules.
- `AGENTS.md` — Agent instructions (this project's own AGENTS.md).
- `CLAUDE.md` — Claude-specific instructions.

---

## 3. Folder Structure

```
living-flames/
├── app/                          # Next.js App Router
│   ├── (routes)/                 # Route group that wraps all pages in client providers
│   │   ├── client.tsx            # Client-side wrapper: analytics, toaster, PWA, tooltips, Blaze canvas
│   │   └── layout.tsx            # Delegates to client.tsx
│   ├── (auth)/                   # Auth pages: sign-in, sign-up, verify-email, forgot-password
│   │   ├── _components/          # AuthLoading, AuthForm
│   │   ├── forgot-password/
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   └── verify-email/
│   ├── (landing)/                # Public website
│   │   ├── _components/          # footer, header, quick-hero
│   │   ├── (index)/              # Home page (+ beliefs, hero, impact, involve, services)
│   │   ├── about/                # About page (+ practices, story, values, vision)
│   │   ├── install/              # PWA install guide
│   │   ├── layout.tsx            # Landing layout (header/footer with auth state)
│   │   ├── partner/              # Partnership page
│   │   ├── projects/             # Projects listing + [slug] detail
│   │   └── services/             # Services & events (+ [slug], register)
│   ├── dashboard/                # Member dashboard
│   │   ├── (index)/              # Role-based overview (SuperAdmin/Admin/Usher/Media/Attendee)
│   │   ├── attendance/           # QR check-in management
│   │   ├── members/              # Member table + roles
│   │   ├── my-attendance/        # Personal attendance history
│   │   ├── partners/             # Partners page
│   │   ├── projects/             # Projects page
│   │   ├── roles/                # Permission matrix
│   │   ├── scan/                 # QR scanner page
│   │   ├── services/             # Services page
│   │   ├── settings/             # Profile + socials settings
│   │   ├── sponsors/             # Sponsors page
│   │   ├── visitors/             # Visitor management
│   │   ├── notifications/        # Personal notifications
│   │   ├── reports/              # Attendance/giving/member-growth reports
│   │   ├── audit-log/            # Audit log viewer
│   │   ├── layout.tsx            # Dashboard shell (sidebar, header, Suspense)
│   │   └── page.tsx              # (not present — redirect handled by layout)
│   ├── api/                      # API routes
│   │   ├── auth/[...path]/route.ts     # Better Auth handler (GET/POST/PUT/PATCH/DELETE)
│   │   ├── email/verification/send/route.tsx   # Send OTP email (nodemailer + Gmail SMTP)
│   │   ├── email/verification/success/route.tsx # Send verification-success email
│   │   ├── events/route.ts             # Upcoming events from Sanity
│   │   ├── events/[slug]/route.ts      # Single event by slug from Sanity
│   │   ├── events/[slug]/register/route.ts # Event registration (creates event_registrations row)
│   │   ├── expressions/route.ts        # All expressions from Sanity
│   │   ├── imagekit/auth/route.ts      # ImageKit upload auth (admin/super admin)
│   │   ├── imagekit/avatar-auth/route.ts # ImageKit avatar upload auth (verified users)
│   │   ├── partnership/route.ts        # Partnership tracks from Sanity
│   │   ├── projects/route.ts           # Projects + categories from Sanity
│   │   ├── projects/[slug]/route.ts    # Single project by slug
│   │   ├── projects/options/route.ts   # Project options (slug/title/code)
│   │   ├── services/route.ts           # All services from Sanity
│   │   ├── socials/route.ts            # Social links from Sanity
│   │   └── site-settings/route.ts      # Site settings from Sanity
│   ├── globals.css               # Tailwind CSS v4, CSS variables, brutal-card utilities
│   ├── layout.tsx                # Root layout (metadata, viewport, PwaSplash, fonts)
│   ├── manifest.ts               # PWA web app manifest
│   ├── not-found.tsx             # 404 page
│   ├── error.tsx                 # 500 error page
│   ├── privacy/page.tsx          # Privacy notice page
│   ├── studio/[[...tool]]/page.tsx # Sanity Studio mount
│   └── sw.js                     # Service worker (network-first nav, cache-first static)
├── components/
│   ├── canvasui/blaze.tsx        # Blaze WebGL canvas component
│   ├── chanhdai/icon-swap.tsx    # Icon swap (menu open/close)
│   ├── dashboard/                # Dashboard-specific components
│   │   ├── account-menu.tsx      # Avatar + sign-out dropdown in sidebar
│   │   ├── attendance-session.tsx # QR code session (start/stop, rotate, absent list, reminders)
│   │   ├── badges.tsx            # MemberStatusBadge, RoleBadge
│   │   ├── breadcrumbs.tsx       # Dashboard breadcrumbs
│   │   ├── charts.tsx            # AttendanceChart (recharts)
│   │   ├── checkin-scanner.tsx   # Camera QR scanner (jsqr) + manual code entry
│   │   ├── header.tsx            # Dashboard header (avatar upload, profile, sign-out, theme)
│   │   ├── members-table.tsx     # Member list with approve/suspend/role-change/notes
│   │   ├── my-attendance.tsx     # Personal attendance history viewer
│   │   ├── nav-config.ts         # Dashboard navigation groups + role filtering
│   │   ├── not-allowed.tsx       # Role-gate denied UI
│   │   ├── overviews.tsx         # Role-based dashboard overviews (5 roles)
│   │   ├── page-header.tsx       # Page header (eyebrow, title, description, actions)
│   │   ├── partners-list.tsx     # Partners list with stats
│   │   ├── sponsors-list.tsx     # Sponsors list with stats
│   │   ├── role-gate.tsx         # Section access guard
│   │   ├── settings-form.tsx     # Profile settings + socials list
│   │   ├── sidebar-nav.tsx       # Sidebar navigation (role-filtered)
│   │   ├── sign-in-redirect.tsx  # Sign-in prompt when not authenticated
│   │   ├── skeleton.tsx          # Dashboard loading skeletons (role-aware)
│   │   ├── stat-card.tsx         # KPI stat card
│   │   ├── visitors-manager.tsx  # Visitor management (status, convert to member)
│   │   ├── member-notes-dialog.tsx # Private staff notes dialog
│   │   ├── notifications-list.tsx # Personal notifications list
│   │   ├── reports-charts.tsx    # Reports charts (attendance, giving, giving by project, member growth)
│   ├── email/                    # React Email templates
│   │   ├── parent.tsx            # Base email layout
│   │   ├── verification-otp.tsx  # OTP verification email
│   │   └── verification-success.tsx # Verification success email
│   ├── providers/
│   │   ├── auth-state.tsx        # AuthStateProvider (signed-in decided once on server)
│   │   ├── theme.tsx             # ThemeProvider (@teispace/next-themes, light+dark)
│   │   └── toggle.tsx            # useToggle hook (mobile menu state)
│   ├── pwa/                      # PWA components
│   │   ├── pwa-pull-to-refresh.tsx # Standalone-mode pull-to-refresh
│   │   ├── pwa-register.tsx      # PWA registration
│   │   ├── pwa-splash.tsx        # Apple splash screen on standalone launch
│   │   └── pwa-update-banner.tsx # Service worker update notification
│   ├── reui/                     # Custom "reui" primitives (Frame, FramePanel, etc.)
│   │   ├── autocomplete.tsx
│   │   └── frame.tsx             # Frame, FramePanel, FrameHeader, FrameFooter, FrameTitle, FrameDescription
│   ├── sanilty/project-code.tsx  # Sanity custom input for project codes
│   ├── shadcn/                   # shadcn/ui components (50+): accordion, alert, button, card, etc.
│   ├── shared/                   # Cross-cutting shared components
│   │   ├── back-button.tsx
│   │   ├── container.tsx         # Responsive Container (cva)
│   │   ├── counter.tsx           # Animated counting number (motion)
│   │   ├── detail-main-content.tsx # About/purpose/gallery layout for detail pages
│   │   ├── event-status-badge.tsx # Scheduled / happening-now / concluded / postponed
│   │   ├── eyebrow.tsx           # Small uppercase label above headings
│   │   ├── logo.tsx              # Site logo (favicon + text)
│   │   ├── map.tsx               # Lazy Google Maps embed
│   │   ├── not-found.tsx         # Shared 404
│   │   ├── show.tsx              # Conditional render signed-in/signed-out
│   │   ├── skip-link.tsx         # Skip to main content link
│   │   └── verify-email.tsx      # Verify-email dialog/form
├── config/
│   └── site.config.ts            # siteConfig: title, slogan, description, map, author, url
├── constants/
│   ├── auth.ts                   # copyByType (auth form copy per form type)
│   └── navigation.ts             # navItems (public nav) + navItemsData helper
├── db/
│   ├── index.ts                  # Drizzle db instance (Neon serverless pool, proxy)
│   └── schema.ts                 # Full Drizzle schema (auth + members + attendance + supporters + system)
├── drizzle/                      # SQL migrations (generated by drizzle-kit)
├── hooks/
│   ├── use-flame-colors.ts
│   ├── use-highlighted-code.ts
│   ├── use-mobile.ts
│   └── use-require-verified.ts   # Gate actions behind email verification
├── lib/
│   ├── ai.ts                     # AI providers: OpenAI, Claude, Gemini, Ollama (feature-ready)
│   ├── auth/
│   │   ├── auth.ts               # Better Auth instance (emailOTP, Google, databaseHooks)
│   │   ├── client.ts             # authClient + useSession + signOut (client-side)
│   │   ├── ensure-member.ts      # ensureMember() + superAdminEmails()
│   │   └── server.ts             # Legacy Neon Auth (unused, kept for reference)
│   ├── dashboard/
│   │   ├── access.ts             # getDashboardViewer, requireAuth, requireSuperAdmin, requireApproved, requireAccess
│   │   ├── access-control.ts     # SECTION_ACCESS role matrix + SECTION_LABELS
│   │   ├── actions.ts            # Server actions: profile, members, supporters, settings, notifications, preview role, notes
│   │   ├── attendance.ts         # Server actions: issueCheckInCode, submitCheckIn, markMemberAttendance, addVisitor, closeAttendanceSession, setVisitorStatus, convertVisitorToMember, getVisitorSessionOptions, getVisitors
│   │   ├── checkin-server.ts     # HMAC-signed check-in codes (SHA-256, per-session salt, time windows)
│   │   ├── checkin.ts            # Check-in data types, URL building, parsing, expiry
│   │   ├── data.ts               # Data queries: members, attendance snapshot, roster, supporters, impact counts, notifications, audit log
│   │   ├── next-service.ts       # pickNextService() (next weekly service by weekday)
│   │   ├── preview.ts            # PREVIEW_COOKIE (tbcg:preview_role) — read side
│   │   ├── reference.ts          # makeReferenceCode() (TBCG-PT-XXXX / TBCG-SP-XXXX)
│   │   ├── reminders.ts          # Absentee reminder emails
│   │   ├── reports.ts            # Reports data (attendance, giving, member growth)
│   │   ├── roles.ts              # ROLES, ROLE_META, ROLE_ITEMS, PERMISSIONS, PERMISSION_MATRIX
│   │   ├── side-effects.ts       # audit() + notifyUsers() + notifyRoles()
│   │   ├── social-actions.ts     # Server actions: create/update/delete social links in Sanity
│   │   └── types.ts              # Role, MemberStatus, Member, ChurchService, Supporter, SessionRosterEntry
│   ├── data/services.ts          # getServices() / getServiceById() mapping Sanity → ChurchService
│   ├── email.ts                  # sendEmail() via nodemailer + Gmail SMTP, logs to email_log
│   ├── fonts.ts                  # fontVariables() — Sansation, Cormorant Upright, Google Sans Code
│   ├── highlighter.tsx           # Shiki code highlighter
│   ├── mock.ts                   # Mock data (events)
│   ├── rate-limiter.ts           # In-memory rate limiter (5 req/hour default)
│   ├── utils.ts                  # cn(), getDiceBearAvatarUrl(), baseUrl(), safeNext(), isActivePath(), getInitials(), sleep(), buildHref()
│   └── validators/
│       ├── auth.ts               # Zod schemas: signUp, signIn, forgotPassword, verifyEmail
│       ├── event-registration.ts # Zod schema for event registration
│       ├── member-note.ts        # Zod schema for member notes
│       ├── visitor.ts            # Zod schemas for visitor input and status
│       └── index.ts              # schema map + SchemaKey + SchemaType
├── public/
│   ├── fonts/                    # Sansation, CormorantUpright, GoogleSansCode (self-hosted)
│   ├── icons/                    # favicon, apple-touch-icon, maskable, 192/512
│   ├── splash/                   # Apple splash screens (5 sizes)
│   ├── sw.js                     # Service worker
│   ├── release.json              # PWA update release notes (version + highlights)
│   ├── about-01.jpg, about-02.jpg
│   ├── home-01.JPG, home-02.jpg
│   └── opengraph.webp
├── sanity/                       # Sanity Studio content
│   ├── env.ts                    # apiVersion, dataset, projectId (from env vars)
│   ├── index.ts                  # schema export (all document types)
│   ├── lib/
│   │   ├── client.ts             # readClient (next-sanity, published perspective, no CDN)
│   │   ├── fetch.ts              # sanityQuery() wrapper (revalidate 300s, "sanity" tag)
│   │   ├── generator.ts          # generateProjectCode() (PRJ-XXXXX)
│   │   └── image.ts              # urlFor() (@sanity/image-url builder)
│   ├── queries/                  # GROQ queries + types
│   │   ├── event.query.ts        # queryAllEvents, queryUpcomingEvents, queryEventBySlug, queryEventSlugs
│   │   ├── expressions.query.ts  # queryAllExpressions, queryExpressionBySlug, queryExpressionOptions
│   │   ├── partnershipTrack.query.ts # queryPartnershipTracks
│   │   ├── project.query.ts      # queryAllProjects, queryProjectBySlug, queryProjectOptions, queryProjectCategories
│   │   ├── service.query.ts      # queryActiveServices, queryAllServices, queryServiceBySlug, queryServiceOptions
│   │   ├── socials.query.ts      # queryAllSocials
│   │   └── siteSettings.query.ts # querySiteSettings
│   ├── schemas/                  # Sanity document schemas
│   │   ├── blockContentType.ts   # Portable Text block content
│   │   ├── event.schema.ts       # Events (dated gatherings)
│   │   ├── expressions.schema.ts # Expressions (ministry tracks, e.g. School of Destiny)
│   │   ├── partnershipTrack.schema.ts # Partnership tracks
│   │   ├── project.schema.ts     # Projects (code, category, timeline, gallery, progress)
│   │   ├── projectCategory.schema.ts # Project categories
│   │   ├── service.schema.ts     # Services (weekly gatherings, attendance tracking)
│   │   ├── siteSettings.schema.ts # Site settings (title, slogan, description, map)
│   │   └── social.schema.ts      # Social media links
│   ├── structure.ts              # Sanity Studio structure (Gatherings, Projects, Partnership Tracks, Social Media)
│   ├── config.ts                 # Sanity config (basePath /studio, visionTool, structureTool)
│   └── types.ts                  # Generated Sanity types (sanity.typegen)
├── scripts/
│   └── generate-splash.ts        # Regenerates iOS splash images
├── server/
│   ├── account.ts                # deleteAccount() server action
│   └── ai.ts                     # AI provider CRUD (aiProviders table)
├── .env.example                  # Example environment variables
├── .env.local                    # Real credentials (never committed)
├── package.json                  # Scripts + dependencies
├── README.md                     # (stale — describes old Neon Auth / RBAC)
├── AGENTS.md                     # Agent instructions (kept in sync by next dev)
├── CLAUDE.md                     # Claude-specific instructions
├── drizzle.config.ts             # Drizzle config
├── next.config.ts                # Next.js config
├── proxy.ts                      # Middleware
├── sanity.config.ts              # Sanity Studio config
├── sanity.cli.ts                 # Sanity CLI entry
├── sanity.types.ts               # Generated Sanity types
├── schema.json                   # Sanity schema JSON
├── skills-lock.json              # Locked skills
├── TODO.md                       # TODO list (excluded from this doc)
└── tsconfig.json                 # TypeScript config
```

---

## 4. Database Schema (Drizzle ORM, Neon Postgres)

All tables live in the `public` schema. Money is stored as **integer kobo** (1 NGN = 100 kobo) as `bigint` in "number" mode so large project totals fit.

### 4.1 Better Auth tables (authentication)

These are consumed by Better Auth's Drizzle adapter. The old Neon Auth setup is fully removed; only the unused `lib/auth/server.ts` remains as dead code.

| Table          | Key columns                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------- |
| `user`         | `id` (text PK), `name`, `email` (unique), `emailVerified`, `image`, `createdAt`, `updatedAt`    |
| `session`      | `id`, `expiresAt`, `token` (unique), `userId` → `user.id` (cascade), IP/user agent              |
| `account`      | `id`, `accountId`, `providerId` (google/email-password), `userId` (cascade), tokens, `password` |
| `verification` | `id`, `identifier`, `value`, `expiresAt` (for email OTP / password reset)                       |

### 4.2 Enums (pgEnum)

- `member_role`: `super_admin`, `admin`, `usher`, `media`, `attendee`
- `member_status`: `pending`, `approved`, `rejected`, `suspended`
- `gathering_type`: `service`, `event`, `expression`
- `session_status`: `open`, `closed`
- `attendance_method`: `scan`, `manual`, `ticket`
- `attendance_status`: `present`, `excused`
- `visitor_status`: `new`, `contacted`, `joined`, `not_interested`
- `note_kind`: `general`, `follow_up`
- `registration_status`: `registered`, `waitlisted`, `cancelled`
- `supporter_type`: `partner`, `sponsor`
- `supporter_plan`: `weekly`, `monthly`, `one_time`
- `supporter_status`: `pledged`, `confirmed`, `declined`, `cancelled`
- `supporter_source`: `web`, `admin`
- `delivery_status`: `sent`, `failed`
- `notification_type`: `registration`, `approval`, `pledge`, `payment_confirmed`, `event_registration`, `absentee`, `system`

### 4.3 People tables

- **`members`** — One row per registered person. `userId` PK references `user.id`. Fields: `fullName`, `phone`, `birthday`, `location`, `address`, `role` (default attendee), `status` (default pending), `statusReason`, `approvedAt`, `approvedBy`, `privacyConsentAt` (defaults to now — see gotcha #4), `emailReminders` (default true). Indexes on `role` and `status`. Created by `ensureMember()` on first auth; super-admin emails are auto-approved, everyone else starts pending.
- **`member_notes`** — Private staff notes (admin/super admin only). Links to member, optional author, optional attendance session, `kind` (general/follow_up), `body`.
- **`visitors`** — First-timers/guests added by ushers (not members). Fields: `fullName`, `phone`, `email`, `status`, `note`, `firstSessionId`, `addedBy`, `convertedMemberId`.

### 4.4 Attendance tables

- **`attendance_sessions`** — One session = one gathering on one date. `sourceType` (service/event/expression) + `sourceId` (Sanity `_id`) + `sessionDate` (unique per day). `tokenSalt` (random per-session salt for HMAC codes). `status` open/closed, `autoCloseAt` (lazy close), `headcount`, `openedBy`, `closedBy`, `notes`.
- **`attendance_records`** — Exactly one subject per record: `memberId` XOR `visitorId` (check constraint). `sessionId` → sessions (cascade), `status` (present/excused), `method` (scan/manual/ticket), `markedBy`, `note`, `checkedInAt`. Unique per (session, member) and (session, visitor).
- **`reminders`** — One absentee reminder per person per session. `sessionId`, `memberId`, `sentBy`.

### 4.5 Events table

- **`event_registrations`** — Registrations for Sanity events. Guests can register without an account (`memberId` null). `eventId`, `eventTitle`, `eventStartsAt`, `fullName`, `email` (lower-cased), `phone`, `partySize`, `status` (registered/waitlisted/cancelled), `ticketCode` (unique), `answers` (jsonb), `addedBy`, `reminderSentAt`, `cancelledAt`, `consentAt`. Capacity checked in a transaction; overflow is waitlisted. Unique per (eventId, email).

### 4.6 Supporters tables

- **`supporters`** — Every sponsor/partner pledge. Site takes no payments; status moves `pledged` → `confirmed` when an admin records the first payment. Fields: `type` (partner/sponsor), `projectId` (Sanity _id, required for sponsors), `projectTitle`, `memberId`, `fullName`, `email`, `phone`, `plan` (weekly/monthly/one_time), `intendedAmountKobo`, `anonymous`, `showPublicly`, `message`, `referenceCode` (unique, e.g. TBCG-SP-7K2Q), `status`, `source` (web/admin), `supportingSince`, `confirmedAt`, `confirmedBy`, `declinedReason`, `consentAt`. Check: sponsors must have a projectId.
- **`supporter_payments`** — Ledger of money received (recorded by admin after checking the bank). `supporterId` → supporters (cascade), `amountKobo` (>0), `paidAt`, `bankReference`, `note`, `recordedBy`.

### 4.7 System tables

- **`notifications`** — In-app notifications, one row per recipient (fan-out). `userId` → user (cascade), `type`, `title`, `body`, `href`, `readAt`. Index on (userId, readAt, createdAt).
- **`audit_log`** — Append-only record of sensitive actions. `actorId`, `action` (e.g. `member.role_changed`), `targetType`, `targetId`, `meta` (before/after jsonb). Indexes on createdAt and actorId.
- **`email_log`** — Every transactional email sent. `toEmail`, `template`, `subject`, `status` (sent/failed), `providerId`, `error`, `relatedType`, `relatedId`.
- **`app_settings`** — Single-row settings (id always 1). Church profile, QR refresh (15/30/60/120s), window open/close minutes, auto-close hours, manual marking toggle, absences-from-approval, bank details (name, account name, number), reference prefix (default TBCG), registration paused flag, notification emails array, notify toggles, weekly summary, absentee emails, `updatedBy`, `updatedAt`. Check constraint `id = 1`.
- **`ai_usage`** — Free AI credits per visitor per day (visitorId, feature, day, count). Composite PK.
- **`ai_providers`** — AI chat provider config for failover (provider, model, enabled, fallbackOrder).

### 4.8 How data flows between DB and Sanity

- **Sanity** is the CMS for public content: services, events, expressions, projects, categories, partnership tracks, social links, site settings.
- **Postgres/Drizzle** is the system of record for people, attendance, supporters, notifications, audit log, settings.
- Attendance sessions store `sourceId` = Sanity `_id` of the service/event/expression, plus a `sourceTitle` snapshot so history still reads if Sanity content is renamed.
- Supporters store `projectId` = Sanity `_id` of the project they support.
- Event registrations store `eventId` = Sanity `_id` of the event.

---

## 5. Authentication (Better Auth)

### 5.1 Setup (`lib/auth/auth.ts`)

- Uses `betterAuth` with `drizzleAdapter(db, { provider: "pg", schema })`.
- `baseURL` resolves from `BETTER_AUTH_URL`, else Vercel production URL, else `http://localhost:3000`. Empty values are ignored so a copied `.env.example` cannot override the Vercel production fallback.
- `trustedOrigins` includes baseURL, localhost, Vercel URLs.
- **Google OAuth** configured only when `GOOGLE_CLIENT_ID`/`GOOGLE_SECRET` exist. Account linking enabled for google + email-password.
- **Email/password** enabled with `requireEmailVerification: true`.
- **`emailOTP` plugin**: `sendVerificationOnSignUp: true`. OTPs sent via `fetch` to `/api/email/verification/send` (nodemailer + Gmail SMTP). `sendVerificationOTP` throws if Gmail creds missing.
- **`databaseHooks.user.create.after`**: calls `ensureMember(created)` to create the `members` row.
- **Auth middleware hook**: blocks sign-up with super-admin emails via email/password — they must use "Continue with Google" (prevents pre-registering super-admin emails with a password).
- Session cookie cache: enabled, maxAge 5 minutes.
- Exports `Session` and `User` types.

### 5.2 Client (`lib/auth/client.ts`)

- `"use client"`. `authClient = createAuthClient(auth as any)`.
- `useSession()` hook — polls `authClient.getSession()` on mount, returns `{ data, isPending, isRefetching: false, error: null, refetch }`.
- `signOut(redirect?)` — calls `authClient.signOut()` then `location.assign()` (full load to drop cached signed-in pages).

### 5.3 Server-side dashboard access (`lib/dashboard/access.ts`)

- `getDashboardViewer()` (cached with `cache()`): calls `auth.api.getSession()` with `disableCookieCache: true`, then loads the `members` row. If missing, calls `ensureMember()`. Promotes super-admin emails to `super_admin`/`approved` if needed. Returns a `DashboardViewer` with `role`, `baseRole`, `status`, `emailVerified`, profile fields, initials. Uses `withDbRetry` (2 retries, 150ms delay).
- `requireSuperAdmin()` — real `baseRole` must be super_admin.
- `requireAuth()` — signed in, not suspended/rejected.
- `requireApproved()` — approved member or super admin.
- `requireAccess(section)` — approved + `canAccess(role, section)`.
- DB access retries on failure (Neon can be flaky).

### 5.4 Role model

Roles: `super_admin` > `admin` > `usher` > `media` > `attendee`.

- Everyone registers as `attendee` + `pending`.
- Super admins (from `SUPER_ADMIN_EMAILS`) are `super_admin` + `approved` on registration.
- Super admins assign roles and approve members via the dashboard. Admins can view members but cannot modify them.
- Super admins can "View as" other roles via a cookie (`tbcg:preview_role`) — never touches the DB.

### 5.5 Section access matrix (`lib/dashboard/access-control.ts`)

| Section                                                | Allowed roles             |
| ------------------------------------------------------ | ------------------------- |
| overview, scan, my-attendance, settings, notifications | everyone                  |
| members                                                | super_admin, admin        |
| roles                                                  | super_admin               |
| attendance                                             | super_admin, admin, usher |
| services                                               | super_admin, admin, media |
| projects                                               | super_admin               |
| sponsors, partners                                     | super_admin, admin        |
| reports                                                | super_admin, admin        |
| visitors                                               | super_admin, admin, usher |
| audit-log                                              | super_admin               |

### 5.6 Middleware (`proxy.ts`)

- Protects `/dashboard/:path*` — redirects unsigned-in to `/sign-in`.
- Redirects signed-in users off `/sign-in`, `/sign-up`, `/forgot-password` to `/dashboard`.
- Note: auth routes in the app are actually under `/(auth)/*` (e.g. `/sign-in`), and the middleware matcher lists `/forget-password` (the app uses `/forgot-password` — minor mismatch).

### 5.7 Auth routes

- `app/api/auth/[...path]/route.ts` — exposes Better Auth handler for GET/POST/PUT/PATCH/DELETE (sign-in, sign-up, email OTP, social sign-in, session, etc.).
- Pages: `sign-in`, `sign-up`, `verify-email`, `forgot-password` — all use the shared `AuthForm` component (`components/(auth)/_components/submit.tsx`) with zod validation, Google OAuth, email OTP, toast errors, "last used method" memory in localStorage.
- `verify-email` flow: sign-up sends OTP → user enters code → `authClient.emailOtp.verifyEmail()` → sends verification-success email → redirects to `/dashboard`.
- `forgot-password` flow: request code → reset with OTP + new password → auto sign-in.

### 5.8 Privacy consent

Sign-up requires a consent checkbox ("I accept the Privacy Notice and consent to its terms"). `privacyConsentAt` is set to `now()` at registration and updated on `completeRegistration()`.

---

## 6. Sanity CMS — What's Rendered from Sanity

Sanity is the headless CMS for all public-facing content. Content is fetched via GROQ queries in `sanity/queries/*.query.ts`, wrapped by `sanityQuery()` (`sanity/lib/fetch.ts`) which sets `next: { revalidate: 300, tags: ["sanity"] }`.

### 6.1 Sanity schemas (`sanity/schemas/`)

| Schema             | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `service`          | Recurring weekly gatherings (e.g. Saturday Service). Fields: title, slug, expression (ref), description, weekday, startTime/endTime (HH:mm), location (name/mapProvider/mapUrl), featured, `attendanceEnabled`, isActive, order. Custom validation prevents more than one featured active service and duplicate display orders.                                                                                                                                                              |
| `event`            | Dated/one-off gatherings (conferences, outreaches). Fields: title, slug, summary, expression (ref), startsAt/endsAt, venue, location, registrationEnabled, registrationClosesAt, capacity, about, bannerImage, featured, isCancelled.                                                                                                                                                                                                                                                        |
| `expression`       | Ministry tracks/expressions (e.g. School of Destiny, ITYAC). Fields: title, slug, order, tagline, schedule (Weekly/Monthly/Yearly), description, image.                                                                                                                                                                                                                                                                                                                                      |
| `project`          | Kingdom projects. Fields: code (auto PRJ-XXXXX), title, slug, category (ref), status (planned/active/completed/paused), summary, location, timeline (start/end date), bannerImage, about (Portable Text), purpose (heading/description/objectives), gallery, progress (percentage, milestones). `raisedAmount`, `goalAmount`, and `supportersCount` are computed from Neon `supporter_payments`, not stored in Sanity — do not enter them in Sanity (would create a second source of truth). |
| `projectCategory`  | Categories for filtering projects.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `partnershipTrack` | Partnership tracks (Monthly Partner, etc.) with perks and order.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `social`           | Social media links (platform, url, isActive, description, order).                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `siteSettings`     | Editable site copy: title, slogan, description, map direction/embed URLs.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `blockContentType` | Reusable Portable Text block content.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

### 6.2 Sanity queries (`sanity/queries/`)

Each query file exports typed results and functions:

- **`service.query.ts`** — `queryActiveServices()` (isActive != false, ordered featured desc, order asc), `queryAllServices()`, `queryServiceBySlug(slug)`, `queryServiceOptions()`. Projection includes `expression->` dereferenced.
- **`event.query.ts`** — `queryAllEvents()`, `queryUpcomingEvents()` (defined startsAt), `queryEventBySlug(slug)`, `queryEventSlugs()`. Projection includes `bannerImage.asset->` with dimensions/lqip.
- **`expressions.query.ts`** — `queryAllExpressions()`, `queryExpressionBySlug(slug)`, `queryExpressionOptions()`.
- **`project.query.ts`** — `queryAllProjects()` (featured desc), `queryProjectBySlug(slug)`, `queryProjectOptions()`, `queryProjectCategories()`. Projection includes `category->title`, `bannerImage.asset->`, `gallery[]`, `progress.milestones[]`.
- **`socials.query.ts`** — `queryAllSocials({ onlyActive })`. Active-only by default.
- **`partnershipTrack.query.ts`** — `queryPartnershipTracks()`.
- **`siteSettings.query.ts`** — `querySiteSettings()`.

### 6.3 API routes that serve Sanity content

| Route                   | Query                                                                                             | Cache                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `/api/services`         | `queryAllServices()`                                                                              | `s-maxage=300, stale-while-revalidate=900`      |
| `/api/events`           | `queryUpcomingEvents()`                                                                           | `s-maxage=300, swr=900`                         |
| `/api/events/[slug]`    | `queryEventBySlug(slug)`                                                                          | `s-maxage=300, swr=900` (404 = no-store)        |
| `/api/expressions`      | `queryAllExpressions()`                                                                           | `s-maxage=300, swr=900`                         |
| `/api/projects`         | `queryAllProjects()` + `queryProjectCategories()` (or `queryProjectOptions()` if `scope=options`) | `s-maxage=300, swr=900`                         |
| `/api/projects/[slug]`  | `queryProjectBySlug(slug)`                                                                        | `s-maxage=300, swr=900` (404 = no-store)        |
| `/api/projects/options` | `queryProjectOptions()`                                                                           | `s-maxage=300, swr=900`                         |
| `/api/socials`          | `queryAllSocials({ onlyActive: !includeInactive })`                                               | `s-maxage=300` or `no-store` if includeInactive |
| `/api/site-settings`    | `querySiteSettings()`                                                                             | `s-maxage=300, swr=900`                         |
| `/api/partnership`      | `queryPartnershipTracks()`                                                                        | `s-maxage=300, swr=900`                         |

### 6.4 What is rendered from Sanity on the frontend

**Landing pages:**

- **Home** (`/`): Hero, Impact, Beliefs, Services, Involved sections (static components; some may pull from Sanity via API routes client-side with `cache: "no-store"`).
- **Services** (`/services`): `ServiceSchedule`, `EventsSection`, `Expressions`, `FindUs` — fetches services/events/expressions from `/api/*`.
- **Services detail** (`/services/[slug]`): Single event page with banner, about, venue, registration, map. Data from `/api/events/[slug]`.
- **Event registration** (`/services/[slug]/register`): Client form POSTs to `/api/events/[slug]/register`. Creates `event_registrations` row with capacity check and waitlisting.
- **Projects** (`/projects`): Fetches all projects + categories from `/api/projects`, renders filter pills and project cards.
- **Project detail** (`/projects/[slug]`): Fetches single project from `/api/projects/[slug]`, renders banner, gallery, progress, milestones, purpose, timeline, map.
- **About** (`/about`): Vision, Story, Values, Practices (static components).
- **Partner** (`/partner`): Partnership tracks from `/api/partnership`.
- **Footer**: Social links from `/api/socials` (with fallback links if Sanity unavailable).

**Dashboard:**

- Services feed attendance check-in (`getServices()` → `queryActiveServices()`).
- Projects shown on overviews (fetch from `/api/projects` with `cache: "no-store"`).
- Socials shown on settings page.
- Site settings not yet consumed by the frontend (Sanity schema exists but `siteConfig.ts` is hard-coded).

**Sanity Studio** (`/studio`): Mounted at `app/studio/[[...tool]]/page.tsx`. Structure organizes content into Gatherings (services, events, expressions), Projects (projects, categories), Partnership Tracks, Social Media Links. Vision plugin enabled for GROQ querying. `connection()` called to opt out of static prerendering.

### 6.5 Image handling

- `sanity/lib/image.ts` — `urlFor()` using `@sanity/image-url` with projectId/dataset.
- Next.js `images.remotePatterns` allows `cdn.sanity.io` and `ik.imagekit.io`.
- Sanity images transformed via `urlFor()` with width/height/fit/auto/quality.

### 6.6 GROQ dereferencing rules

- Sanity references are dereferenced with `->` in queries, e.g. `expression -> { _id, title, slug, schedule }`, `category -> title`, `asset -> { ... }`.
- Result types in `sanity/queries/*.query.ts` omit raw `_ref` fields and expose dereferenced values. When writing a new query, project `->` fields into plain objects; do not return `_type: "reference"` blobs to the frontend.

---

## 7. Pages — Detailed Breakdown

### 7.1 Public landing pages

| Page               | Path                        | Description                                                |
| ------------------ | --------------------------- | ---------------------------------------------------------- |
| Home               | `/`                         | Hero, Impact, Beliefs, Services, Involved sections         |
| About              | `/about`                    | Vision, Story, Values, Practices + map                     |
| Services & Events  | `/services`                 | Service schedule, events, expressions, find-us map         |
| Event detail       | `/services/[slug]`          | Single event page with registration                        |
| Event registration | `/services/[slug]/register` | Register for event (ticket code, waitlist)                 |
| Projects           | `/projects`                 | Project listing with category filters                      |
| Project detail     | `/projects/[slug]`          | Full project page: banner, gallery, progress, milestones   |
| Partner            | `/partner`                  | Partnership tracks + perks                                 |
| Install            | `/install`                  | PWA install guide (iOS/Android/Desktop steps)              |
| Privacy            | `/privacy`                  | Privacy notice (data collection, use, consent)             |
| Sign in            | `/sign-in`                  | Email/password + Google OAuth                              |
| Sign up            | `/sign-up`                  | Register (creates pending member) + sends verification OTP |
| Verify email       | `/verify-email`             | Enter OTP to verify email                                  |
| Forgot password    | `/forgot-password`          | Request reset code, reset with OTP + new password          |

**Landing layout** (`app/(routes)/(landing)/layout.tsx`):

- `HeaderWithAuth` inside `Suspense` — fetches `getDashboardViewer()` to determine `canAccessStudio` (admin/super_admin). Shows Studio link for staff.
- `FooterWithAuth` — fetches viewer + `queryAllSocials({ onlyActive: true })`.
- `Show` component conditionally renders signed-in/signed-out UI (Log in/Join vs Dashboard/Studio).
- Auth state decided once on server via `AuthStateProvider`.

### 7.2 Dashboard pages

All dashboard pages are under `/dashboard/*`, wrapped by `app/(routes)/dashboard/layout.tsx` (sidebar + header + Suspense loading shell) and `RoleGate` (section access control). Each page sets `export const instant = false` (opts out of instant prerendering because `getDashboardViewer()` calls `connection()`).

| Page              | Path                       | Section       | Access                    | Description                                                                |
| ----------------- | -------------------------- | ------------- | ------------------------- | -------------------------------------------------------------------------- |
| Overview          | `/dashboard`               | overview      | everyone                  | Role-based overview (SuperAdmin/Admin/Usher/Media/Attendee)                |
| Scan              | `/dashboard/scan`          | scan          | everyone                  | QR scanner + manual code check-in                                          |
| My attendance     | `/dashboard/my-attendance` | my-attendance | everyone                  | Personal attendance history + rate                                         |
| Members           | `/dashboard/members`       | members       | super_admin, admin        | Member table: view for all, approve/suspend/change role (super_admin only) |
| Roles & Access    | `/dashboard/roles`         | roles         | super_admin               | Permission matrix + role counts                                            |
| Attendance        | `/dashboard/attendance`    | attendance    | super_admin, admin, usher | Open check-in sessions, QR codes, absent reminders                         |
| Visitors          | `/dashboard/visitors`      | visitors      | super_admin, admin, usher | Visitor management + convert to member                                     |
| Notifications     | `/dashboard/notifications` | notifications | everyone                  | Personal notifications list                                                |
| Reports           | `/dashboard/reports`       | reports       | super_admin, admin        | Attendance/giving/member-growth charts                                     |
| Audit Log         | `/dashboard/audit-log`     | audit-log     | super_admin               | Append-only sensitive action log                                           |
| Services & Events | `/dashboard/services`      | services      | super_admin, admin, media | Services listing with attendance status                                    |
| Projects          | `/dashboard/projects`      | projects      | super_admin               | Projects listing with progress                                             |
| Sponsors          | `/dashboard/sponsors`      | sponsors      | super_admin, admin        | Sponsors list + confirm payments                                           |
| Partners          | `/dashboard/partners`      | partners      | super_admin, admin        | Partners list + confirm payments                                           |
| Settings          | `/dashboard/settings`      | settings      | everyone                  | Profile settings + socials list                                            |

**Dashboard layout** (`app/(routes)/dashboard/layout.tsx`):

- `DashboardShell` calls `getDashboardViewer()` — if null, renders `SignInRedirect`.
- Shows pending count badge on members nav item (super_admin only).
- Sidebar with logo, role-filtered nav (`navForRole(role)`), account menu (avatar + sign-out).
- Main content area with `Container size="lg"`.
- Wrapped in `<Suspense fallback={<DashboardLoadingShell />}>`.

**Role-based overviews** (`components/dashboard/overviews.tsx`):

- **SuperAdminOverview**: Members (approved/pending), last service present count, sponsors/partners total, attendance chart, pending approvals list, next service card, projects card. "Open check-in" action.
- **AdminOverview**: Last service, absent members count, new sponsors/partners, attendance chart, latest requests, next service, upcoming list.
- **UsherOverview**: Next service card (show check-in code), present last service, expected next, "How it works" + scan button.
- **MediaOverview**: Last service, first project progress, sponsors count, next gathering, upcoming list, scan button.
- **AttendeeOverview**: Next service card (scan to check in), attendance rate %, last attended, projects card, upcoming list.

### 7.3 Shared page components

- `PageHeader` (`components/dashboard/page-header.tsx`): eyebrow, title, description, action buttons.
- `StatCard` (`components/dashboard/stat-card.tsx`): label, value, hint, icon, highlight variant.
- `RoleBadge` / `MemberStatusBadge` (`components/dashboard/badges.tsx`): colored badges.
- `DashboardBreadcrumbs` — breadcrumb navigation.
- `DashboardLoadingShell` (`components/dashboard/skeleton.tsx`): role-aware loading skeletons per route (overview, settings, roles, members).

---

## 8. Components — Detailed Breakdown

### 8.1 Dashboard components

| Component         | File                      | Purpose                                                                                                                                                                                         |
| ----------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AttendanceSession | `attendance-session.tsx`  | Usher view: pick service, start check-in, rotating QR code (30s), present/absent metrics, absent list, copy link, test scan, send reminders                                                     |
| CheckInScanner    | `checkin-scanner.tsx`     | Camera QR scanner (jsqr, facingMode environment) + manual code entry, result strip (success/duplicate/error)                                                                                    |
| MembersTable      | `members-table.tsx`       | Client-side member list: filter by status, search, view details, approve/reject/change role/suspend/reinstate (super_admin only for writes; admins view only), optimistic updates with rollback |
| MyAttendance      | `my-attendance.tsx`       | Personal attendance history viewer                                                                                                                                                              |
| SettingsForm      | `settings-form.tsx`       | Profile edit (name, location, phone, address, birthday) + socials list + link to Sanity Studio socials                                                                                          |
| Overviews         | `overviews.tsx`           | 5 role-based dashboard home pages                                                                                                                                                               |
| Header            | `header.tsx`              | Dashboard header: avatar upload (ImageKit), DiceBear avatar generate, profile, sign-out dropdown, theme toggle                                                                                  |
| SidebarNav        | `sidebar-nav.tsx`         | Role-filtered sidebar navigation with pending count badge                                                                                                                                       |
| AccountMenu       | `account-menu.tsx`        | Avatar + sign-out in sidebar footer                                                                                                                                                             |
| Breadcrumbs       | `breadcrumbs.tsx`         | Dashboard breadcrumbs                                                                                                                                                                           |
| RoleGate          | `role-gate.tsx`           | Section access guard                                                                                                                                                                            |
| PageHeader        | `page-header.tsx`         | Standard page header                                                                                                                                                                            |
| Charts            | `charts.tsx`              | AttendanceChart (recharts line chart)                                                                                                                                                           |
| Badges            | `badges.tsx`              | MemberStatusBadge, RoleBadge                                                                                                                                                                    |
| Skeleton          | `skeleton.tsx`            | Role-aware dashboard loading skeletons                                                                                                                                                          |
| StatCard          | `stat-card.tsx`           | KPI card                                                                                                                                                                                        |
| NotAllowed        | `not-allowed.tsx`         | Access denied UI                                                                                                                                                                                |
| SignInRedirect    | `sign-in-redirect.tsx`    | Sign-in prompt for unauthenticated users                                                                                                                                                        |
| NavConfig         | `nav-config.ts`           | Dashboard nav groups + `navForRole()` + `dashboardNavData()`                                                                                                                                    |
| VisitorsManager   | `visitors-manager.tsx`    | Visitor list + status updates + convert to member                                                                                                                                               |
| MemberNotesDialog | `member-notes-dialog.tsx` | Private staff notes dialog                                                                                                                                                                      |
| NotificationsList | `notifications-list.tsx`  | Personal notifications list                                                                                                                                                                     |
| PartnersList      | `partners-list.tsx`       | Partners list with stats                                                                                                                                                                        |
| SponsorsList      | `sponsors-list.tsx`       | Sponsors list with stats                                                                                                                                                                        |
| ReportsCharts     | `reports-charts.tsx`      | Reports charts (attendance, giving, giving by project, member growth)                                                                                                                           |

### 8.2 Avatar flow

- User clicks "Generate avatar" → DiceBear SVG (random style: clay, gaze-3d, moods, critters, sprouts) → preview.
- "Save" → `authClient.updateUser({ image })` → updates Better Auth user image.
- Or upload file → `GET /api/imagekit/avatar-auth` (requires verified email) → ImageKit upload → `authClient.updateUser({ image: uploadRes.url })`.
- Max 5 MB, image/* only. Optimistic UI with rollback on error.

### 8.3 Landing components

| Component                            | File                                             | Purpose                                                                                         |
| ------------------------------------ | ------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Header                               | `(landing)/_components/header.tsx`               | Sticky nav with mobile sheet, sign-in/join or dashboard/studio/sign-out, animated menu (motion) |
| Footer                               | `(landing)/_components/footer.tsx`               | Explore/Community sections, social icons (Sanity or fallback), map embed, copyright             |
| QuickHero                            | `(landing)/_components/quick-hero.tsx`           | Hero section with eyebrow, title, actions, optional footer image                                |
| HomeHero                             | `(landing)/(index)/_components/hero.tsx`         | Home hero                                                                                       |
| Beliefs                              | `(landing)/(index)/_components/beliefs.tsx`      | Beliefs section                                                                                 |
| Impact                               | `(landing)/(index)/_components/impact.tsx`       | Impact section                                                                                  |
| Involve                              | `(landing)/(index)/_components/involve.tsx`      | Involvement section                                                                             |
| Services                             | `(landing)/(index)/_components/services.tsx`     | Home services section                                                                           |
| ServiceSchedule                      | `(landing)/services/_components/schedule.tsx`    | Service schedule                                                                                |
| EventsSection                        | `(landing)/services/_components/events.tsx`      | Events section                                                                                  |
| Expressions                          | `(landing)/services/_components/expressions.tsx` | Expressions section                                                                             |
| FindUs                               | `(landing)/services/_components/find-us.tsx`     | Map/location                                                                                    |
| Partners                             | `(landing)/partner/_components/partners.tsx`     | Partnership section                                                                             |
| Callout/Content/Filters/ProjectsFeed | `(landing)/projects/_components/*`               | Project listing UI                                                                              |
| Client page                          | `(landing)/projects/[slug]/client.tsx`           | Client-side project detail                                                                      |
| EventRegisterClient                  | `(landing)/services/[slug]/register/client.tsx`  | Event registration form                                                                         |

### 8.4 Shared components (`components/shared/`)

| Component           | Purpose                                                                   |
| ------------------- | ------------------------------------------------------------------------- |
| `Container`         | Responsive container (cva, sizes: default/lg/md/sm/full)                  |
| `Counter`           | Animated counting number (motion/spring, IntersectionObserver)            |
| `EventStatusBadge`  | Scheduled / happening-now / concluded / postponed (polling every 60s)     |
| `Eyebrow`           | Small uppercase label above headings                                      |
| `LogoComponent`     | Site logo with favicon + text, tone variants                              |
| `MapEmbed`          | Lazy Google Maps embed (click to load, avoids heavy iframe on every page) |
| `NotFound`          | Shared 404                                                                |
| `Show`              | Conditional render signed-in/signed-out (uses `useSignedIn`)              |
| `VerifyEmail`       | Verify-email dialog/form                                                  |
| `BackButton`        | Back navigation                                                           |
| `SkipLink`          | Skip to main content link                                                 |
| `DetailMainContent` | About/purpose/gallery layout for detail pages                             |

### 8.5 Email components (`components/email/`)

- `parent.tsx` — Base email layout.
- `verification-otp.tsx` — OTP verification email (Rendered via `@react-email/render`, sent by nodemailer).
- `verification-success.tsx` — Verification success email.

### 8.6 PWA components (`components/pwa/`)

- `pwa-splash.tsx` — Apple splash screen shown on standalone launch (fades after 800ms).
- `pwa-pull-to-refresh.tsx` — Pull-to-refresh in standalone mode (threshold 76px, reloads at 120ms).
- `pwa-update-banner.tsx` — Polls `/release.json` every 30 min, shows update available / app installed notice, skip-waiting support.
- `pwa-register.tsx` — PWA registration (disabled on localhost, unregisters + clears caches in dev).

### 8.7 Providers (`components/providers/`)

- `auth-state.tsx` — `AuthStateProvider` / `useSignedIn()` — signed-in decided once on server, avoids per-page `/api/auth/get-session` calls.
- `theme.tsx` — `ThemeProvider` (`@teispace/next-themes`, attribute="class", light+dark, `disableTransitionOnChange`).
- `toggle.tsx` — `useToggle` hook for mobile menu open/close state.

### 8.8 shadcn/ui components (`components/shadcn/`)

50+ shadcn/ui components: accordion, alert, alert-dialog, aspect-ratio, avatar, badge, button, button-group, calendar, card, carousel, chart, checkbox, collapsible, combobox, command, context-menu, dialog, direction, drawer, dropdown-menu, empty, field, hover-card, input-group, input-otp, input, item, kbd, label, marker, menubar, message-scroller, message, native-select, navigation-menu, pagination, popover, progress, questionnaire, radio-group, resizable, scroll-area, select, separator, sheet, sidebar, skeleton, slider, spinner, switch, table, tabs, textarea, toast, toggle-group, toggle, tooltip, topbar, trace.

Custom shadcn components with `reui` Frame primitives: `frame.tsx` (Frame, FramePanel, FrameHeader, FrameFooter, FrameTitle, FrameDescription), `autocomplete.tsx`.

### 8.9 Other

- `canvasui/blaze.tsx` — Blaze WebGL canvas (animated flame background on landing, not on dashboard).
- `chanhdai/icon-swap.tsx` — Animated icon swap (menu hamburger/close).

---

## 9. API Routes

| Route                             | Method                    | Description                                               | Auth                              |
| --------------------------------- | ------------------------- | --------------------------------------------------------- | --------------------------------- |
| `/api/auth/[...path]`             | GET/POST/PUT/PATCH/DELETE | Better Auth handler                                       | Public                            |
| `/api/email/verification/send`    | POST                      | Send OTP email (nodemailer + Gmail SMTP)                  | Public (rate-limited: 5/hr/email) |
| `/api/email/verification/success` | POST                      | Send verification-success email                           | Public (called by client)         |
| `/api/events`                     | GET                       | Upcoming events from Sanity                               | Public (cached)                   |
| `/api/events/[slug]`              | GET                       | Single event by slug from Sanity                          | Public (cached, 404 no-store)     |
| `/api/events/[slug]/register`     | POST                      | Event registration (capacity check, ticket code)          | Public                            |
| `/api/expressions`                | GET                       | All expressions from Sanity                               | Public (cached)                   |
| `/api/imagekit/auth`              | GET                       | ImageKit upload auth                                      | Admin/super_admin only            |
| `/api/imagekit/avatar-auth`       | GET                       | ImageKit avatar upload auth (folder `/avatars/{userId}`)  | Verified users only               |
| `/api/partnership`                | GET                       | Partnership tracks from Sanity                            | Public (cached)                   |
| `/api/projects`                   | GET                       | All projects + categories (or options if `scope=options`) | Public (cached)                   |
| `/api/projects/[slug]`            | GET                       | Single project by slug                                    | Public (cached, 404 no-store)     |
| `/api/projects/options`           | GET                       | Project options (slug/title/code)                         | Public (cached)                   |
| `/api/services`                   | GET                       | All services from Sanity                                  | Public (cached)                   |
| `/api/socials`                    | GET                       | Social links (`includeInactive=true` for all)             | Public (cached)                   |
| `/api/site-settings`              | GET                       | Site settings from Sanity                                 | Public (cached)                   |

All Sanity API routes set `Cache-Control: public, s-maxage=300, stale-while-revalidate=900`; errors use `no-store`. Auth and ImageKit routes are intentionally uncached.

---

## 10. Server Actions

All in `lib/dashboard/actions.ts` (`"use server"`) plus `server/account.ts` and `server/ai.ts`.

### `lib/dashboard/actions.ts`

- **`updateUserProfile(data)`** — `requireAuth()`. Updates `user.name` and `members` (fullName, phone, location, address, birthday). Revalidates `/dashboard` and `/dashboard/settings`.
- **`completeRegistration(data)`** — `requireAuth()`. Saves phone + privacy consent. Requires consent=true.
- **`setMemberRole(email, role)`** — `requireSuperAdmin()`. Changes member role. Can't demote self.
- **`approveMember(email, role)`** — `requireSuperAdmin()`. Approves + sets role. Sends "approval" notification + email.
- **`setMemberStatus(email, status)`** — `requireSuperAdmin()`.
- **`rejectMember(email, reason?)`** — Sets rejected + statusReason.
- **`removeMember(email)`** — `requireSuperAdmin()`. Deletes user row (cascade). Can't remove self or other super admins.
- **`setPreviewRole(role)`** — `requireSuperAdmin()`. Sets `tbcg:preview_role` cookie (8h maxAge). "View as" feature.
- **`addMemberNote(input)`** — `requireAccess("members")` + admin/super_admin. Adds private staff note. Audit-logged.
- **`confirmSupporter(input)`** — Records supporter payment (kobo). First payment confirms pledge. `requireAccess(partners/sponsors)` based on supporter type. Audit log + email.
- **`setSupporterStatus(id, status, reason?)`** — `requireAccess()`. Declines/cancels a pledge.
- **`addExistingSupporter(input)`** — Backfills a supporter (confirmed, admin source). Retries on reference_code collision.
- **`createSupporterPledge(input)`** — Public-facing pledge creation from the website (no authentication required). Creates `supporters` row: status = `pledged`, source = `web`.
- **`updateAppSettings(patch)`** — `requireSuperAdmin()`. Validates QR refresh (15/30/60/120), autoClose >= 1h, notifyEmails format. Audit-log keys only (not values). Revalidates settings.
- **`markNotificationsRead(ids?)`** — `requireAuth()`. Marks viewer's notifications as read.
- **`getUnreadNotificationCountAction()`** — `requireAuth()`. Returns unread count.

### `lib/dashboard/attendance.ts` (`"use server"`)

- **`issueCheckInCode(serviceId)`** — `requireAccess("attendance")`. Opens today's session, issues HMAC code. Returns check-in data.
- **`submitCheckIn(input)`** — `requireApproved()`. Validates code against open sessions (current + previous window). Inserts attendance record (onConflictDoNothing). Returns added/duplicate/error.
- **`markMemberAttendance(input)`** — `requireAccess("attendance")`. Usher marks present/excused. Only admins can excuse. Manual marking can be disabled in settings.
- **`addVisitor(input)`** — `requireAccess("attendance")`. Adds visitor + attendance record.
- **`setVisitorStatus(visitorId, status)`** — `requireAccess("attendance")`. Updates visitor follow-up status.
- **`convertVisitorToMember(visitorId)`** — `requireAccess("attendance")`. Turns visitor into member record. Reuses existing account if email matches, otherwise creates shell user.
- **`closeAttendanceSession(sessionId, headcount?)`** — `requireAccess("attendance")`. Closes session, audit log.
- **`getVisitorSessionOptions()`** — Sessions available for visitor form.
- **`getVisitors()`** — All visitors with addedBy and first session info.

### `lib/dashboard/social-actions.ts` (`"use server"`)

- **`createSocialLink(input)`** — `requireSuperAdmin()`. Creates Sanity `social` doc via write client. Revalidates `/`, `/dashboard/settings`, `/studio/structure/social`.
- **`updateSocialLink(input)`** — `requireSuperAdmin()`. Patches Sanity doc.
- **`deleteSocialLink(id)`** — `requireSuperAdmin()`. Deletes Sanity doc.
- Falls back gracefully if `SANITY_API_WRITE_TOKEN` missing ("Use Sanity Studio instead").

### `server/account.ts`

- **`deleteAccount()`** — Signs out via Better Auth, deletes user row (cascade).

### `server/ai.ts`

- **`getAIProviders()`, `setAIProviderEnabled()`, `reorderAIProviders()`** — AI provider CRUD (feature-ready).

---

## 11. Attendance / Check-in System

### How check-in codes work (`lib/dashboard/checkin-server.ts`)

- Codes are HMAC-SHA256 of `${session.id}:${session.tokenSalt}:${windowIndex}`, truncated to 10 uppercase hex chars.
- `tokenSalt` is random per session (stored in `attendance_sessions.token_salt`).
- Secret: `ATTENDANCE_QR_SECRET` (falls back to `BETTER_AUTH_SECRET`).
- Validation accepts current and previous time window (default 30s). `expiresAt` = end of next window (1-2 windows of tolerance).
- No code is stored — server recomputes and compares with `timingSafeEqual`.

### Check-in flow

1. Usher opens `/dashboard/attendance`, picks a service, clicks "Start check-in" → `issueCheckInCode()` opens today's `attendance_sessions` row (or reopens if closed), generates a code + QR URL.
2. QR URL: `/dashboard/scan?session=<uuid>&service=<sanity id>&name=...&day=...&time=...&code=XXXX&exp=...&rot=30`.
3. Code rotates every 30s while live (client timer re-issues server code).
4. Member scans QR (camera via `CheckInScanner` or manual code entry) → `submitCheckIn()` validates → inserts `attendance_records` (memberId, method=scan).
5. Usher can close session, record headcount. Absent members = approved members with no record at last session.
6. "Remind all" sends absentee reminder emails to all absent members (recorded in `reminders` and `email_log`); individual "Send reminder" sends a single server email (also recorded).

### Scanner page (`/dashboard/scan`)

- Also handles `?code=` query param (scanned from a phone camera opening the link) — parses, replaces URL, submits check-in.
- Camera via `jsqr`, `facingMode: "environment"`.
- Manual entry: paste full link or type bare code → same `submitCheckIn` path.

### My attendance (`/dashboard/my-attendance`)

- Loads `getMyAttendance(viewer.id)` — last 100 attendance records with session title, day, time, status, method.
- Shows attendance rate % (last 8 weeks) and last attended date.
- Records listed with Lagos timezone formatting.

---

## 12. PWA Features

- **Manifest** (`app/manifest.ts`): standalone display, portrait, background `#fffbf2`, theme `#a42024`, icons 192/512/maskable.
- **Service worker** (`public/sw.js`): bypasses `/studio/` and `/api/`, disabled on localhost, network-first for navigations, cache-first for static assets. Skip-waiting via `SKIP_WAITING` message.
- **`release.json`** — version + highlights for update banner.
- **`PwaSplash`** — Apple splash screen on standalone launch (fades after 800ms).
- **`PwaPullToRefresh`** — Pull-to-refresh in standalone mode (reloads page).
- **`PwaUpdateBanner`** — Polls `/release.json` every 30 min, shows update available / installed notice, skip-waiting.
- **Apple splash screens** (`public/splash/`): 5 sizes for iPhone models.
- **`/install` page** — Step-by-step install guide for iOS/Android/Desktop.
- **Cache headers**: `sw.js` = `public, max-age=0, must-revalidate`; `release.json` = `no-store, max-age=0, must-revalidate`.

---

## 13. Hooks

| Hook                 | File                                  | Purpose                                |
| -------------------- | ------------------------------------- | -------------------------------------- |
| `useSession`         | `lib/auth/client.ts`                  | Session state from Better Auth client  |
| `useSignedIn`        | `components/providers/auth-state.tsx` | Signed-in boolean (server-decided)     |
| `useTheme`           | `components/providers/theme.tsx`      | Theme state                            |
| `useToggle`          | `components/providers/toggle.tsx`     | Boolean toggle (mobile menu)           |
| `useRequireVerified` | `hooks/use-require-verified.ts`       | Gate actions behind email verification |
| `useMobile`          | `hooks/use-mobile.ts`                 | Mobile detection                       |
| `useFlameColors`     | `hooks/use-flame-colors.ts`           | Flame color utilities                  |
| `useHighlightedCode` | `hooks/use-highlighted-code.ts`       | Code highlighting                      |

---

## 14. Configuration & Environment

### Required env vars (`.env.local`)

```
DATABASE_URL=...              # Neon serverless Postgres connection string (pooled, app traffic)
DATABASE_URL_UNPOOLED=...     # Direct/unpooled Neon connection (drizzle-kit migrations)
BETTER_AUTH_SECRET=...        # Better Auth secret (generate: openssl rand -base64 32)
BETTER_AUTH_URL=...           # Auth base URL (defaults to localhost:3000 in dev)
GOOGLE_CLIENT_ID=...          # Google OAuth (optional)
GOOGLE_CLIENT_SECRET=...      # Google OAuth (optional)
SUPER_ADMIN_EMAILS=...        # Comma-separated super admin emails
ATTENDANCE_QR_SECRET=...      # Check-in HMAC secret (falls back to BETTER_AUTH_SECRET)
GMAIL_USER=...                # Gmail SMTP user (for OTP emails)
GMAIL_APP_PASSWORD=...        # Gmail app password
NEXT_PUBLIC_SANITY_PROJECT_ID=...
NEXT_PUBLIC_SANITY_DATASET=...
NEXT_PUBLIC_SANITY_API_VERSION=2026-12-21
SANITY_API_WRITE_TOKEN=...    # Sanity write token (for social-actions server actions)
IMAGEKIT_PRIVATE_KEY=...
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=...
NEXT_PUBLIC_BASE_URL=...      # Production base URL
OPENAI_API_KEY=...            # Optional AI provider
ANTHROPIC_API_KEY=...         # Optional AI provider
GEMINI_API_KEY=...            # Optional AI provider
OLLAMA_BASE_URL=...           # Optional AI provider (default http://localhost:11434/v1)
```

### Scripts (`package.json`)

| Script               | Command                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `bun dev`            | `next dev` (Turbopack)                                                                    |
| `bun dev:https`      | `bun dev -- --experimental-https`                                                         |
| `bun build`          | `next build` (type-checks)                                                                |
| `bun start`          | `next start`                                                                              |
| `bun lint`           | `biome check`                                                                             |
| `bun format`         | `biome format --write`                                                                    |
| `bun db:generate`    | `drizzle-kit generate`                                                                    |
| `bun db:migrate`     | `drizzle-kit migrate`                                                                     |
| `bun db:push`        | `drizzle-kit push`                                                                        |
| `bun db:seed`        | `node --env-file=.env --experimental-strip-types scripts/seed.ts` (file missing — broken) |
| `bun sanity:typegen` | `sanity schema extract --force && sanity typegen generate`                                |
| `bun sanity:seed`    | `bun run scripts/seed-sanity-content.ts`                                                  |
| `bun gen:splash`     | `bun run scripts/generate-splash.ts`                                                      |
| `bun clean`          | `rm -rf .next node_modules .keltra tsconfig.tsbuildinfo certificates`                     |

> There is no `db:studio` or `clean:dev` script. `.env.local` contains real credentials — never commit it. `scripts/seed.ts` referenced by `db:seed` is missing.

---

## 15. Styling & Design System

### Theme (`app/globals.css`)

- Tailwind CSS v4 with CSS variables.
- `--primary`: `#9d503f` (deep copper/red)
- `--accent`: gold `#eeeeee` (note: CSS var says `#eeeeee` but AGENTS.md/DOC previously said `#d4a656` — the actual CSS value is `#eeeeee`)
- `--background`: `#f7f8f9`, `--foreground`: `#14181d`
- `--border`: `#e9e9e9`, `--radius`: `0.825rem`
- Hard-ink shadow offsets, minimal blur (neo-brutalist)
- **Dark mode IS defined**: `.dark` block in globals.css has full dark variables (uncommented). Viewport is `colorScheme: "only light"` but dark CSS variables exist for when `.dark` class is applied.
- Fonts: Sansation (sans), Cormorant Upright (serif), Google Sans Code (mono), self-hosted in `public/fonts/`
- Flame colors: `--flame-1` through `--flame-5`

### Design patterns

- **Frame components** (`reui/frame.tsx`): `Frame`, `FramePanel`, `FrameHeader`, `FrameFooter`, `FrameTitle`, `FrameDescription` — consistent rounded cards with borders, CSS variable theming.
- **Brutalist aesthetic**: Solid borders, hard shadows, no blur, offset shadows.
- **Motion**: Framer Motion for page transitions, counters, mobile menu spring animations.
- **Biome**: Tailwind class sorting via `biome.json`.
- **Theme**: `@teispace/next-themes`, `attribute="class"`, default `system`. Provider: `components/providers/theme.tsx`.

---

## 16. Key Architectural Decisions & Gotchas

### 16.1 Server-only data access

- `db/index.ts` imports `"server-only"`. Never import `db` or `db/schema.ts` in client components or statically prerendered routes.
- `lib/auth/auth.ts` reads cookies → callers must be inside `<Suspense>`. It calls `connection()` (from `next/server`) to opt out of static prerendering before Neon SDK touches cookies.
- `lib/auth/client.ts` (`authClient`) is `"use client"`; talks to same-origin `/api/auth` proxy.

### 16.2 GROQ dereferencing

- Sanity references dereferenced with `->` in queries (e.g. `expression -> { _id, title, slug, schedule }`).
- Result types omit raw `_ref` fields and expose dereferenced values. Images transform via `urlFor()`.

### 16.3 Prerendering / Suspense constraints

- Avoid `new Date()` in server data helpers feeding static output (freezes time at build). Date work in client components/event handlers.
- `getDashboardViewer()` opts out of static prerendering via `connection()` — pages using it must render inside `<Suspense>`.
- Next.js 16 flags: `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`, `typedRoutes: true`.

### 16.4 Known issues / gotchas

| #   | Issue                                                   | File(s)                                                   | Risk                                                                                                                                                                                      |
| --- | ------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Production login 403**                                | `.env.example`, `lib/auth/auth.ts`                        | `.env.example` came from another project (Resend, `NEON_AUTH_*`). Copying it into Vercel is the most likely cause of production 403 on login. Replace with correct vars for this project. |
| 2   | **Email routes are public**                             | `app/api/email/verification/send/route.tsx`               | Anyone can POST to `/api/email/verification/send` and send arbitrary email from your Gmail account. Rate-limited (5/hr/email) but no CAPTCHA.                                             |
| 3   | **Server auth code leaked to client**                   | `lib/auth/client.ts`                                      | `authClient = createAuthClient(auth as any)` pulls the entire server auth instance into the browser bundle.                                                                               |
| 4   | **Consent recorded without consent**                    | `db/schema.ts`, `lib/dashboard/actions.ts`                | `privacyConsentAt` defaults to `now()` with no consent checkbox or privacy page historically. Sign-up now requires consent checkbox and privacy page exists at `/privacy`.                |
| 5   | **Dark mode mismatch**                                  | `app/globals.css`, `app/layout.tsx`                       | `.dark` CSS variables exist in globals.css but viewport is `colorScheme: "only light"` — dark mode only applies if `.dark` class is manually added to `<html>`.                           |
| 6   | **Primary color mismatch**                              | `app/globals.css`                                         | AGENTS.md/DOC say `--primary: #a42024` but actual CSS is `#9d503f`.                                                                                                                       |
| 7   | **`db:seed` is broken**                                 | `scripts/seed.ts` missing                                 | Seed script not critical — `getAppSettings()` creates the settings row (id=1) on first use.                                                                                               |
| 8   | **Sanity webhook not built**                            | No route exists                                           | Sanity content changes won't invalidate the `"sanity"` tag. In Next.js 16, `revalidateTag` takes a second argument (cache profile).                                                       |
| 9   | **Public sponsor/partner pledge not wired**             | `app/(routes)/(landing)/partner/_components/partners.tsx` | Form has a placeholder where the server action should be. `createSupporterPledge()` exists in `actions.ts` but isn't called from the public partner page.                                 |
| 10  | **Home page counters are static**                       | `app/(routes)/(landing)/(index)/_components/impact.tsx`   | `stats` hard-coded. `getImpactCounts()` exists in `data.ts` but isn't wired to the home page.                                                                                             |
| 11  | **Rate limiting missing**                               | Auth routes, public forms                                 | In-memory rate limiter exists (`lib/rate-limiter.ts`) and is used on `/api/email/verification/send`, but not broadly applied to sign-up/sign-in/public forms.                             |
| 12  | **Payment gateway / online giving**                     | —                                                         | **Out of scope.** Client said the site takes no payments. Supporters are pledge-only; an admin records money after checking the bank.                                                     |
| 13  | **Public member directory**                             | —                                                         | **Parked.** Privacy risk — would show who attends church.                                                                                                                                 |
| 14  | **Newsletter / live stream / podcasts / multi-tenancy** | —                                                         | **Parked.** Not requested by the client.                                                                                                                                                  |

### 16.5 Sanity Webhook Note

In Next.js 16, `revalidateTag` takes a second argument (a cache profile). Check the API when building the Sanity webhook route (`app/api/sanity/webhook/route.ts`) to purge the `"sanity"` tag on content changes.

---

## 17. Data Flow Summary

```
Public visitor
    │
    ├─► Landing pages (Server Components)
    │       ├─► Sanity API routes (/api/services, /api/projects, etc.)
    │       │       └─► Sanity readClient (GROQ, revalidate 300s)
    │       └─► Footer socials from /api/socials
    │
    ├─► Sign up → Better Auth → ensureMember() → members row (attendee, pending)
    │       └─► Email OTP (nodemailer + Gmail) → verify-email (confirms email; super admin approves separately)
    │
    └─► Sign in → dashboard

Dashboard visitor
    │
    ├─► getDashboardViewer() (cached, inside Suspense)
    │       ├─► Better Auth session cookie
    │       └─► members table (role, status)
    │
    ├─► Role-based overview (SuperAdmin / Admin / Usher / Media / Attendee)
    │
    ├─► Attendance: usher opens session → HMAC QR code → member scans → attendance_records
    │
    ├─► Members: super_admin approves/suspends/changes roles → notifications + audit log
    │
    ├─► Supporters: admin confirms payments → supporter_payments → public counters
    │
    ├─► Visitors: usher adds visitor → converts to member → attendance record
    │
    ├─► Reports: attendance, giving, member-growth charts
    │
    ├─► Audit log: append-only sensitive action log
    │
    └─► Settings: profile update → user + members tables
```

---

## 18. Userflow — Entire App Lifecycle

This section traces every user journey through the app, from first landing on the website to every dashboard route, for every role.

### 18.1 Public Visitor Flow (Landing Website)

**Entry: Landing page (`/`)**

1. Visitor lands on the home page. Server renders hero, impact, beliefs, services, and involved sections.
2. Navigation bar offers: Home, About, Projects, Services & Events, Partner, Login, Join the family, Install App.
3. `AuthStateProvider` decides signed-in state once on the server; `Show` component renders either "Log in / Join the family" (signed-out) or "Dashboard / Studio" (signed-in).

**Exploring content**

- **About (`/about`)**: Vision → Story → Values → Practices, with a Google Maps embed (lazy-loaded on click).
- **Services & Events (`/services`)**: Service schedule, upcoming events, expressions (ministry tracks), and "Find us" map. Data fetched from `/api/services`, `/api/events`, `/api/expressions`.
- **Event detail (`/services/[slug]`)**: Single event page with banner, about, venue, registration state, map. Data from `/api/events/[slug]`.
- **Event registration (`/services/[slug]/register`)**: Client form collects fullName, email, phone, partySize, notes. POSTs to `/api/events/[slug]/register`. Capacity checked in transaction; overflow waitlisted. Returns ticket code + status (registered/waitlisted).
- **Projects (`/projects`)**: Project listing with category filters. Data from `/api/projects` + `/api/projects?scope=options`.
- **Project detail (`/projects/[slug]`)**: Full project page with banner, gallery, progress bar, milestones, purpose, timeline, and map. Data from `/api/projects/[slug]` fetched client-side with `cache: "no-store"`.
- **Partner (`/partner`)**: Partnership tracks with perks. Data from `/api/partnership`.
- **Footer**: Social links from `/api/socials` (falls back to hardcoded links if Sanity unavailable), map, sign-in/join links.
- **Privacy (`/privacy`)**: Data collection, use, consent, contact info.

**Installing the PWA (`/install`)**

1. Visitor opens `/install`, detects platform (iOS / Android / Desktop).
2. Shows step-by-step install guide (Safari "Add to Home Screen", Chrome "Install app", desktop install icon).
3. PWA splash screen shows on standalone launch; pull-to-refresh works in standalone mode; update banner polls `/release.json`.

### 18.2 Authentication Flow

**Sign Up (`/sign-up`)**

1. Visitor clicks "Join the family". `AuthForm` renders with `sign-up` copy.
2. User fills: first name, last name, email, password (validated by zod `signUpSchema`), consent checkbox.
3. Option: "Continue with Google" (Google OAuth, sets `lastAuthMethod` in localStorage).
4. On email sign-up submit:
   - `authClient.signUp.email({ name, email, password, image: DiceBear avatar })` creates the Better Auth user.
   - `databaseHooks.user.create.after` → `ensureMember()` creates a `members` row: role = `attendee`, status = `pending` (unless email is in `SUPER_ADMIN_EMAILS`, then `super_admin` + `approved`).
   - `authClient.emailOtp.sendVerificationOtp()` → POST `/api/email/verification/send` → nodemailer + Gmail SMTP sends OTP email (React Email `VerificationOTP` template).
   - Redirects to `/verify-email?email=...`.
   - Success toast: "Account created! We sent a verification code to …"

**Verify Email (`/verify-email`)**

1. Page pre-fills email from query param. User enters the 4–12 digit OTP.
2. `authClient.emailOtp.verifyEmail({ email, otp })` verifies the code.
3. Client POSTs to `/api/email/verification/success` → sends verification-success email (failure doesn't block the user).
4. Success toast → redirect to `/dashboard`.

**Sign In (`/sign-in`)**

1. User fills email + password (or "Continue with Google").
2. `authClient.signIn.email({ email, password })` or `authClient.signIn.social({ provider: "google" })`.
3. On success → redirect to `/dashboard` (or `?next=` URL if provided).
4. "Forgot password?" link → `/forgot-password`.

**Forgot Password (`/forgot-password`)**

1. Step 1 (request): User enters email → `authClient.forgetPassword.emailOtp({ email })` sends reset OTP.
2. Step 2 (reset): User enters OTP + new password → `authClient.emailOtp.resetPassword({ email, otp, password })` → then `authClient.signIn.email({ email, password })` auto-signs in → redirect to `/dashboard`.
3. "Use another email" returns to step 1.

**Session handling**

- `lib/auth/client.ts` `useSession()` polls `authClient.getSession()` on mount.
- `AuthStateProvider` (`components/providers/auth-state.tsx`) decides signed-in once on the server to avoid per-page `/api/auth/get-session` calls.
- `signOut()` calls `authClient.signOut()` then `location.assign("/")` (full reload to drop cached signed-in pages).

### 18.3 Dashboard Entry & Layout

**Entering the dashboard (`/dashboard`)**

1. Middleware (`proxy.ts`): if no session, redirects to `/sign-in`.
2. `app/(routes)/dashboard/layout.tsx` → `DashboardShell` calls `getDashboardViewer()` inside `<Suspense>`.
   - If no viewer → `SignInRedirect` component.
   - If viewer exists → renders sidebar + header + content area.
3. Sidebar: logo, role-filtered navigation (`navForRole(role)`), pending members count badge (super_admin only), account menu (avatar + sign-out).
4. Header: breadcrumbs, avatar/profile dropdown with DiceBear avatar generation, sign-out, theme toggle.
5. Each page sets `export const instant = false` (opts out of static prerendering) and wraps content in `<RoleGate section={...}>`.

### 18.4 Dashboard Routes by Role

#### Super Admin (full access)

Routes: overview, scan, my-attendance, members, roles, attendance, visitors, notifications, reports, services, projects, sponsors, partners, audit-log, settings.

**Overview (`/`)** — `SuperAdminOverview`:
- KPI cards: Members (approved), Pending approval, Last service present count, Sponsors & partners total.
- Attendance chart (last 8 service days).
- "Needs your approval" list (pending members, up to 4).
- Next service card + Projects card.
- Action: "Open check-in" → `/dashboard/attendance`.

#### Admin

Routes: overview, scan, my-attendance, members, attendance, visitors, notifications, reports, services, sponsors, partners, settings. (No roles, projects, audit-log.)

**Overview (`/`)** — `AdminOverview`:
- KPI cards: Last service, Absent members, New sponsors, New partners.
- Attendance chart.
- "Latest requests" (recent sponsor/partner pledges).
- Next service card + Upcoming services list.

#### Usher

Routes: overview, scan, my-attendance, attendance, visitors. (No members, roles, services, projects, sponsors, partners, reports, notifications, audit-log, settings.)

**Overview (`/`)** — `UsherOverview`:
- Next service card: "Show check-in code" → `/dashboard/attendance`.
- KPI: Present last service, Expected next.
- "How it works" + "Scan to check in" → `/dashboard/scan`.

#### Media

Routes: overview, scan, my-attendance, services. (No members, roles, attendance, projects, sponsors, partners, reports, notifications, visitors, audit-log.)

**Overview (`/`)** — `MediaOverview`:
- KPI: Last service, first project progress %, Sponsors count, Next gathering.
- Upcoming services list + "Manage events" → `/dashboard/services`.
- "Check in" + "Scan to check in" → `/dashboard/scan`.

#### Attendee

Routes: overview, scan, my-attendance, settings, notifications. (No staff routes.)

**Overview (`/`)** — `AttendeeOverview`:
- Next service card: "Scan to check in" → `/dashboard/scan`.
- KPI: Attendance % (last 8 weeks), Last attended date.
- Projects card + Upcoming services list.

#### Settings (all roles)

**Settings (`/dashboard/settings`)** — `SettingsForm`:
- Profile: name (read-only email), location, phone, address, birthday. Submit → `updateUserProfile()` server action.
- Socials list (from Sanity). Admins/super admins get a link to Sanity Studio socials.

### 18.5 Members Management Flow (`/dashboard/members`)

Access: super_admin, admin.

1. Page loads `getMembers()` (full list with contact details, attendance rates, last attended).
2. Tabs filter by status: All / Pending / Approved / Suspended / Rejected.
3. Search by name or email.
4. Per member card:
   - **Pending**: "Approve" (calls `approveMember(email, role)` — sets status=approved, sends approval notification + email) or "Reject" (calls `rejectMember(email, reason)` — records a reason and sets status=rejected; does NOT delete the account).
   - **Approved**: "Save role" (dropdown of roles, calls `setMemberRole`), "Suspend" (calls `setMemberStatus(email, "suspended")`).
   - **Suspended**: "Reinstate" (calls `setMemberStatus(email, "approved")`).
   - **Rejected**: "Approve" (re-approves).
5. Optimistic UI updates with rollback on error; toasts confirm each action.
6. Audit log records every role/status change (`member.role_changed`, `member.updated`, `member.removed`).
7. Private staff notes can be added (admin/super admin only).

### 18.6 Roles & Access Flow (`/dashboard/roles`)

Access: super_admin only.

1. Loads all members + counts per role.
2. Role strip: count of approved members per role (super_admin, admin, usher, media, attendee).
3. Permission matrix: 13 permissions × 5 roles, showing allowed/denied glyphs.
4. Dashboard pages access matrix: 14 sections × 5 roles, showing can-open/cannot-open.
5. Data from `PERMISSION_MATRIX` (`lib/dashboard/roles.ts`) and `SECTION_ACCESS` (`lib/dashboard/access-control.ts`).

### 18.7 Attendance / Check-in Flow

**Opening check-in (`/dashboard/attendance`)**

Access: super_admin, admin, usher.

1. Page fetches services from `getServices()` (Sanity `queryActiveServices()`) and attendance snapshot from `getAttendanceSnapshot()`.
2. Usher picks a service from the dropdown, clicks "Start check-in" → `issueCheckInCode(serviceId)` server action:
   - `requireAccess("attendance")`.
   - Opens/reopens today's `attendance_sessions` row (unique per source + date).
   - Generates HMAC-SHA256 code (`checkin-server.ts`): `SHA256(session.id + tokenSalt + windowIndex)` truncated to 10 chars.
   - Returns CheckInData: sessionId, serviceId, service, day, time, code, expiresAt, rotateSeconds.
3. Client builds QR URL: `/dashboard/scan?session=...&service=...&name=...&day=...&time=...&code=...&exp=...&rot=...`.
4. QR code renders (`qrcode.react`) + raw code text. Code rotates every 30s (client timer re-issues server code).
5. While live, page refreshes every 15s to update present/absent counts.
6. Usher clicks "Stop" to close the session, or "Close attendance session" → `closeAttendanceSession()` (records headcount, audit log).
7. Absent members list shows approved members with no record; "Remind all" sends a server email to all absent members (recorded in `reminders` and `email_log`); individual "Send reminder" sends a single server email (also recorded).

**Member checking in (`/dashboard/scan`)**

Access: everyone.

1. Scanner page renders camera viewfinder (jsqr, `facingMode: "environment"`) + manual code entry field.
2. Usher shows QR or reads code aloud.
3. Camera scans → `parseCheckIn()` → `submitCheckIn({ serviceId, code })`:
   - `requireApproved()`.
   - Validates code against open sessions (current + previous time window).
   - Inserts `attendance_records` (memberId = viewer.id, method = scan, status = present). onConflictDoNothing → "duplicate" if already checked in.
4. Result strip shows: success ("You're checked in"), duplicate ("Already checked in today"), or error (expired/invalid).
5. Manual entry: paste full link or type bare code → same `submitCheckIn` path.

**My attendance (`/dashboard/my-attendance`)**

Access: everyone.

1. Loads `getMyAttendance(viewer.id)` — last 100 attendance records with session title, day, time, status, method.
2. Shows attendance rate % (last 8 weeks) and last attended date.
3. Records listed with Lagos timezone formatting.

### 18.8 Visitors Flow (`/dashboard/visitors`)

Access: super_admin, admin, usher.

1. Loads `getVisitors()` + `getVisitorSessionOptions()`.
2. Usher adds a visitor (fullName, phone, email, note, session) → inserts `visitors` row + `attendance_records` row (visitorId).
3. Visitor status can be updated: new → contacted → joined → not_interested.
4. Visitor can be converted to member (`convertVisitorToMember`): creates/reuses user + members row, marks visitor as `joined` with `convertedMemberId`.

### 18.9 Supporters / Sponsors Flow

**Public pledge (website)**

- Visitor submits a supporter pledge through a public form (creates `supporters` row: status = `pledged`, source = `web`).
- Site takes no payments; status moves `pledged` → `confirmed` when an admin records the first payment.
- Note: The public partner page currently has a placeholder; `createSupporterPledge()` server action exists but isn't wired from the frontend.

**Admin confirms payment (`confirmSupporter`)**

Access: super_admin, admin (scoped to partners/sponsors section by supporter type).

1. Admin opens supporter record, clicks "Confirm payment".
2. Enters amount (kobo), paid date, bank reference, note.
3. `confirmSupporter()` inserts `supporter_payments` row, then sets supporter status = `confirmed` if not already.
4. Audit log: `supporter.payment_recorded`. Revalidates `/dashboard/sponsors`, `/dashboard/partners`, `/` (public counters).

**Managing pledges (`setSupporterStatus`)**

- Decline (with reason) or cancel a pledge.
- `addExistingSupporter()` backfills confirmed supporters (admin source) with retry on `reference_code` collision.

### 18.10 App Settings Flow (`/dashboard/settings` — org settings)

Access: super_admin only (for org settings); everyone edits own profile.

1. `updateAppSettings(patch)`:
   - Validates `qrRefreshSeconds` ∈ {15, 30, 60, 120}.
   - Validates `autoCloseAfterHours` ≥ 1.
   - Validates/normalizes `notifyEmails` array.
   - Updates `app_settings` singleton (id = 1).
   - Audit-log records which keys changed (not values — bank details are sensitive).
2. Settings include: QR refresh interval, session window open/close minutes, auto-close hours, manual marking toggle, absences-from-approval, bank details (name/account/number), reference prefix, registration paused flag, notification toggles.

### 18.11 "View as" Role Preview (Super Admin)

1. Super admin clicks "View as" in roles/settings.
2. `setPreviewRole(role)` sets `tbcg:preview_role` cookie (httpOnly, 8h maxAge).
3. `getDashboardViewer()` reads cookie via `readPreviewRole()` (implemented in `preview.ts`).
4. Dashboard nav and overview render as the previewed role without changing the database.

### 18.12 Account Deletion

1. User triggers delete account (via settings or account menu).
2. `deleteAccount()` (`server/account.ts`): `getDashboardViewer()` → `auth.api.signOut()` → `DELETE FROM "user" WHERE id = ...`.
3. Postgres cascade removes: sessions, linked accounts, members row, attendance records, member notes, notifications, supporter payments, audit log entries, email log entries.

### 18.13 PWA Lifecycle

1. **Install**: Visitor opens site in browser → "beforeinstallprompt" → installs to home screen → `appinstalled` event → `PwaUpdateBanner` shows "App Installed · Ready Offline" notice.
2. **Launch standalone**: `PwaSplash` shows splash screen for 800ms. `PwaPullToRefresh` enables pull-to-refresh (standalone only).
3. **Update**: `PwaUpdateBanner` polls `/release.json` every 30 min. When a new service worker is waiting → shows "Update Available" banner → user clicks "Refresh to Update" → `postMessage({ type: "SKIP_WAITING" })` → page reloads.
4. **Offline**: Service worker (`public/sw.js`) — cache-first for static assets, network-first for navigations, bypasses `/studio/` and `/api/`.

### 18.14 Summary of All Routes

| Path                        | Public? | Auth Required | Roles                     | Purpose                     |
| --------------------------- | ------- | ------------- | ------------------------- | --------------------------- |
| `/`                         | Yes     | No            | —                         | Home landing                |
| `/about`                    | Yes     | No            | —                         | About page                  |
| `/services`                 | Yes     | No            | —                         | Services & events           |
| `/services/[slug]`          | Yes     | No            | —                         | Event detail                |
| `/services/[slug]/register` | Yes     | No            | —                         | Event registration          |
| `/projects`                 | Yes     | No            | —                         | Projects listing            |
| `/projects/[slug]`          | Yes     | No            | —                         | Project detail              |
| `/partner`                  | Yes     | No            | —                         | Partnership tracks          |
| `/install`                  | Yes     | No            | —                         | PWA install guide           |
| `/privacy`                  | Yes     | No            | —                         | Privacy notice              |
| `/sign-in`                  | Yes     | No            | —                         | Sign in                     |
| `/sign-up`                  | Yes     | No            | —                         | Register (pending member)   |
| `/verify-email`             | Yes     | No            | —                         | Verify email OTP            |
| `/forgot-password`          | Yes     | No            | —                         | Password reset              |
| `/dashboard`                | No      | Yes           | all                       | Role-based overview         |
| `/dashboard/scan`           | No      | Yes           | all                       | QR check-in scanner         |
| `/dashboard/my-attendance`  | No      | Yes           | all                       | Personal attendance history |
| `/dashboard/settings`       | No      | Yes           | all                       | Profile + socials           |
| `/dashboard/notifications`  | No      | Yes           | all                       | Personal notifications      |
| `/dashboard/members`        | No      | Yes           | super_admin, admin        | Member management           |
| `/dashboard/roles`          | No      | Yes           | super_admin               | Permission matrix           |
| `/dashboard/attendance`     | No      | Yes           | super_admin, admin, usher | Check-in sessions           |
| `/dashboard/visitors`       | No      | Yes           | super_admin, admin, usher | Visitor management          |
| `/dashboard/services`       | No      | Yes           | super_admin, admin, media | Services & events           |
| `/dashboard/projects`       | No      | Yes           | super_admin               | Projects                    |
| `/dashboard/sponsors`       | No      | Yes           | super_admin, admin        | Sponsors                    |
| `/dashboard/partners`       | No      | Yes           | super_admin, admin        | Partners                    |
| `/dashboard/reports`        | No      | Yes           | super_admin, admin        | Reports                     |
| `/dashboard/audit-log`      | No      | Yes           | super_admin               | Audit log                   |
| `/studio`                   | No      | Yes           | admin, super_admin        | Sanity Studio CMS           |

---

## 19. Missing Features / Gaps

| #   | Gap                                                     | File(s)                                                   | Impact                                                                                                                                           |
| --- | ------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | **Production login 403**                                | `.env.example`, `lib/auth/auth.ts`, `proxy.ts`            | `.env.example` came from another project (Resend, `NEON_AUTH_*`). Copying it into Vercel causes production 403 on login.                         |
| 2   | **Public sponsor / partner pledge not wired**           | `app/(routes)/(landing)/partner/_components/partners.tsx` | Form has a placeholder where the server action should be. Supporters can never be created from the public site — `supporters` table stays empty. |
| 3   | **Home page counters are static**                       | `app/(routes)/(landing)/(index)/_components/impact.tsx`   | `stats` hard-coded (members 420, sponsors 14, partners 9). Nothing reads from Neon. `getImpactCounts()` exists but isn't wired.                  |
| 4   | **Client copy is hard-coded**                           | Landing components throughout                             | Eyebrow, titles, descriptions, mission/vision text all hard-coded in components instead of Sanity.                                               |
| 5   | **Rate limiting missing**                               | Auth routes, public forms                                 | No rate limiting on sign-up, sign-in, or public forms. Priority for OTP and public forms.                                                        |
| 6   | **Seed script not critical**                            | `scripts/seed.ts` (missing)                               | `getAppSettings()` already creates the settings row (id=1) on first use. Seed script is optional for test data only.                             |
| 7   | **Sanity webhook not built**                            | No route exists                                           | Sanity content changes won't invalidate the `"sanity"` tag.                                                                                      |
| 8   | **Payment gateway / online giving**                     | —                                                         | **Out of scope.** Client said the site takes no payments. Supporters are pledge-only; an admin records money after checking the bank.            |
| 9   | **Public member directory**                             | —                                                         | **Parked.** Privacy risk — would show who attends church. Nobody asked for it.                                                                   |
| 10  | **Newsletter / live stream / podcasts / multi-tenancy** | —                                                         | **Parked.** Not requested by the client.                                                                                                         |

---

## 20. Deployment

- Target: **Vercel**.
- Environment variables set in Vercel project settings.
- Database: **Neon Serverless Postgres** (Drizzle ORM, `@neondatabase/serverless`).
- CMS: **Sanity** (Studio at `/studio`, content delivered via API routes).
- Email: **Gmail SMTP** via nodemailer (verification OTPs, transactional emails).
- Image uploads: **ImageKit** (avatars).
- Build: `bun build` (type-checks via Next.js).
- Dev: `bun dev` (Turbopack).
- PWA: Service worker registered in browser; update via `PwaUpdateBanner` polling `release.json`.

### Local Development Setup

1. Install bun (`bun@1.3.13`).
2. `bun install`
3. Copy `.env.example` to `.env.local` and fill in values.
4. `bun run sanity:typegen` — generate Sanity TypeScript types.
5. `bun run db:push` — push Drizzle schema to Neon.
6. `bun run dev` — start dev server (Turbopack).
7. Open `http://localhost:3000`.

---

## 21. Summary

Living Flames is a full-stack church management PWA built with **Next.js 16, Better Auth, Drizzle ORM (Neon), Sanity v7, Tailwind v4, and React 19**. It provides:

- A public website for discovering the church, viewing services/events/projects, registering for events, and registering as a member.
- A role-based member dashboard (super_admin, admin, usher, media, attendee) with attendance check-in via rotating HMAC QR codes, member management, supporter/payment tracking, visitor management, notifications, reports, and audit log.
- Sanity Studio for content editing (services, events, projects, expressions, socials, partnership tracks, site settings).
- PWA capabilities: installable app, offline caching, splash screens, pull-to-refresh, update notifications.
- Email verification via OTP (Gmail SMTP + React Email), Google OAuth, and secure session handling.

The codebase follows Next.js 16 App Router conventions with server components by default, server actions for mutations, typed routes, React Compiler memoization, and Biome for linting/formatting.

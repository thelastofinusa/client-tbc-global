---
name: project-instructions
description: Project rules and requirements
metadata:
  type: project
---

# The Burning Church Global Ministries

A complete website and member portal for "The Burning Church Global Ministries", a church in Kudenda, Kaduna, Nigeria.

## Stack

- Next.js (App Router, TS)
- Tailwind CSS v4
- Shadcn/ui
- Sanity CMS (Headless, Next-Sanity)
- Neon Postgres + Drizzle ORM
- Better Auth
- Resend (Email)

## Rules

- **No payments**: The site accepts no payments; no gateways anywhere.
- **Content**: Store public content in Sanity. Personal data in Neon.
- **Styling**: Tailwind utility classes only. No raw hex in classNames. Use CSS variables defined in :root for colors.
- **Roles**: super_admin, admin, usher, media, attendee. Permissions enforced on server in every action.
- **Attribution**:
  - Git commit messages end with: `Co-Authored-By: Claude Code <noreply@anthropic.com>`
  - PR descriptions end with: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`

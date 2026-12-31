import type { Role } from "./types";

export type { Role };

export type DashboardSection =
  | "overview"
  | "scan"
  | "my-attendance"
  | "members"
  | "roles"
  | "attendance"
  | "services"
  | "events"
  | "projects"
  | "sponsors"
  | "partners"
  | "reports"
  | "settings"
  | "notifications"
  | "visitors"
  | "audit-log";

const EVERYONE: Role[] = ["super_admin", "admin", "usher", "media", "attendee"];

/** Which roles may open which dashboard page. Super admin sees everything. */
export const SECTION_ACCESS: Record<DashboardSection, Role[]> = {
  overview: EVERYONE,
  scan: EVERYONE,
  "my-attendance": EVERYONE,
  members: ["super_admin", "admin"], // admins view; only super admins edit (see actions.ts)
  roles: ["super_admin"],
  attendance: ["super_admin", "admin", "usher"],
  services: ["super_admin", "admin", "media"],
  events: ["super_admin", "admin"],
  projects: ["super_admin"],
  sponsors: ["super_admin", "admin"],
  partners: ["super_admin", "admin"],
  reports: ["super_admin", "admin"],
  settings: EVERYONE, // everyone edits their profile; org settings are super admin only in actions.ts
  notifications: EVERYONE, // everyone can view their notifications
  visitors: ["super_admin", "admin", "usher"], // ushers can manage visitors
  "audit-log": ["super_admin"], // super admin only
};

export function canAccess(role: Role, section: DashboardSection): boolean {
  return role === "super_admin" || SECTION_ACCESS[section].includes(role);
}

export const SECTION_LABELS: Record<DashboardSection, string> = {
  overview: "Overview",
  scan: "Scan to check in",
  "my-attendance": "My attendance",
  members: "Members",
  roles: "Roles & access",
  attendance: "Attendance",
  services: "Services & Events",
  events: "Events",
  projects: "Projects",
  sponsors: "Sponsors",
  partners: "Partners",
  reports: "Reports",
  settings: "Settings",
  notifications: "Notifications",
  visitors: "Visitors",
  "audit-log": "Audit Log",
};

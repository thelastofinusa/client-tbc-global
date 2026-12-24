export type Role = "super_admin" | "admin" | "usher" | "media" | "attendee";

export type DashboardSection =
  | "overview"
  | "scan"
  | "my-attendance"
  | "members"
  | "roles"
  | "attendance"
  | "services"
  | "projects"
  | "sponsors"
  | "partners"
  | "reports"
  | "settings";

export const EVERYONE: Role[] = ["super_admin", "admin", "usher", "media", "attendee"];

export const SECTION_ACCESS: Record<DashboardSection, Role[]> = {
  overview: EVERYONE,
  scan: EVERYONE,
  "my-attendance": EVERYONE,
  members: ["super_admin"],
  roles: ["super_admin"],
  attendance: ["super_admin", "admin", "usher"],
  services: ["super_admin", "admin", "media"],
  projects: ["super_admin"],
  sponsors: ["super_admin", "admin"],
  partners: ["super_admin", "admin"],
  reports: ["super_admin", "admin"],
  settings: EVERYONE,
};

export function canAccess(role: Role, section: DashboardSection): boolean {
  return role === "super_admin" || SECTION_ACCESS[section].includes(role);
}

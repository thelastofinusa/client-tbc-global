import type { Role } from "./types";

export const ROLES: Role[] = [
  "super_admin",
  "admin",
  "usher",
  "media",
  "attendee",
];

/** Everyone registers as an attendee; the super admin assigns anything else. */
export const REGISTRATION_ROLES: Role[] = ["attendee"];

export const ROLE_META: Record<
  Role,
  { label: string; description: string; tone: string }
> = {
  super_admin: {
    label: "Super admin",
    description:
      "Full control: approvals, roles, settings, audit log and everything below.",
    tone: "bg-primary text-primary-foreground",
  },
  admin: {
    label: "Admin",
    description:
      "Runs the house: members, attendance reports, absentees and supporters.",
    tone: "bg-navy text-white",
  },
  usher: {
    label: "Usher",
    description:
      "Opens attendance, shows the QR and marks people present. Sees names only.",
    tone: "bg-accent/30 text-foreground",
  },
  media: {
    label: "Media team",
    description: "Edits website content in Studio. No member data.",
    tone: "bg-muted text-foreground",
  },
  attendee: {
    label: "Attendee",
    description:
      "Scans the QR code at church and sees their own attendance history.",
    tone: "border border-border bg-card text-muted-foreground",
  },
};

export const ROLE_ITEMS = ROLES.map((role) => ({
  value: role,
  label: ROLE_META[role].label,
}));

export type Permission =
  | "View member list"
  | "Approve registrations"
  | "Change member roles"
  | "Show attendance QR"
  | "Mark attendance manually"
  | "Scan attendance QR"
  | "Email absent members"
  | "Manage services & events"
  | "Manage projects"
  | "View sponsors & partners"
  | "Confirm supporter payments"
  | "View reports"
  | "Edit settings";

export const PERMISSIONS: Permission[] = [
  "View member list",
  "Approve registrations",
  "Change member roles",
  "Show attendance QR",
  "Mark attendance manually",
  "Scan attendance QR",
  "Email absent members",
  "Manage services & events",
  "Manage projects",
  "View sponsors & partners",
  "Confirm supporter payments",
  "View reports",
  "Edit settings",
];

export const PERMISSION_MATRIX: Record<Role, Permission[]> = {
  super_admin: PERMISSIONS,
  admin: [
    "View member list",
    "Show attendance QR",
    "Mark attendance manually",
    "Scan attendance QR",
    "Email absent members",
    "Manage services & events",
    "View sponsors & partners",
    "Confirm supporter payments",
    "View reports",
  ],
  usher: [
    "Show attendance QR",
    "Mark attendance manually",
    "Scan attendance QR",
  ],
  media: ["Scan attendance QR", "Manage services & events"],
  attendee: ["Scan attendance QR"],
};

import type { Route } from "next";
import type { ComponentType } from "react";
import { FaRegHandshake } from "react-icons/fa6";
import { FiSettings } from "react-icons/fi";
import { GoSponsorTiers } from "react-icons/go";
import { HiCalendarDays, HiOutlineUsers } from "react-icons/hi2";
import { IoNotificationsOutline } from "react-icons/io5";
import { LuBadgeCheck, LuScanQrCode } from "react-icons/lu";
import {
  MdHistory,
  MdOutlineChurch,
  MdOutlineFactCheck,
  MdOutlineNaturePeople,
} from "react-icons/md";
import {
  PiCircleDashed,
  PiProjectorScreenChart,
  PiQrCode,
} from "react-icons/pi";
import { VscReport } from "react-icons/vsc";
import {
  canAccess,
  type DashboardSection,
  type Role,
} from "~/lib/dashboard/access-control";

export type DashboardNavItemType = {
  label: string;
  section: DashboardSection;
  href: Route;
  icon: ComponentType<{ className?: string }>;
  roleLabels?: Partial<Record<string, string>>;
  hidden?: boolean;
  description: string;
  alternates: {
    canonical: string;
  };
};

export type DashboardNavGroup = {
  label: string;
  items: DashboardNavItemType[];
};

export const dashboardNav: DashboardNavGroup[] = [
  {
    label: "Personal",
    items: [
      {
        label: "Overview",
        section: "overview",
        href: "/dashboard",
        icon: PiCircleDashed,
        description:
          "View your personal church dashboard summary, quick actions, and ministry updates.",
        alternates: { canonical: "/dashboard" },
      },
      {
        label: "Scan to check in",
        section: "scan",
        href: "/dashboard/scan",
        icon: LuScanQrCode,
        description:
          "Scan the service check-in QR code to record your attendance for today's gathering.",
        alternates: { canonical: "/dashboard/scan" },
      },
      {
        label: "My attendance",
        section: "my-attendance",
        href: "/dashboard/my-attendance",
        icon: MdHistory,
        description:
          "Review your personal attendance history across services, fellowships, and special gatherings.",
        alternates: { canonical: "/dashboard/my-attendance" },
      },
    ],
  },
  {
    label: "Congregation",
    items: [
      {
        label: "Members",
        section: "members",
        href: "/dashboard/members",
        icon: HiOutlineUsers,
        description:
          "Manage registered church members, review pending sign-ups, and update member statuses.",
        alternates: { canonical: "/dashboard/members" },
      },
      {
        label: "Roles & Access",
        section: "roles",
        href: "/dashboard/roles",
        icon: LuBadgeCheck,
        description:
          "Assign and manage dashboard roles and access permissions across ministry team members.",
        alternates: { canonical: "/dashboard/roles" },
      },
      {
        label: "Attendance",
        section: "attendance",
        href: "/dashboard/attendance",
        icon: PiQrCode,
        roleLabels: { usher: "Check-in code" },
        description:
          "Track congregation attendance, generate check-in codes, and monitor service turnouts.",
        alternates: { canonical: "/dashboard/attendance" },
      },
      {
        label: "Church Services",
        section: "services",
        href: "/dashboard/services",
        icon: MdOutlineChurch,
        description:
          "Schedule and manage weekly services and ministry gatherings.",
        alternates: { canonical: "/dashboard/services" },
      },
      {
        label: "Events & Gathering",
        section: "events",
        href: "/dashboard/events",
        icon: HiCalendarDays,
        description:
          "Create, update, and delete special events. Manage registrations and check-in.",
        alternates: { canonical: "/dashboard/events" },
      },
    ],
  },
  {
    label: "Outreach & Giving",
    items: [
      {
        label: "Projects",
        section: "projects",
        href: "/dashboard/projects",
        icon: PiProjectorScreenChart,
        description:
          "Create, monitor, and manage kingdom projects, outreach drives, and building initiatives.",
        alternates: { canonical: "/dashboard/projects" },
      },
      {
        label: "Sponsors",
        section: "sponsors",
        href: "/dashboard/sponsors",
        icon: GoSponsorTiers,
        description:
          "View and manage project sponsors, tier commitments, and outreach contributions.",
        alternates: { canonical: "/dashboard/sponsors" },
      },
      {
        label: "Partners",
        section: "partners",
        href: "/dashboard/partners",
        icon: FaRegHandshake,
        description:
          "Manage kingdom partners, recurring commitments, and partnership records.",
        alternates: { canonical: "/dashboard/partners" },
      },
    ],
  },
  {
    label: "Configuration",
    items: [
      {
        label: "Settings",
        section: "settings",
        href: "/dashboard/settings",
        icon: FiSettings,
        description:
          "Configure church dashboard preferences, account settings, and workspace options.",
        alternates: { canonical: "/dashboard/settings" },
      },
    ],
  },
];

/**
 * Pages that live outside the sidebar (header bell and account dropdown).
 * Kept here so page metadata, breadcrumbs and loading shells stay in sync.
 */
export const dashboardAuxiliaryNav: DashboardNavItemType[] = [
  {
    label: "Notifications",
    section: "notifications",
    href: "/dashboard/notifications",
    icon: IoNotificationsOutline,
    description: "View your notifications and mark them as read.",
    alternates: { canonical: "/dashboard/notifications" },
  },
  {
    label: "Visitors",
    section: "visitors",
    href: "/dashboard/visitors",
    icon: MdOutlineNaturePeople,
    hidden: process.env.NODE_ENV === "production",
    description: "Manage first-timers and guests, convert visitors to members.",
    alternates: { canonical: "/dashboard/visitors" },
  },
  {
    label: "Reports",
    section: "reports",
    href: "/dashboard/reports",
    icon: VscReport,
    hidden: process.env.NODE_ENV === "production",
    description: "View attendance, giving, and membership reports.",
    alternates: { canonical: "/dashboard/reports" },
  },
  {
    label: "Audit Log",
    section: "audit-log",
    href: "/dashboard/audit-log",
    icon: MdOutlineFactCheck,
    description:
      "Review a chronological record of actions taken across the dashboard.",
    alternates: { canonical: "/dashboard/audit-log" },
  },
];

/** Links surfaced in the dashboard account dropdown, gated by role. */
export const dashboardHeaderLinks: DashboardNavItemType[] =
  dashboardAuxiliaryNav.filter(
    (item) => item.section !== "notifications" && !item.hidden,
  );

export const dashboardNavData = (href: Route) =>
  [
    ...dashboardNav.flatMap((group) => group.items),
    ...dashboardAuxiliaryNav,
  ].find((item) => item.href === href);

export function navForRole(role: Role): DashboardNavGroup[] {
  return dashboardNav
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.hidden && canAccess(role, item.section),
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function isDashboardActive(href: string, pathname: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

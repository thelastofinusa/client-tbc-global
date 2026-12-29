import type { Metadata } from "next";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import {
  AdminOverview,
  AttendeeOverview,
  MediaOverview,
  SuperAdminOverview,
  UsherOverview,
} from "~/components/dashboard/overviews";
import { RoleGate } from "~/components/dashboard/role-gate";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";

const navItem = dashboardNavData("/dashboard");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  switch (viewer.role) {
    case "super_admin":
      return <SuperAdminOverview viewer={viewer} />;
    case "admin":
      return <AdminOverview viewer={viewer} />;
    case "usher":
      return <UsherOverview viewer={viewer} />;
    case "media":
      return <MediaOverview viewer={viewer} />;
    default:
      return <AttendeeOverview viewer={viewer} />;
  }
}

export default function Page() {
  return (
    <RoleGate section={navItem?.section as DashboardSection}>
      <Content />
    </RoleGate>
  );
}

import type { Metadata } from "next";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { VisitorsManager } from "~/components/dashboard/visitors-manager";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import {
  getVisitorSessionOptions,
  getVisitors,
} from "~/lib/dashboard/attendance";

const navItem = dashboardNavData("/dashboard/visitors");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  const [viewer, visitors, sessions] = await Promise.all([
    getDashboardViewer(),
    getVisitors(),
    getVisitorSessionOptions(),
  ]);
  if (!viewer) return null;

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />
      <div className="mx-auto max-w-7xl py-6">
        <VisitorsManager visitors={visitors} sessions={sessions} />
      </div>
    </React.Fragment>
  );
}

export default function Page() {
  return (
    <RoleGate section={navItem?.section as DashboardSection}>
      <Content />
    </RoleGate>
  );
}

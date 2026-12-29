import type { Metadata } from "next";
import React from "react";
import { AttendanceSession } from "~/components/dashboard/attendance-session";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { getAttendanceSnapshot } from "~/lib/dashboard/data";
import { getServices } from "~/lib/data/services";

const navItem = dashboardNavData("/dashboard/attendance");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  const [viewer, services, snapshot] = await Promise.all([
    getDashboardViewer(),
    getServices(),
    getAttendanceSnapshot(),
  ]);
  const isUsher = viewer?.role === "usher";

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />

      {services.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Add at least one service in Sanity Studio to start taking attendance.
        </p>
      ) : (
        <AttendanceSession
          services={services}
          snapshot={snapshot}
          mode={isUsher ? "qr-only" : "full"}
        />
      )}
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

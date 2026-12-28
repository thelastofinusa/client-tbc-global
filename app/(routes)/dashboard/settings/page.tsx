import type { Metadata } from "next";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { SettingsForm } from "~/components/dashboard/settings-form";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { queryAllSocials } from "~/sanity/queries/socials.query";

const navItem = dashboardNavData("/dashboard/settings");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  const [viewer, socials] = await Promise.all([
    getDashboardViewer(),
    queryAllSocials({ onlyActive: true }),
  ]);

  if (!viewer) return null;


  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />
      <div className="max-w-3xl">
        <SettingsForm viewer={viewer} initialSocials={socials} />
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

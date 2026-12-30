import { UserCheckIcon } from "lucide-react";
import type { Metadata } from "next";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { PartnersList } from "~/components/dashboard/partners-list";
import { RoleGate } from "~/components/dashboard/role-gate";
import { StatCard } from "~/components/dashboard/stat-card";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { getSupporters } from "~/lib/dashboard/data";

const navItem = dashboardNavData("/dashboard/partners");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  const supporters = await getSupporters("partner");

  const pledged = supporters.filter((s) => s.status === "pledged");
  const confirmed = supporters.filter((s) => s.status === "confirmed");

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />

      <div className="mx-auto max-w-7xl py-6">
        <div className="mb-8 grid gap-6 md:grid-cols-4">
          <StatCard
            label="Total Partners"
            value={supporters.length}
            icon={UserCheckIcon}
          />
          <StatCard
            label="Pledged"
            value={pledged.length}
            icon={UserCheckIcon}
            highlight={pledged.length > 0}
          />
          <StatCard
            label="Confirmed"
            value={confirmed.length}
            icon={UserCheckIcon}
          />
          <StatCard
            label="Total Raised"
            value={
              confirmed.reduce((sum, s) => sum + (s.totalPaidKobo ?? 0), 0) /
              100
            }
            hint="₦ raised from confirmed partners"
            icon={UserCheckIcon}
          />
        </div>

        {supporters.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              No partners found. Partners can sign up on the website.
            </p>
          </div>
        ) : (
          <PartnersList supporters={supporters} />
        )}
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

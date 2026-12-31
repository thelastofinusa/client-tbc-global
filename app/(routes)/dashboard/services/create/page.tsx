import type { Metadata } from "next";
import { redirect } from "next/navigation";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { ServiceForm } from "~/components/dashboard/service-form";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { createService } from "~/lib/dashboard/actions";

const navItem = dashboardNavData("/dashboard/services/create");

export const instant = false;

export const metadata: Metadata = {
  title: "Create Service",
  description: "Create a new weekly service.",
};

async function Content() {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  async function handleSubmit(input: {
    title: string;
    slug: string;
    description?: string;
    weekday: string;
    startTime: string;
    endTime: string;
    location?: { name?: string; mapProvider?: string; mapUrl?: string };
    featured?: boolean;
    attendanceEnabled?: boolean;
    isActive?: boolean;
    order?: number;
  }) {
    "use server";
    await createService(input);
    redirect("/dashboard/services");
  }

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Services"
        title="Create Service"
        description="Add a new weekly service to the calendar."
      />
      <div className="max-w-3xl">
        <ServiceForm onSubmit={handleSubmit} />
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

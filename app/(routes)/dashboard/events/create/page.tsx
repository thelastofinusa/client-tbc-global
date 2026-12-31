import type { Metadata } from "next";
import { redirect } from "next/navigation";
import React from "react";
import { EventForm } from "~/components/dashboard/event-form";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { createEvent } from "~/lib/dashboard/actions";
import type { EventInput } from "~/lib/validators/event";

const navItem = dashboardNavData("/dashboard/events/create");

export const instant = false;

export const metadata: Metadata = {
  title: "Create Event",
  description: "Create a new event.",
};

async function Content() {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  async function handleSubmit(input: EventInput) {
    "use server";
    await createEvent(input);
    redirect("/dashboard/events");
  }

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Events"
        title="Create Event"
        description="Add a new event to the calendar."
      />
      <div className="max-w-3xl">
        <EventForm onSubmit={handleSubmit} />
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

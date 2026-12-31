import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import React from "react";
import { EventForm } from "~/components/dashboard/event-form";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { updateEvent } from "~/lib/dashboard/actions";
import { getEventBySlug } from "~/lib/dashboard/data";
import type { EventInput } from "~/lib/validators/event";

const navItem = dashboardNavData("/dashboard/events");

export const instant = false;

export const metadata: Metadata = {
  title: "Edit Event",
  description: "Edit an existing event.",
};

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();
  const eventId = event.id;

  async function handleSubmit(input: EventInput) {
    "use server";
    await updateEvent(eventId, input);
    redirect("/dashboard/events");
  }

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Events"
        title="Edit Event"
        description={`Update details for "${event.title}".`}
      />
      <div className="max-w-3xl">
        <EventForm event={event} onSubmit={handleSubmit} />
      </div>
    </React.Fragment>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <RoleGate section={navItem?.section as DashboardSection}>
      <Content params={params} />
    </RoleGate>
  );
}

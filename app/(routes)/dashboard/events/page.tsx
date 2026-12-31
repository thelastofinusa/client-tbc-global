import { PlusIcon } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import React from "react";
import { EventsList } from "~/components/dashboard/events-list";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { Frame, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { getEvents } from "~/lib/dashboard/data";

const navItem = dashboardNavData("/dashboard/events");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  const events = await getEvents();

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
        actions={
          <Link
            href={"/dashboard/events/create" as Route}
            className="inline-flex items-center gap-2"
          >
            <Button>
              <PlusIcon size={16} /> Create Event
            </Button>
          </Link>
        }
      />

      <div>
        {events.length === 0 ? (
          <Frame className="rounded-2xl">
            <FramePanel className="text-muted-foreground rounded-xl py-12 text-center text-sm">
              No events found. Create your first event.
            </FramePanel>
          </Frame>
        ) : (
          <EventsList events={events} />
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

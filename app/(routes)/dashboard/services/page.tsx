import { PlusIcon } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { getServices } from "~/lib/dashboard/data";
import type { Service } from "~/lib/dashboard/types";

const navItem = dashboardNavData("/dashboard/services");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  const services = await getServices();

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
        actions={
          <Link
            href={"/dashboard/services/create" as Route}
            className="inline-flex items-center gap-2"
          >
            <Button>
              <PlusIcon size={16} /> Create Service
            </Button>
          </Link>
        }
      />

      <div>
        {services.length === 0 ? (
          <Frame className="rounded-2xl">
            <FramePanel className="text-muted-foreground rounded-xl py-12 text-center text-sm">
              No services found. Create your first service.
            </FramePanel>
          </Frame>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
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

function ServiceCard({ service }: { service: Service }) {
  const locationName = service.location?.name || "—";
  const timeRange = `${service.startTime} – ${service.endTime}`;
  const editHref = `/dashboard/services/${service.slug}/update` as Route;

  return (
    <Frame stacked className="flex flex-col rounded-2xl">
      <FramePanel className="flex flex-1 flex-col justify-between gap-4 rounded-xl p-5">
        {/* Top row: Title / Location + Active badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={editHref} className="hover:underline">
              <p className="truncate font-serif text-base font-bold tracking-[-0.02em]">
                {service.title}
              </p>
            </Link>
            <p className="text-muted-foreground truncate text-xs">
              {locationName}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase ${
              service.isActive
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                : "border-border bg-muted/40 text-muted-foreground"
            }`}
          >
            {service.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        {/* Middle 3-column metrics strip */}
        <div className="border-border/70 grid grid-cols-3 gap-2 border-y py-3 text-xs">
          <div className="space-y-1">
            <span className="text-muted-foreground block font-mono text-[10px] uppercase">
              Day
            </span>
            <span className="block truncate font-medium">
              {service.weekday}
            </span>
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground block font-mono text-[10px] uppercase">
              Attendance
            </span>
            <span className="block font-medium">
              {service.attendanceEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-muted-foreground block font-mono text-[10px] uppercase">
              Time
            </span>
            <span className="block truncate tabular-nums">{timeRange}</span>
          </div>
        </div>

        {service.description && (
          <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
            {service.description}
          </p>
        )}
      </FramePanel>

      <FrameFooter className="flex flex-row items-center gap-2 px-5 py-3">
        <Button
          nativeButton={false}
          render={<Link href={editHref} />}
          className="w-full"
        >
          Manage service
        </Button>
      </FrameFooter>
    </Frame>
  );
}

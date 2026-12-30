import type { Metadata, Route } from "next";
import Link from "next/link";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { Frame, FramePanel } from "~/components/reui/frame";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { getServices } from "~/lib/data/services";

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
      />

      <div className="mx-auto max-w-7xl py-6">
        {services.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              No services found. Add services in Sanity Studio.
            </p>
            <Link
              href={"/studio" as Route}
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Sanity Studio
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Frame key={service.id} stacked className="rounded-2xl">
                <FramePanel className="rounded-xl p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl font-bold tracking-[-0.03em]">
                        {service.name}
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        {service.day} · {service.time}
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {service.location}
                      </p>
                    </div>
                    <span
                      className={
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase" +
                        (service.attendanceEnabled
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                          : "border-border bg-muted/40 text-muted-foreground")
                      }
                    >
                      {service.attendanceEnabled
                        ? "Attendance Enabled"
                        : "Attendance Disabled"}
                    </span>
                  </div>
                </FramePanel>
              </Frame>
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

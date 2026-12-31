import { ExternalLinkIcon, PlusIcon } from "lucide-react";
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
import {
  queryAllProjects,
  queryProjectCategories,
} from "~/sanity/queries/project.query";

const navItem = dashboardNavData("/dashboard/projects");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

function statusBadgeClass(status: string | null | undefined) {
  if (status === "active" || status === "completed") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700";
  }
  return "border-border bg-muted/40 text-muted-foreground";
}

async function Content() {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  const [projects, categories] = await Promise.all([
    queryAllProjects(),
    queryProjectCategories(),
  ]);

  const categoryMap = new Map(categories.map((c) => [c.slug, c.title]));

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
        actions={
          <Link
            href={"/studio/structure/projects;project" as Route}
            className="inline-flex items-center gap-2"
          >
            <Button>
              <PlusIcon size={16} /> Create Project
            </Button>
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl">
        {projects.length === 0 ? (
          <Frame className="rounded-2xl">
            <FramePanel className="text-muted-foreground rounded-xl py-12 text-center text-sm">
              <p>No projects found. Add projects in Sanity Studio.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                nativeButton={false}
                render={
                  <Link
                    href={"/studio" as Route}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <span>Open Sanity Studio</span>
                <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
              </Button>
            </FramePanel>
          </Frame>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => {
              const categoryTitle =
                categoryMap.get(project.categorySlug ?? "") ??
                project.category ??
                "Uncategorized";
              const pct = project.progress?.percentage ?? 0;
              const raised = project.progress?.raisedAmount ?? 0;
              const goal = project.progress?.goalAmount ?? 0;
              const supporters = project.progress?.supportersCount ?? 0;

              return (
                <Frame
                  key={project._id}
                  stacked
                  className="flex flex-col rounded-2xl"
                >
                  <FramePanel className="flex flex-1 flex-col justify-between gap-4 rounded-xl p-5">
                    {/* Top row: Code / Title / Category + Status badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {project.code && (
                          <span className="text-muted-foreground block font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                            {project.code}
                          </span>
                        )}
                        <p className="truncate font-serif text-base font-bold tracking-[-0.02em]">
                          {project.title}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {categoryTitle}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase ${statusBadgeClass(project.status)}`}
                      >
                        {project.status}
                      </span>
                    </div>

                    {/* Middle 3-column metrics strip */}
                    <div className="border-border/70 grid grid-cols-3 gap-2 border-y py-3 text-xs">
                      <div className="space-y-1">
                        <span className="text-muted-foreground block font-mono text-[10px] uppercase">
                          Progress
                        </span>
                        <span className="block text-sm font-medium tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground block font-mono text-[10px] uppercase">
                          Supporters
                        </span>
                        <span className="block text-sm font-medium tabular-nums">
                          {supporters}
                        </span>
                      </div>
                      <div className="space-y-1 text-right">
                        <span className="text-muted-foreground block font-mono text-[10px] uppercase">
                          Goal
                        </span>
                        <span className="block truncate font-medium tabular-nums">
                          ₦{goal.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Progress bar + summary */}
                    <div className="space-y-2.5">
                      <div className="space-y-1.5">
                        <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
                          <div
                            className="bg-primary h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        <p className="text-muted-foreground font-mono text-[11px] tabular-nums">
                          ₦{raised.toLocaleString()} raised
                        </p>
                      </div>

                      {project.summary && (
                        <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                          {project.summary}
                        </p>
                      )}
                    </div>
                  </FramePanel>

                  <FrameFooter className="flex flex-row items-center gap-2 px-5 py-3">
                    <Button
                      variant="outline"
                      className="w-full"
                      nativeButton={false}
                      render={
                        <Link
                          href={
                            `/studio/structure/projects;project;${project._id}` as Route
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      <span>Edit in Studio</span>
                      <ExternalLinkIcon
                        className="size-3.5"
                        aria-hidden="true"
                      />
                    </Button>
                  </FrameFooter>
                </Frame>
              );
            })}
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

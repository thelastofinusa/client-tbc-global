import type { Metadata, Route } from "next";
import Link from "next/link";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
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
      />

      <div className="mx-auto max-w-7xl py-6">
        {projects.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              No projects found. Add projects in Sanity Studio.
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
          <div className="grid gap-6 lg:grid-cols-3">
            {projects.map((project) => {
              const categoryTitle =
                categoryMap.get(project.categorySlug ?? "") ??
                project.category ??
                "Uncategorized";
              const pct = project.progress?.percentage ?? 0;

              return (
                <Frame key={project._id} stacked className="rounded-2xl">
                  <FramePanel className="rounded-xl p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                          {project.code}
                        </span>
                        <h3 className="mt-1 font-serif text-lg font-bold tracking-[-0.03em]">
                          {project.title}
                        </h3>
                        <p className="text-muted-foreground mt-1 text-sm">
                          {categoryTitle} · {project.status}
                        </p>
                        <p className="text-muted-foreground mt-1 text-xs">
                          {project.summary?.slice(0, 100)}...
                        </p>
                      </div>
                      <span
                        className={
                          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase" +
                          (project.status === "active"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                            : project.status === "completed"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                              : "border-border bg-muted/40 text-muted-foreground")
                        }
                      >
                        {project.status}
                      </span>
                    </div>
                    <div className="mt-4">
                      <span className="text-muted-foreground mb-1 block font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                        Progress
                      </span>
                      <div className="bg-muted h-2 w-full rounded-full">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                      <div className="mt-2 flex justify-between text-xs">
                        <span className="text-muted-foreground">{pct}%</span>
                        <span className="text-muted-foreground font-mono">
                          ₦
                          {(
                            project.progress?.raisedAmount ?? 0
                          ).toLocaleString()}
                          / ₦
                          {(project.progress?.goalAmount ?? 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <FrameFooter className="mt-4 flex-row items-center justify-between px-0 py-2 text-[10px] font-medium tracking-[0.12em] uppercase">
                      <span>
                        Supporters: {project.progress?.supportersCount ?? 0}
                      </span>
                      <Link
                        href={"/studio" as Route}
                        className="text-primary hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Edit in Studio
                      </Link>
                    </FrameFooter>
                  </FramePanel>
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

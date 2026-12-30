import type { Metadata, Route } from "next";
import Link from "next/link";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { Frame, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Input } from "~/components/shadcn/input";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { getAuditLog } from "~/lib/dashboard/data";

const navItem = dashboardNavData("/dashboard/audit-log");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

const PAGE_SIZE = 20;

type SearchParams = Promise<{ page?: string; search?: string }>;

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

function formatAction(action: string) {
  return action
    .split(/[._]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

async function Content(props: { searchParams: SearchParams }) {
  const { page: rawPage, search: rawSearch } = await props.searchParams;

  const parsedPage = Number.parseInt(rawPage ?? "1", 10);
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const search = rawSearch?.trim() ?? "";

  const { logs, total } = await getAuditLog({
    limit: PAGE_SIZE,
    offset: (requestedPage - 1) * PAGE_SIZE,
    search: search || undefined,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const buildHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (targetPage > 1) params.set("page", String(targetPage));
    if (search) params.set("search", search);
    const query = params.toString();
    return `/dashboard/audit-log${query ? `?${query}` : ""}` as Route;
  };

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />

      <div className="mx-auto max-w-7xl py-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <form
            action="/dashboard/audit-log"
            method="get"
            className="flex w-full max-w-md items-center gap-2"
          >
            <Input
              type="search"
              name="search"
              defaultValue={search}
              placeholder="Filter by action, actor, or target..."
              aria-label="Filter audit log"
              className="bg-background"
            />
            <Button type="submit" variant="outline">
              Filter
            </Button>
          </form>
          <span className="text-muted-foreground font-mono text-xs">
            {total.toLocaleString()} {total === 1 ? "entry" : "entries"}
          </span>
        </div>

        <Frame className="rounded-2xl">
          <FramePanel className="rounded-xl p-6">
            {logs.length === 0 ? (
              <p className="text-muted-foreground py-12 text-center text-sm">
                {search
                  ? "No audit log entries match your filter."
                  : "No audit log entries yet."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-border/70 text-muted-foreground border-b text-xs font-medium tracking-[0.14em] uppercase">
                      <th className="pr-4 pb-3">Actor</th>
                      <th className="pr-4 pb-3">Action</th>
                      <th className="pr-4 pb-3">Target</th>
                      <th className="pr-4 pb-3">Changes</th>
                      <th className="pb-3 text-right">At (UTC)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((entry) => (
                      <tr
                        key={entry.id}
                        className="border-border/70 hover:bg-muted/50 border-b align-top last:border-b-0"
                      >
                        <td className="py-3 pr-4">
                          {entry.actorName || entry.actorEmail ? (
                            <div className="flex flex-col">
                              <span className="text-sm font-medium">
                                {entry.actorName ?? entry.actorEmail}
                              </span>
                              {entry.actorEmail && entry.actorName && (
                                <span className="text-muted-foreground font-mono text-[10px]">
                                  {entry.actorEmail}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground font-mono text-[10px]">
                              {entry.actorId
                                ? entry.actorId.slice(0, 8)
                                : "System"}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="text-foreground font-mono text-xs font-medium">
                            {formatAction(entry.action)}
                          </span>
                          <p className="text-muted-foreground font-mono text-[10px]">
                            {entry.action}
                          </p>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="text-muted-foreground font-mono text-xs">
                            {entry.targetType ?? "-"}
                            {entry.targetId
                              ? ` · ${entry.targetId.slice(0, 8)}`
                              : ""}
                          </span>
                        </td>
                        <td className="max-w-sm py-3 pr-4">
                          {entry.meta && Object.keys(entry.meta).length > 0 ? (
                            <pre className="bg-muted/60 text-muted-foreground overflow-x-auto rounded-md p-2 font-mono text-[10px] leading-relaxed">
                              {JSON.stringify(entry.meta, null, 2)}
                            </pre>
                          ) : (
                            <span className="text-muted-foreground font-mono text-[10px]">
                              —
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <span className="text-muted-foreground font-mono text-xs">
                            {formatDateTime(entry.createdAt)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {total > 0 && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-muted-foreground font-mono text-xs">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    disabled={page <= 1}
                    render={<Link href={buildHref(Math.max(1, page - 1))} />}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    disabled={page >= totalPages}
                    render={
                      <Link href={buildHref(Math.min(totalPages, page + 1))} />
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </FramePanel>
        </Frame>
      </div>
    </React.Fragment>
  );
}

export default function Page(props: PageProps<"/dashboard/audit-log">) {
  return (
    <RoleGate section={navItem?.section as DashboardSection}>
      <Content searchParams={props.searchParams} />
    </RoleGate>
  );
}

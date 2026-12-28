/** biome-ignore-all lint/a11y/useAriaPropsSupportedByRole: <explanation> */
import { CheckIcon, ChevronDownIcon, MinusIcon } from "lucide-react";
import type { Metadata } from "next";
import React from "react";
import { RoleBadge } from "~/components/dashboard/badges";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { Frame, FramePanel } from "~/components/reui/frame";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/shadcn/table";
import {
  canAccess,
  type DashboardSection,
  type Role,
  SECTION_LABELS,
} from "~/lib/dashboard/access-control";
import { getMembers } from "~/lib/dashboard/data";
import {
  PERMISSION_MATRIX,
  PERMISSIONS,
  ROLE_META,
  ROLES,
} from "~/lib/dashboard/roles";

const navItem = dashboardNavData("/dashboard/roles");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

function AccessGlyph({ allowed, label }: { allowed: boolean; label: string }) {
  return allowed ? (
    <span
      className="mx-auto inline-flex size-6 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
      aria-label={label}
    >
      <CheckIcon className="size-3.5" aria-hidden="true" />
    </span>
  ) : (
    <span
      className="text-muted-foreground/50 mx-auto inline-flex size-6 items-center justify-center rounded-full"
      aria-label={label}
    >
      <MinusIcon className="size-3.5" aria-hidden="true" />
    </span>
  );
}

function MobileAccessList({
  title,
  items,
  isAllowed,
  labels,
}: {
  title: string;
  items: readonly string[];
  isAllowed: (item: string, role: Role) => boolean;
  labels: { allowed: string; denied: string };
}) {
  return (
    <Frame className="rounded-2xl md:hidden">
      <FramePanel className="divide-border/70 divide-y rounded-xl p-0">
        {items.map((item) => {
          const enabledRoles = ROLES.filter((role) => isAllowed(item, role));
          return (
            <details key={item} className="group px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 truncate">{item}</span>
                <span className="text-muted-foreground flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tabular-nums">
                  {enabledRoles.length}/{ROLES.length}
                  <ChevronDownIcon
                    className="size-3.5 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </span>
              </summary>
              <div className="mt-2.5 flex flex-wrap gap-1.5 pt-1">
                {ROLES.map((role) => {
                  const allowed = isAllowed(item, role);
                  return (
                    <span
                      key={role}
                      className={
                        allowed
                          ? "inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : "bg-muted/60 text-muted-foreground/70 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] line-through"
                      }
                      aria-label={`${ROLE_META[role].label}: ${allowed ? labels.allowed : labels.denied}`}
                    >
                      {ROLE_META[role].label}
                    </span>
                  );
                })}
              </div>
              <span className="sr-only">{title}</span>
            </details>
          );
        })}
      </FramePanel>
    </Frame>
  );
}

async function Content() {
  const members = await getMembers();
  const sections = Object.keys(SECTION_LABELS) as DashboardSection[];
  const countFor = (role: Role) =>
    members.filter((m) => m.status === "approved" && m.role === role).length;

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />

      <div className="space-y-8">
        {/* Mobile: compact role strip; Desktop: full role frames */}
        <Frame className="rounded-2xl md:hidden">
          <FramePanel className="bg-border/70 grid grid-cols-2 gap-px overflow-hidden rounded-xl p-0">
            {ROLES.map((role) => {
              const count = countFor(role);
              return (
                <div
                  key={role}
                  className="bg-card flex items-center justify-between gap-2 px-3.5 py-2.5 last-of-type:col-span-2"
                >
                  <RoleBadge role={role} />
                  <span className="font-serif text-base font-bold tabular-nums">
                    {count}
                  </span>
                </div>
              );
            })}
          </FramePanel>
        </Frame>

        <div className="hidden gap-4 md:grid md:grid-cols-2 xl:grid-cols-5">
          {ROLES.map((role) => {
            const count = countFor(role);
            return (
              <Frame
                key={role}
                stacked
                className="flex flex-col rounded-2xl last-of-type:col-span-2 xl:last-of-type:col-span-1"
              >
                <FramePanel className="flex flex-1 flex-col gap-3 rounded-xl p-4">
                  <RoleBadge role={role} />
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {ROLE_META[role].description}
                  </p>
                  <p className="mt-auto font-serif text-2xl font-extrabold tabular-nums">
                    {count}
                    <span className="text-muted-foreground ml-1.5 font-sans text-xs font-normal">
                      {count === 1 ? "person" : "people"}
                    </span>
                  </p>
                </FramePanel>
              </Frame>
            );
          })}
        </div>

        {/* Permission Matrix */}
        <section aria-labelledby="permissions-heading" className="space-y-3">
          <div className="flex items-baseline justify-between gap-2 px-6">
            <h2
              id="permissions-heading"
              className="font-serif text-lg font-bold tracking-[-0.02em]"
            >
              Permission matrix
            </h2>
            <span className="text-muted-foreground font-mono text-[10px] uppercase">
              {PERMISSIONS.length} capabilities
            </span>
          </div>

          <MobileAccessList
            title="Permission matrix"
            items={PERMISSIONS}
            isAllowed={(permission, role) =>
              PERMISSION_MATRIX[role].includes(
                permission as (typeof PERMISSIONS)[number],
              )
            }
            labels={{ allowed: "Allowed", denied: "Not allowed" }}
          />

          <Frame className="hidden rounded-2xl md:block">
            <FramePanel className="overflow-x-auto rounded-xl p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-48">Permission</TableHead>
                    {ROLES.map((role) => (
                      <TableHead
                        key={role}
                        className="text-center whitespace-nowrap"
                      >
                        {ROLE_META[role].label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {PERMISSIONS.map((permission) => (
                    <TableRow key={permission}>
                      <TableCell className="text-sm font-medium">
                        {permission}
                      </TableCell>
                      {ROLES.map((role) => {
                        const allowed =
                          PERMISSION_MATRIX[role].includes(permission);
                        return (
                          <TableCell key={role} className="text-center">
                            <AccessGlyph
                              allowed={allowed}
                              label={allowed ? "Allowed" : "Not allowed"}
                            />
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </FramePanel>
          </Frame>
        </section>

        {/* Dashboard Pages */}
        <section aria-labelledby="pages-heading" className="space-y-3">
          <div className="flex items-baseline justify-between gap-2 px-6">
            <h2
              id="pages-heading"
              className="font-serif text-lg font-bold tracking-[-0.02em]"
            >
              Dashboard pages
            </h2>
            <span className="text-muted-foreground font-mono text-[10px] uppercase">
              {sections.length} sections
            </span>
          </div>

          <MobileAccessList
            title="Dashboard pages"
            items={sections.map((s) => SECTION_LABELS[s])}
            isAllowed={(label, role) => {
              const section = sections.find((s) => SECTION_LABELS[s] === label);
              return section ? canAccess(role, section) : false;
            }}
            labels={{ allowed: "Can open", denied: "Can’t open" }}
          />

          <Frame className="hidden rounded-2xl md:block">
            <FramePanel className="overflow-x-auto rounded-xl p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-48">Page</TableHead>
                    {ROLES.map((role) => (
                      <TableHead
                        key={role}
                        className="text-center whitespace-nowrap"
                      >
                        {ROLE_META[role].label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sections.map((section) => (
                    <TableRow key={section}>
                      <TableCell className="text-sm font-medium">
                        {SECTION_LABELS[section]}
                      </TableCell>
                      {ROLES.map((role) => {
                        const allowed = canAccess(role, section);
                        return (
                          <TableCell key={role} className="text-center">
                            <AccessGlyph
                              allowed={allowed}
                              label={allowed ? "Can open" : "Can’t open"}
                            />
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </FramePanel>
          </Frame>
        </section>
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

import { format, parseISO } from "date-fns";
import {
  ArrowRightIcon,
  BellRingIcon,
  CalendarCheckIcon,
  CalendarIcon,
  HeartHandshakeIcon,
  HistoryIcon,
  PercentIcon,
  QrCodeIcon,
  ScanLineIcon,
  UserCheckIcon,
  UsersIcon,
} from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import type { DashboardViewer } from "~/lib/dashboard/access";
import {
  getAttendanceSnapshot,
  getMembers,
  getMyAttendance,
  getNewSubmissionCounts,
  getSupporters,
  getTotalSubmissionCounts,
} from "~/lib/dashboard/data";
import { pickNextService } from "~/lib/dashboard/next-service";
import type { ChurchService } from "~/lib/dashboard/types";
import type { ProjectQueryResult } from "~/sanity/queries/project.query";
import { Button } from "../shadcn/button";
import { Progress } from "../shadcn/progress";
import { MemberStatusBadge } from "./badges";
import { AttendanceChart } from "./charts";
import { PageHeader } from "./page-header";
import { StatCard } from "./stat-card";

function greeting(viewer: DashboardViewer) {
  return `Welcome back, ${viewer.firstName}`;
}

function delta(current: number, previous: number) {
  const diff = current - previous;
  return `${diff >= 0 ? "+" : ""}${diff} vs the service before`;
}

async function getApiBaseUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function fetchProjects(): Promise<ProjectQueryResult[]> {
  try {
    const baseUrl = await getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/projects`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data.projects ?? data.data ?? []);
  } catch {
    return [];
  }
}

type RawService = Partial<ChurchService> & {
  _id?: string;
  dayOfWeek?: string;
};

async function fetchServices(): Promise<ChurchService[]> {
  try {
    const baseUrl = await getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/services`, { cache: "no-store" });
    if (!res.ok) return [];

    const data: unknown = await res.json();
    const list = Array.isArray(data)
      ? data
      : data && typeof data === "object"
        ? ((data as Record<string, unknown>).services ??
          (data as Record<string, unknown>).data ??
          (data as Record<string, unknown>).items ??
          [])
        : [];

    if (!Array.isArray(list)) return [];

    return (list as RawService[])
      .map((item) => ({
        ...(item as ChurchService),
        id: item.id ?? item._id ?? "",
        day: item.day ?? item.dayOfWeek ?? "",
      }))
      .filter((item) => item.day.trim().length > 0);
  } catch {
    return [];
  }
}

/* ───────────────────────── Shared Framed Blocks ───────────────────────── */

function NextServiceCard({
  service,
  action,
}: {
  service: ChurchService | null;
  action: { href: string; label: string; icon: typeof QrCodeIcon };
}) {
  const Icon = action.icon;
  return (
    <Frame stacked className="flex flex-col rounded-2xl">
      <FramePanel className="flex flex-1 flex-col justify-between gap-6 rounded-xl p-6">
        <FrameHeader className="gap-1.5 p-0">
          <span className="text-muted-foreground font-mono text-[10px] font-bold tracking-[0.16em] uppercase">
            Next service
          </span>
          {service ? (
            <>
              <FrameTitle className="mt-1 font-serif text-2xl font-extrabold tracking-[-0.04em]">
                {service.name}
              </FrameTitle>
              <FrameDescription className="text-sm">
                {service.day} · {service.time} · {service.location}
              </FrameDescription>
            </>
          ) : (
            <FrameDescription className="mt-1 text-sm">
              No services yet. Add them in Sanity Studio.
            </FrameDescription>
          )}
        </FrameHeader>
      </FramePanel>
      <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5">
        <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
          {service ? service.kind : "Schedule"}
        </span>
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href={action.href as "/dashboard"} />}
        >
          <Icon className="size-3.5" />
          {action.label}
        </Button>
      </FrameFooter>
    </Frame>
  );
}

function UpcomingList({
  services,
  manage,
}: {
  services: ChurchService[];
  manage?: boolean;
}) {
  return (
    <Frame className="flex flex-col rounded-2xl">
      <FramePanel className="flex flex-1 flex-col gap-4 rounded-xl p-6">
        <FrameHeader className="flex-row items-center justify-between gap-3 p-0">
          <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
            Coming up
          </FrameTitle>
          {manage && (
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/dashboard/services" />}
            >
              Manage
              <ArrowRightIcon className="size-3.5" />
            </Button>
          )}
        </FrameHeader>

        {services.length === 0 ? (
          <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
            Nothing scheduled yet.
          </p>
        ) : (
          <ul className="divide-border/70 divide-y">
            {services.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {s.day} · {s.time}
                  </p>
                </div>
                <span className="text-muted-foreground font-mono text-[10px] uppercase">
                  {s.kind}
                </span>
              </li>
            ))}
          </ul>
        )}
      </FramePanel>
    </Frame>
  );
}

function ProjectsCard({
  projects,
  manage,
}: {
  projects: ProjectQueryResult[];
  manage?: boolean;
}) {
  return (
    <Frame className="flex flex-col rounded-2xl">
      <FramePanel className="flex flex-1 flex-col gap-4 rounded-xl p-6">
        <FrameHeader className="flex-row items-center justify-between gap-3 p-0">
          <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
            Projects
          </FrameTitle>
          {manage && (
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/dashboard/projects" />}
            >
              Manage
              <ArrowRightIcon className="size-3.5" />
            </Button>
          )}
        </FrameHeader>

        {projects.length === 0 ? (
          <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
            No projects yet. Add them in Sanity Studio.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {projects.slice(0, 4).map((p) => {
              const pct = p.progress?.percentage ?? 0;
              return (
                <li key={p.slug ?? p._id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="truncate font-medium">{p.title}</span>
                    <span className="text-muted-foreground shrink-0 font-mono text-xs tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <Progress value={pct} />
                </li>
              );
            })}
          </ul>
        )}
      </FramePanel>
    </Frame>
  );
}

/* ───────────────────────── Super admin ───────────────────────── */
export async function SuperAdminOverview({
  viewer,
}: {
  viewer: DashboardViewer;
}) {
  const [members, snapshot, services, projects, totals] = await Promise.all([
    getMembers(),
    getAttendanceSnapshot(),
    fetchServices(),
    fetchProjects(),
    getTotalSubmissionCounts(),
  ]);
  const approved = members.filter((m) => m.status === "approved");
  const pending = members.filter((m) => m.status === "pending");

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Super admin"
        title={greeting(viewer)}
        description="Here’s what needs your attention across the ministry today."
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/attendance" />}
          >
            <QrCodeIcon />
            Open check-in
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard
            label="Members"
            value={approved.length}
            hint="Approved and active"
            icon={UsersIcon}
          />
          <StatCard
            label="Pending approval"
            value={pending.length}
            hint="Waiting for your decision"
            icon={UserCheckIcon}
            highlight={pending.length > 0}
          />
          <StatCard
            label="Last service"
            value={snapshot.presentCount}
            hint={
              snapshot.lastServiceDate
                ? delta(snapshot.presentCount, snapshot.previousCount)
                : "No check-ins yet"
            }
            icon={CalendarCheckIcon}
          />
          <StatCard
            label="Sponsors & partners"
            value={totals.sponsors + totals.partners}
            hint={`${totals.sponsors} sponsors · ${totals.partners} partners`}
            icon={HeartHandshakeIcon}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Frame className="rounded-2xl xl:col-span-2">
            <FramePanel className="flex flex-col gap-4 rounded-xl p-6">
              <FrameHeader className="gap-1 p-0">
                <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                  Attendance
                </FrameTitle>
                <FrameDescription className="text-xs">
                  Check-ins at the last 8 service days
                </FrameDescription>
              </FrameHeader>
              <AttendanceChart data={snapshot.trend} />
            </FramePanel>
          </Frame>

          <Frame className="flex flex-col rounded-2xl">
            <FramePanel className="flex flex-1 flex-col gap-4 rounded-xl p-6">
              <FrameHeader className="flex-row items-center justify-between gap-2 p-0">
                <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                  Needs your approval
                </FrameTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/dashboard/members?status=pending" />}
                >
                  Review
                  <ArrowRightIcon className="size-3.5" />
                </Button>
              </FrameHeader>

              {pending.length === 0 ? (
                <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
                  All caught up.
                </p>
              ) : (
                <ul className="divide-border/70 divide-y">
                  {pending.slice(0, 4).map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {m.firstName} {m.lastName}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          Joined {format(parseISO(m.joinedAt), "d MMM")}
                        </p>
                      </div>
                      <MemberStatusBadge status={m.status} />
                    </li>
                  ))}
                </ul>
              )}
            </FramePanel>
          </Frame>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <NextServiceCard
            service={pickNextService(services)}
            action={{
              href: "/dashboard/attendance",
              label: "Open check-in",
              icon: QrCodeIcon,
            }}
          />
          <ProjectsCard projects={projects} manage />
        </div>
      </div>
    </React.Fragment>
  );
}

/* ───────────────────────── Admin ───────────────────────── */
export async function AdminOverview({ viewer }: { viewer: DashboardViewer }) {
  const [snapshot, services, newCounts, sponsors, partners] = await Promise.all(
    [
      getAttendanceSnapshot(),
      fetchServices(),
      getNewSubmissionCounts(),
      getSupporters("sponsor"),
      getSupporters("partner"),
    ],
  );

  const recent = [...sponsors, ...partners]
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 4);

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Admin"
        title={greeting(viewer)}
        description="Services, attendance and follow-ups for this week."
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/attendance" />}
          >
            <QrCodeIcon />
            Open check-in
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            label="Last service"
            value={snapshot.presentCount}
            hint={
              snapshot.lastServiceDate
                ? delta(snapshot.presentCount, snapshot.previousCount)
                : "No check-ins yet"
            }
            icon={CalendarCheckIcon}
          />
          <StatCard
            label="Absent members"
            value={snapshot.absent.length}
            hint="Didn’t check in at the last service"
            icon={BellRingIcon}
            highlight={snapshot.absent.length > 0}
          />
          <StatCard
            label="New sponsors"
            value={newCounts.sponsors}
            hint="Waiting for a reply"
            icon={HeartHandshakeIcon}
          />
          <StatCard
            label="New partners"
            value={newCounts.partners}
            hint="Waiting for a reply"
            icon={UsersIcon}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Frame className="rounded-2xl xl:col-span-2">
            <FramePanel className="flex flex-col gap-4 rounded-xl p-6">
              <FrameHeader className="gap-1 p-0">
                <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                  Attendance
                </FrameTitle>
                <FrameDescription className="text-xs">
                  Check-ins at the last 8 service days
                </FrameDescription>
              </FrameHeader>
              <AttendanceChart data={snapshot.trend} />
            </FramePanel>
          </Frame>

          <Frame className="flex flex-col rounded-2xl">
            <FramePanel className="flex flex-1 flex-col gap-4 rounded-xl p-6">
              <FrameHeader className="flex-row items-center justify-between gap-2 p-0">
                <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                  Latest requests
                </FrameTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/dashboard/sponsors" />}
                >
                  View
                  <ArrowRightIcon className="size-3.5" />
                </Button>
              </FrameHeader>

              {recent.length === 0 ? (
                <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
                  No sponsor or partner requests yet.
                </p>
              ) : (
                <ul className="divide-border/70 divide-y">
                  {recent.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{r.name}</p>
                        <p className="text-muted-foreground truncate text-xs">
                          {r.projectTitle ?? r.plan}
                        </p>
                      </div>
                      <span className="bg-muted text-muted-foreground shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase">
                        {r.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </FramePanel>
          </Frame>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <NextServiceCard
            service={pickNextService(services)}
            action={{
              href: "/dashboard/attendance",
              label: "Open check-in",
              icon: QrCodeIcon,
            }}
          />
          <UpcomingList services={services} manage />
        </div>
      </div>
    </React.Fragment>
  );
}

/* ───────────────────────── Usher ───────────────────────── */
export async function UsherOverview({ viewer }: { viewer: DashboardViewer }) {
  const [snapshot, services] = await Promise.all([
    getAttendanceSnapshot(),
    fetchServices(),
  ]);
  const next = pickNextService(services);

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Usher"
        title={greeting(viewer)}
        description="Open check-in at the entrance and show the code to everyone arriving."
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <NextServiceCard
            service={next}
            action={{
              href: "/dashboard/attendance",
              label: "Show check-in code",
              icon: QrCodeIcon,
            }}
          />

          <div className="grid grid-cols-2 gap-3">
            <StatCard
              label="Present last service"
              value={snapshot.presentCount}
              hint="Checked in by QR"
              icon={CalendarCheckIcon}
            />
            <StatCard
              label="Expected next"
              value={next?.expected ?? 0}
              hint={next?.name ?? "No service scheduled"}
              icon={UsersIcon}
            />
            <Frame className="col-span-2 rounded-2xl">
              <FramePanel className="flex flex-col gap-3 rounded-xl p-6">
                <FrameHeader className="gap-1 p-0">
                  <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                    Checking yourself in?
                  </FrameTitle>
                  <FrameDescription className="text-sm leading-relaxed">
                    Ushers scan in like everyone else. Ask another usher to show
                    the code, then scan it from your dashboard.
                  </FrameDescription>
                </FrameHeader>
              </FramePanel>
              <FrameFooter className="flex-row items-center justify-end px-6 py-3">
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/dashboard/scan" />}
                >
                  <ScanLineIcon className="size-3.5" />
                  Scan to check in
                </Button>
              </FrameFooter>
            </Frame>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}

/* ───────────────────────── Media team ───────────────────────── */
export async function MediaOverview({ viewer }: { viewer: DashboardViewer }) {
  const [snapshot, services, projects, totals] = await Promise.all([
    getAttendanceSnapshot(),
    fetchServices(),
    fetchProjects(),
    getTotalSubmissionCounts(),
  ]);
  const next = pickNextService(services);
  const firstProject = projects[0] ?? null;
  const sponsors = projects.reduce(
    (sum, p) => sum + (p.progress?.supportersCount ?? 0),
    0,
  );

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Media team"
        title={greeting(viewer)}
        description="What’s coming up and the latest numbers you can share."
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/services" />}
          >
            <CalendarIcon />
            Manage events
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            label="Last service"
            value={snapshot.presentCount}
            hint="People who attended"
            icon={CalendarCheckIcon}
          />
          <StatCard
            label={firstProject?.title ?? "Projects"}
            value={
              firstProject ? `${firstProject.progress?.percentage ?? 0}%` : "—"
            }
            hint={
              firstProject ? "Of the project done" : `${projects.length} active`
            }
            icon={UserCheckIcon}
          />
          <StatCard
            label="Sponsors"
            value={Math.max(sponsors, totals.sponsors)}
            hint="Across all projects"
            icon={HeartHandshakeIcon}
          />
          <StatCard
            label="Next gathering"
            value={next?.time ?? "—"}
            hint={next?.day ?? "Nothing scheduled"}
            icon={CalendarIcon}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <UpcomingList services={services} manage />
          <Frame className="flex flex-col rounded-2xl">
            <FramePanel className="flex flex-1 flex-col gap-3 rounded-xl p-6">
              <FrameHeader className="gap-1 p-0">
                <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                  Check in
                </FrameTitle>
                <FrameDescription className="text-sm leading-relaxed">
                  Scan the QR code at church to record your own attendance.
                </FrameDescription>
              </FrameHeader>
            </FramePanel>
            <FrameFooter className="flex-row items-center justify-end px-6 py-3">
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/dashboard/scan" />}
              >
                <ScanLineIcon className="size-3.5" />
                Scan to check in
              </Button>
            </FrameFooter>
          </Frame>
        </div>
      </div>
    </React.Fragment>
  );
}

/* ───────────────────────── Attendee ───────────────────────── */
export async function AttendeeOverview({
  viewer,
}: {
  viewer: DashboardViewer;
}) {
  const [mine, services, projects] = await Promise.all([
    getMyAttendance(viewer.id),
    fetchServices(),
    fetchProjects(),
  ]);

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Member"
        title={greeting(viewer)}
        description="The Burning Church Global is a house of worship rooted in Kudenda, Kaduna. We’re glad you’re here."
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <NextServiceCard
            service={pickNextService(services)}
            action={{
              href: "/dashboard/scan",
              label: "Scan to check in",
              icon: ScanLineIcon,
            }}
          />

          <div className="grid grid-cols-2 gap-3">
            <StatCard
              label="Attendance"
              value={`${mine.attendanceRate}%`}
              hint="Last 8 weeks"
              icon={PercentIcon}
            />
            <StatCard
              label="Last attended"
              value={
                mine.lastAttended
                  ? format(parseISO(mine.lastAttended), "d MMM")
                  : "—"
              }
              hint="From church records"
              icon={HistoryIcon}
            />
            <div className="col-span-2">
              <ProjectsCard projects={projects} />
            </div>
          </div>
        </div>

        <UpcomingList services={services} />
      </div>
    </React.Fragment>
  );
}

import type { Metadata, Route } from "next";
import Link from "next/link";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import {
  AttendanceChart,
  GivingByProjectChart,
  GivingChart,
  MemberGrowthChart,
} from "~/components/dashboard/reports-charts";
import { RoleGate } from "~/components/dashboard/role-gate";
import { Frame, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import {
  getReportsData,
  parseReportRange,
  REPORT_RANGES,
} from "~/lib/dashboard/reports";

const navItem = dashboardNavData("/dashboard/reports");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

type SearchParams = Promise<{ range?: string }>;

const naira = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Frame className="rounded-2xl">
      <FramePanel className="rounded-xl p-5">
        <p className="text-muted-foreground font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
          {label}
        </p>
        <p className="mt-2 font-serif text-2xl font-extrabold tracking-[-0.03em]">
          {value}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
      </FramePanel>
    </Frame>
  );
}

async function Content(props: { searchParams: SearchParams }) {
  const { range: rawRange } = await props.searchParams;
  const range = parseReportRange(rawRange);
  const data = await getReportsData(range);
  const activeRange =
    REPORT_RANGES.find((item) => item.value === range) ?? REPORT_RANGES[1];

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />

      <div className="mx-auto max-w-7xl py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {REPORT_RANGES.map((item) => (
              <Button
                key={item.value}
                type="button"
                size="sm"
                variant={item.value === range ? "default" : "outline"}
                nativeButton={false}
                render={
                  <Link
                    href={`/dashboard/reports?range=${item.value}` as Route}
                  />
                }
              >
                {item.label}
              </Button>
            ))}
          </div>
          <span className="text-muted-foreground font-mono text-xs uppercase">
            {activeRange.label}
          </span>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Check-ins"
            value={data.totals.checkIns.toLocaleString()}
            hint="Present attendance records"
          />
          <StatCard
            label="Giving received"
            value={naira(data.totals.givenNaira)}
            hint="Recorded supporter payments"
          />
          <StatCard
            label="Confirmed supporters"
            value={data.totals.confirmedSupporters.toLocaleString()}
            hint="All-time confirmed sponsors & partners"
          />
          <StatCard
            label="Members"
            value={data.totals.members.toLocaleString()}
            hint="All registered members"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Frame className="rounded-2xl">
            <FramePanel className="rounded-xl p-6">
              <div className="mb-4">
                <h3 className="font-serif text-lg font-bold tracking-[-0.03em]">
                  Attendance
                </h3>
                <p className="text-muted-foreground text-sm">
                  Check-ins per day
                </p>
              </div>
              {data.attendance.length > 0 ? (
                <AttendanceChart data={data.attendance} />
              ) : (
                <p className="text-muted-foreground py-16 text-center text-sm">
                  No attendance records in this range.
                </p>
              )}
            </FramePanel>
          </Frame>

          <Frame className="rounded-2xl">
            <FramePanel className="rounded-xl p-6">
              <div className="mb-4">
                <h3 className="font-serif text-lg font-bold tracking-[-0.03em]">
                  Giving
                </h3>
                <p className="text-muted-foreground text-sm">
                  Payments received per day
                </p>
              </div>
              {data.giving.length > 0 ? (
                <GivingChart data={data.giving} />
              ) : (
                <p className="text-muted-foreground py-16 text-center text-sm">
                  No recorded payments in this range.
                </p>
              )}
            </FramePanel>
          </Frame>

          <Frame className="rounded-2xl">
            <FramePanel className="rounded-xl p-6">
              <div className="mb-4">
                <h3 className="font-serif text-lg font-bold tracking-[-0.03em]">
                  Giving by Project
                </h3>
                <p className="text-muted-foreground text-sm">
                  Payments grouped by project
                </p>
              </div>
              {data.givingByProject.length > 0 ? (
                <GivingByProjectChart data={data.givingByProject} />
              ) : (
                <p className="text-muted-foreground py-16 text-center text-sm">
                  No project payments in this range.
                </p>
              )}
            </FramePanel>
          </Frame>

          <Frame className="rounded-2xl">
            <FramePanel className="rounded-xl p-6">
              <div className="mb-4">
                <h3 className="font-serif text-lg font-bold tracking-[-0.03em]">
                  Member Growth
                </h3>
                <p className="text-muted-foreground text-sm">
                  New registrations by status
                </p>
              </div>
              {data.memberGrowth.length > 0 ? (
                <MemberGrowthChart data={data.memberGrowth} />
              ) : (
                <p className="text-muted-foreground py-16 text-center text-sm">
                  No new members in this range.
                </p>
              )}
            </FramePanel>
          </Frame>
        </div>
      </div>
    </React.Fragment>
  );
}

export default function Page(props: { searchParams: SearchParams }) {
  return (
    <RoleGate section={navItem?.section as DashboardSection}>
      <Content searchParams={props.searchParams} />
    </RoleGate>
  );
}

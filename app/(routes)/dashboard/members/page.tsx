import type { Metadata } from "next";
import React from "react";
import { MembersTable } from "~/components/dashboard/members-table";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { getMemberNotesByMember, getMembers } from "~/lib/dashboard/data";
import type { MemberStatus } from "~/lib/dashboard/types";

const navItem = dashboardNavData("/dashboard/members");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

const statuses: MemberStatus[] = ["pending", "approved", "suspended"];

type SearchParams = Promise<{ status?: string }>;

async function Content(props: { searchParams: SearchParams }) {
  const { status } = await props.searchParams;
  const initialFilter = statuses.find((s) => s === status) ?? "all";
  const [viewer, list, notes] = await Promise.all([
    getDashboardViewer(),
    getMembers(),
    getMemberNotesByMember(),
  ]);

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />

      <MembersTable
        initialMembers={list}
        initialFilter={initialFilter}
        viewerRole={viewer?.baseRole}
        initialNotes={notes}
      />
    </React.Fragment>
  );
}

export default function Page(props: PageProps<"/dashboard/members">) {
  return (
    <RoleGate section={navItem?.section as DashboardSection}>
      <Content searchParams={props.searchParams} />
    </RoleGate>
  );
}

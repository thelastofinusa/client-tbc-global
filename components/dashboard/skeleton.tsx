/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
"use client";

/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import { usePathname } from "next/navigation";
import { dashboardNav } from "~/components/dashboard/nav-config";
import {
  Frame,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "~/components/reui/frame";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
} from "~/components/shadcn/sidebar";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import { ROLES } from "~/lib/dashboard/roles";

const LOADING_GROUP_COUNTS = dashboardNav.map((group) => group.items.length);

function PageHeaderSkeleton({
  hasDescription = true,
}: {
  hasDescription?: boolean;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 px-6 pb-6 sm:flex-row sm:items-end">
      <div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-px w-8" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="mt-3 h-9 w-56 max-w-full sm:h-12 sm:w-64" />
        {hasDescription && (
          <div className="mt-1.5 space-y-1.5">
            <Skeleton className="h-4 w-80 max-w-full" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
        )}
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeaderSkeleton />

      <div className="max-w-3xl">
        {/* Personal details Frame */}
        <Frame className="rounded-xl">
          <FramePanel className="gap-6 rounded-lg p-6 sm:p-7">
            <FrameHeader className="gap-1.5 p-0">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </FrameHeader>

            <div className="mt-6 flex flex-col gap-4">
              {/* Full name & Email */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-12 w-full rounded-md" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-12 w-full rounded-md" />
                  <Skeleton className="h-3 w-52 max-w-full" />
                </div>
              </div>

              {/* Location & Phone */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-12 w-full rounded-md" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-12 w-full rounded-md" />
                </div>
              </div>

              {/* Address & Birthday */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-12 w-full rounded-md" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-12 w-full rounded-md" />
                </div>
              </div>
            </div>
          </FramePanel>

          <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5 sm:px-7">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-28 rounded-md" />
          </FrameFooter>
        </Frame>

        {/* Socials Frame */}
        <Frame className="rounded-xl">
          <FramePanel className="gap-5 rounded-lg p-6 sm:p-7">
            <FrameHeader className="gap-1.5 p-0">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-64 max-w-full" />
            </FrameHeader>

            <div className="mt-6 flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-background flex items-center justify-between gap-3 rounded-lg border px-4 py-3"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-52 max-w-full" />
                  </div>
                  <Skeleton className="h-3.5 w-12 shrink-0" />
                </div>
              ))}
            </div>
          </FramePanel>

          <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5 sm:px-7">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-36 rounded-md" />
          </FrameFooter>
        </Frame>
      </div>
    </div>
  );
}

function MatrixSectionSkeleton({
  rows = 6,
  titleWidth = "w-36",
  metaWidth = "w-24",
}: {
  rows?: number;
  titleWidth?: string;
  metaWidth?: string;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-2 px-6">
        <Skeleton className={`h-6 ${titleWidth}`} />
        <Skeleton className={`h-3 ${metaWidth}`} />
      </div>

      {/* Mobile accordion rows */}
      <Frame className="rounded-2xl md:hidden">
        <FramePanel className="divide-border/70 divide-y rounded-xl p-0">
          {Array.from({ length: rows }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-3 w-10 shrink-0" />
            </div>
          ))}
        </FramePanel>
      </Frame>

      {/* Desktop matrix table */}
      <Frame className="hidden rounded-2xl md:block">
        <FramePanel className="overflow-x-auto rounded-xl p-0">
          <div className="border-border/70 grid grid-cols-[minmax(12rem,1.6fr)_repeat(5,minmax(0,1fr))] items-center gap-3 border-b px-4 py-3">
            <Skeleton className="h-3.5 w-24" />
            {ROLES.map((role) => (
              <Skeleton key={role} className="mx-auto h-3.5 w-16" />
            ))}
          </div>
          <div className="divide-border/70 divide-y">
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <div
                key={rowIndex}
                className="grid grid-cols-[minmax(12rem,1.6fr)_repeat(5,minmax(0,1fr))] items-center gap-3 px-4 py-3.5"
              >
                <Skeleton className="h-4 w-44 max-w-full" />
                {ROLES.map((role) => (
                  <Skeleton
                    key={role}
                    className="mx-auto size-6 rounded-full"
                  />
                ))}
              </div>
            ))}
          </div>
        </FramePanel>
      </Frame>
    </section>
  );
}

function RolesSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 px-6 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-px w-8" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="mt-3 h-9 w-44 sm:h-10" />
          <div className="mt-1.5 space-y-1.5">
            <Skeleton className="h-4 w-80 max-w-full" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {/* Mobile role strip */}
        <Frame className="rounded-2xl md:hidden">
          <FramePanel className="bg-border/70 grid grid-cols-2 gap-px overflow-hidden rounded-xl p-0">
            {ROLES.map((role) => (
              <div
                key={role}
                className="bg-card flex items-center justify-between gap-2 px-3.5 py-2.5 last-of-type:col-span-2"
              >
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-6" />
              </div>
            ))}
          </FramePanel>
        </Frame>

        {/* Desktop role frames */}
        <div className="hidden gap-4 md:grid md:grid-cols-2 xl:grid-cols-5">
          {ROLES.map((role) => (
            <Frame
              key={role}
              stacked
              className="flex flex-col rounded-2xl last-of-type:col-span-2 xl:last-of-type:col-span-1"
            >
              <FramePanel className="flex flex-1 flex-col gap-3 rounded-xl p-4">
                <Skeleton className="h-5 w-24 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-4/5" />
                </div>
                <Skeleton className="mt-auto h-7 w-16" />
              </FramePanel>
            </Frame>
          ))}
        </div>

        <MatrixSectionSkeleton rows={6} titleWidth="w-40" metaWidth="w-24" />
        <MatrixSectionSkeleton rows={8} titleWidth="w-36" metaWidth="w-20" />
      </div>
    </div>
  );
}

function MembersSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeaderSkeleton />

      <div className="flex flex-col gap-5">
        {/* Filter tabs + search input */}
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-20 rounded-md" />
            ))}
          </div>
          <Skeleton className="h-9 w-full rounded-md lg:max-w-xs" />
        </div>

        {/* Member cards grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Frame key={index} stacked className="flex flex-col rounded-2xl">
              <FramePanel className="flex flex-1 flex-col justify-between gap-4 rounded-xl p-5">
                {/* Avatar + name + status badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Skeleton className="size-10 shrink-0 rounded-full" />
                    <div className="min-w-0 space-y-1.5">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-44" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
                </div>

                {/* Requested / Attendance / Joined */}
                <div className="border-border/70 grid grid-cols-3 gap-2 border-y py-3">
                  <div className="space-y-1.5">
                    <Skeleton className="h-2.5 w-14" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                  <div className="space-y-1.5">
                    <Skeleton className="h-2.5 w-14" />
                    <Skeleton className="h-4 w-10" />
                  </div>
                  <div className="flex flex-col items-end space-y-1.5">
                    <Skeleton className="h-2.5 w-10" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                </div>

                {/* Assigned role select */}
                <div className="space-y-1.5">
                  <Skeleton className="h-2.5 w-20" />
                  <Skeleton className="h-8 w-full rounded-md" />
                </div>
              </FramePanel>

              {/* Card footer actions */}
              <FrameFooter className="flex flex-row items-center gap-2 px-5 py-3">
                <Skeleton className="h-9 flex-1 rounded-md" />
                <Skeleton className="h-9 w-24 rounded-md" />
              </FrameFooter>
            </Frame>
          ))}
        </div>
      </div>
    </div>
  );
}

function DefaultDashboardSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-6">
      {/* Summary stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="bg-sidebar gap-0 space-y-3 rounded-[20px] p-4"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="bg-card h-4 w-24 rounded-sm" />
              <Skeleton className="bg-card size-5 rounded-md" />
            </div>
            <Skeleton className="bg-card h-7 w-20 rounded-md" />
            <Skeleton className="bg-card h-3 w-32 rounded-sm" />
          </div>
        ))}
      </div>

      {/* Main content / table panel */}
      <div className="bg-sidebar flex-1 gap-0 space-y-4 rounded-[20px] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="bg-card h-9 w-full max-w-xs rounded-md" />
          <Skeleton className="bg-card h-9 w-24 rounded-md" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="bg-card h-12 w-full rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}

function renderContentByPathname(pathname: string) {
  if (
    pathname === "/dashboard/settings" ||
    pathname.startsWith("/dashboard/settings/")
  ) {
    return <SettingsSkeleton />;
  }

  if (
    pathname === "/dashboard/roles" ||
    pathname.startsWith("/dashboard/roles/")
  ) {
    return <RolesSkeleton />;
  }

  if (
    pathname === "/dashboard/members" ||
    pathname.startsWith("/dashboard/members/")
  ) {
    return <MembersSkeleton />;
  }

  return <DefaultDashboardSkeleton />;
}

export const DashboardLoadingShell = () => {
  const pathname = usePathname();

  return (
    <SidebarProvider className="relative h-dvh min-h-0 w-full overflow-hidden">
      <Sidebar variant="inset" className="absolute h-full">
        <SidebarHeader>
          <Skeleton className="bg-card h-11 w-full rounded-md" />
        </SidebarHeader>
        <SidebarContent role="navigation" aria-label="Dashboard navigation">
          {LOADING_GROUP_COUNTS.map((itemCount, index) => (
            <SidebarGroup key={index} className="last-of-type:mt-auto">
              <Skeleton className="bg-card mb-1 h-3 w-24 rounded-sm" />
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {Array.from({ length: itemCount }).map((_, itemIndex) => (
                    <SidebarMenuItem key={itemIndex}>
                      <Skeleton className="bg-card h-12 w-full rounded-md" />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <Skeleton className="bg-card h-11 w-full rounded-md" />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 overflow-hidden">
        {/* Page header */}
        <header className="h-14" />

        <div className="flex-1 overflow-auto py-6">
          <Container size="lg">{renderContentByPathname(pathname)}</Container>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

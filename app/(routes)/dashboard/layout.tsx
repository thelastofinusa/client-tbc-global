/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import { ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type React from "react";
import { Suspense } from "react";
import { DashboardAccountMenu } from "~/components/dashboard/account-menu";
import { DashboardBreadcrumbs } from "~/components/dashboard/breadcrumbs";
import { dashboardNav } from "~/components/dashboard/nav-config";
import { DashboardSidebarNav } from "~/components/dashboard/sidebar-nav";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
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
  SidebarSeparator,
  SidebarTrigger,
} from "~/components/shadcn/sidebar";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import { LogoComponent } from "~/components/shared/logo";
import { siteConfig } from "~/config/site.config";
import { auth } from "~/lib/auth/server";
import type { Role } from "~/lib/dashboard/access-control";
import { getPendingCount } from "~/lib/dashboard/data";
import { ROLE_META } from "~/lib/dashboard/roles";
import { getInitials } from "~/lib/utils";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: `%s – Dashboard | ${siteConfig.slogan}`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

const LOADING_GROUP_COUNTS = dashboardNav.map((group) => group.items.length);

function DashboardLoadingShell() {
  return (
    <SidebarProvider className="relative h-dvh min-h-0 w-full overflow-hidden">
      <Sidebar variant="inset" className="absolute h-full">
        <SidebarHeader>
          <Skeleton noPulse className="h-11 w-full rounded-md" />
        </SidebarHeader>
        <SidebarContent role="navigation" aria-label="Dashboard navigation" className="pt-2">
          {LOADING_GROUP_COUNTS.map((itemCount, index) => (
            <SidebarGroup key={index} className="last-of-type:mt-auto">
              <Skeleton noPulse className="h-3 w-24 rounded-sm mb-1" />
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {Array.from({ length: itemCount }).map((_, itemIndex) => (
                    <SidebarMenuItem key={itemIndex}>
                      <Skeleton noPulse className="rounded-md w-full h-10" />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <SidebarSeparator className="mx-0" />
          <SidebarMenu>
            <SidebarMenuItem>
              <Skeleton noPulse className="rounded-md w-full h-11" />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 overflow-hidden">
        {/* Page header */}
        <header className="h-14" />

        <div className="flex-1 overflow-auto py-4 md:py-6">
          <Container size="lg" className="flex flex-1 flex-col gap-6">
            {/* Summary stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Card
                  key={index}
                  className="space-y-3 p-4 gap-0 bg-sidebar! border-0! shadow-none!"
                >
                  <div className="flex items-center justify-between">
                    <Skeleton noPulse className="h-4 w-24 rounded-sm" />
                    <Skeleton noPulse className="size-5 rounded-md" />
                  </div>
                  <Skeleton noPulse className="h-7 w-20 rounded-md" />
                  <Skeleton noPulse className="h-3 w-32 rounded-sm" />
                </Card>
              ))}
            </div>

            {/* Main content / table panel */}
            <Card className="flex-1 space-y-4 gap-0 p-4 bg-sidebar! border-0! shadow-none!">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Skeleton noPulse className="h-9 w-full max-w-xs rounded-md" />
                <Skeleton noPulse className="h-9 w-24 rounded-md" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton noPulse key={index} className="h-12 w-full rounded-md" />
                ))}
              </div>
            </Card>
          </Container>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

async function DashboardShell(props: { children?: React.ReactNode }) {
  const session = await auth.getSession();

  const pendingCount = session.data?.user.role === "super_admin" ? await getPendingCount() : 0;

  return (
    <SidebarProvider className="relative h-dvh min-h-0 w-full overflow-hidden">
      <Sidebar variant="inset" className="absolute h-full">
        <SidebarHeader>
          <LogoComponent />
        </SidebarHeader>
        <SidebarContent role="navigation" aria-label="Dashboard navigation">
          <DashboardSidebarNav role={session.data?.user.role as Role} pendingCount={pendingCount} />
        </SidebarContent>
        <SidebarFooter>
          <SidebarSeparator className="mx-0" />
          <DashboardAccountMenu
            user={{
              fullName: session.data?.user.name as string,
              email: session.data?.user.email as string,
              imageUrl: session.data?.user.image as string,
              initials: getInitials(session.data?.user.name as string),
              roleLabel: ROLE_META[session.data?.user.role as Role].label,
            }}
          />
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 overflow-hidden">
        <header className="h-14 border-b">
          <Container size="lg" className="size-full">
            <nav className="flex h-full items-center gap-4">
              <SidebarTrigger variant="outline" size="icon-xs" className="-ml-1" />
              <DashboardBreadcrumbs />
              <div className="ml-auto flex items-center gap-2">
                {/* {viewer.baseRole === "super_admin" && (
                  <RoleSwitcher role={viewer.role} baseRole={viewer.baseRole} />
                )} */}
                <Button
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/" />}
                  className="max-sm:hidden"
                >
                  <span>View website</span>
                  <ExternalLinkIcon />
                </Button>
              </div>
            </nav>
          </Container>
        </header>

        <div className="flex-1 overflow-auto py-6">
          <Container size="lg">{props.children}</Container>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function DashboardLayout(props: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardLoadingShell />}>
      <DashboardShell>{props.children}</DashboardShell>
    </Suspense>
  );
}

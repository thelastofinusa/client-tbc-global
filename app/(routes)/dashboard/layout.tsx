/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import type { Metadata } from "next";
import Link from "next/link";
import type React from "react";
import { Suspense } from "react";
import { DashboardAccountMenu } from "~/components/dashboard/account-menu";
import { DashboardBreadcrumbs } from "~/components/dashboard/breadcrumbs";
import { dashboardNav } from "~/components/dashboard/nav-config";
import { DashboardSidebarNav } from "~/components/dashboard/sidebar-nav";
import SignInRedirect from "~/components/dashboard/sign-in-redirect";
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
import { getDashboardViewer } from "~/lib/dashboard/access";
import { getPendingCount } from "~/lib/dashboard/data";
import { ROLE_META } from "~/lib/dashboard/roles";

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
          <Skeleton className="bg-card h-11 w-full rounded-md" />
        </SidebarHeader>
        <SidebarContent
          role="navigation"
          aria-label="Dashboard navigation"
          className="pt-2"
        >
          {LOADING_GROUP_COUNTS.map((itemCount, index) => (
            <SidebarGroup key={index} className="last-of-type:mt-auto">
              <Skeleton className="bg-card mb-1 h-3 w-24 rounded-sm" />
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {Array.from({ length: itemCount }).map((_, itemIndex) => (
                    <SidebarMenuItem key={itemIndex}>
                      <Skeleton className="bg-card h-10 w-full rounded-md" />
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

        <div className="flex-1 overflow-auto py-4 md:py-6">
          <Container size="lg" className="flex flex-1 flex-col gap-6">
            {/* Summary stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Card
                  key={index}
                  className="bg-sidebar! gap-0 space-y-3 border-0! p-4 shadow-none!"
                >
                  <div className="flex items-center justify-between">
                    <Skeleton className="bg-card h-4 w-24 rounded-sm" />
                    <Skeleton className="bg-card size-5 rounded-md" />
                  </div>
                  <Skeleton className="bg-card h-7 w-20 rounded-md" />
                  <Skeleton className="bg-card h-3 w-32 rounded-sm" />
                </Card>
              ))}
            </div>

            {/* Main content / table panel */}
            <Card className="bg-sidebar! flex-1 gap-0 space-y-4 border-0! p-4 shadow-none!">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Skeleton className="bg-card h-9 w-full max-w-xs rounded-md" />
                <Skeleton className="bg-card h-9 w-24 rounded-md" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton
                    key={index}
                    className="bg-card h-12 w-full rounded-md"
                  />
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
  const viewer = await getDashboardViewer();
  if (!viewer) return <SignInRedirect />;

  const pendingCount =
    viewer.baseRole === "super_admin" ? await getPendingCount() : 0;

  return (
    <SidebarProvider className="relative h-dvh min-h-0 w-full overflow-hidden">
      <Sidebar variant="inset" className="absolute h-full">
        <SidebarHeader>
          <LogoComponent />
        </SidebarHeader>
        <SidebarContent role="navigation" aria-label="Dashboard navigation">
          <DashboardSidebarNav role={viewer.role} pendingCount={pendingCount} />
        </SidebarContent>
        <SidebarFooter>
          <SidebarSeparator className="mx-0" />
          <DashboardAccountMenu
            user={{
              fullName: viewer.fullName,
              email: viewer.email,
              imageUrl: viewer.imageUrl,
              initials: viewer.initials,
              roleLabel: ROLE_META[viewer.role].label,
            }}
          />
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 overflow-hidden">
        <header className="h-14 border-b">
          <Container size="lg" className="size-full">
            <nav className="flex h-full items-center gap-4">
              <SidebarTrigger
                variant="outline"
                size="icon-xs"
                className="-ml-1"
              />
              <DashboardBreadcrumbs />
              <div className="ml-auto flex items-center gap-2">
                <Button
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/" />}
                  className="max-sm:hidden"
                >
                  <span>Back to website</span>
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

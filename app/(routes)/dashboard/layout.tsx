/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import type { Metadata } from "next";
import type React from "react";
import { Suspense } from "react";
import { DashboardAccountMenu } from "~/components/dashboard/account-menu";
import { DashboardHeader } from "~/components/dashboard/header";
import { DashboardSidebarNav } from "~/components/dashboard/sidebar-nav";
import SignInRedirect from "~/components/dashboard/sign-in-redirect";
import { DashboardLoadingShell } from "~/components/dashboard/skeleton";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarSeparator,
} from "~/components/shadcn/sidebar";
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
              emailVerified: viewer.emailVerified,
            }}
          />
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 overflow-hidden">
        <DashboardHeader />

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

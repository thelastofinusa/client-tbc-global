import type { Metadata } from "next";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { OverviewClient } from "./client";

const navItem = dashboardNavData("/dashboard");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function Dashboard() {
  return <OverviewClient />;
}

import type { Metadata } from "next";
import { dashboardNavData } from "~/components/dashboard/nav-config";

const navItem = dashboardNavData("/dashboard/services");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function Page() {
  return <div>{navItem?.label}</div>;
}

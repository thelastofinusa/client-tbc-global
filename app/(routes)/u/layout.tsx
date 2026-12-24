import { DashboardShell } from "~/components/dashboard/dashboard-shell";

export default function DashboardLayout(props: LayoutProps<"/u">) {
  return <DashboardShell>{props.children}</DashboardShell>;
}

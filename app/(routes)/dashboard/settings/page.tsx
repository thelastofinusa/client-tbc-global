import type { Metadata } from "next";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { SettingsForm } from "~/components/dashboard/settings-form";

const navItem = dashboardNavData("/dashboard/settings");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Update your member profile information and connect with church groups."
      />
      <div className="max-w-3xl">
        <SettingsForm />
      </div>
    </React.Fragment>
  );
}

export default function SettingsPage() {
  return (
    <RoleGate section="settings">
      <Content />
    </RoleGate>
  );
}

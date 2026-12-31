import type { Metadata } from "next";
import React from "react";
import { AiAgentSettingsForm } from "~/components/dashboard/ai-agent-settings";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { SettingsForm } from "~/components/dashboard/settings-form";
import {
  DEFAULT_AI_AGENT_MODEL,
  DEFAULT_AI_AGENT_PROVIDER,
} from "~/lib/ai-agent/config";
import { getAiAgentAdminSettings } from "~/lib/ai-agent/settings";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { queryAllSocials } from "~/sanity/queries/socials.query";

const navItem = dashboardNavData("/dashboard/settings");

export const instant = false;

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function Content() {
  const [viewer, socials] = await Promise.all([
    getDashboardViewer(),
    queryAllSocials({ onlyActive: true }),
  ]);

  if (!viewer) return null;

  const canManageAiAgent =
    viewer.baseRole === "admin" || viewer.baseRole === "super_admin";

  const aiAgentSettings = canManageAiAgent
    ? await getAiAgentAdminSettings().catch(() => ({
        enabled: false,
        provider: DEFAULT_AI_AGENT_PROVIDER,
        model: DEFAULT_AI_AGENT_MODEL,
        baseUrl: "",
        hasApiKey: false,
        updatedAt: null,
      }))
    : null;

  return (
    <React.Fragment>
      <PageHeader
        eyebrow={navItem?.section as string}
        title={navItem?.label as string}
        description={navItem?.description as string}
      />
      <div className="flex max-w-3xl flex-col gap-6">
        <SettingsForm viewer={viewer} initialSocials={socials} />
        {aiAgentSettings ? (
          <AiAgentSettingsForm initial={aiAgentSettings} />
        ) : null}
      </div>
    </React.Fragment>
  );
}

export default function Page() {
  return (
    <RoleGate section={navItem?.section as DashboardSection}>
      <Content />
    </RoleGate>
  );
}

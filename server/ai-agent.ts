"use server";

import { revalidatePath } from "next/cache";
import type {
  AiAgentAdminSettings,
  SaveAiAgentSettingsInput,
} from "~/lib/ai-agent/config";
import { saveAiAgentSettings } from "~/lib/ai-agent/settings";
import { getDashboardViewer } from "~/lib/dashboard/access";

async function requireAdminViewer() {
  const viewer = await getDashboardViewer();
  if (!viewer) {
    throw new Error("Unauthorized: Please sign in.");
  }
  if (viewer.baseRole !== "super_admin" && viewer.baseRole !== "admin") {
    throw new Error("Forbidden: admin access only.");
  }
  if (viewer.baseRole !== "super_admin" && viewer.status !== "approved") {
    throw new Error("Forbidden: your account is not approved.");
  }
  return viewer;
}

export async function saveAiAgentSettingsAction(
  input: SaveAiAgentSettingsInput,
): Promise<AiAgentAdminSettings> {
  const viewer = await requireAdminViewer();
  const result = await saveAiAgentSettings(input, viewer.id);
  revalidatePath("/dashboard/settings");
  return result;
}

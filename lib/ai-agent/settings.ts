import "server-only";

import { eq } from "drizzle-orm";
import { db } from "~/db";
import { aiAgentSettings } from "~/db/schema";
import { audit } from "~/lib/dashboard/side-effects";
import {
  type AiAgentAdminSettings,
  type AiAgentProviderId,
  type AiAgentRuntimeConfig,
  DEFAULT_AI_AGENT_MODEL,
  DEFAULT_AI_AGENT_PROVIDER,
  getDefaultModelForProvider,
  getProviderMeta,
  isAiAgentProviderId,
  type SaveAiAgentSettingsInput,
} from "./config";
import { decryptSecret, encryptSecret } from "./crypto";

interface StoredSettings {
  enabled: boolean;
  provider: AiAgentProviderId;
  model: string;
  apiKeyEncrypted: string | null;
  baseUrl: string | null;
  updatedAt: Date | null;
}

const DEFAULT_STORED: StoredSettings = {
  enabled: false,
  provider: DEFAULT_AI_AGENT_PROVIDER,
  model: DEFAULT_AI_AGENT_MODEL,
  apiKeyEncrypted: null,
  baseUrl: null,
  updatedAt: null,
};

async function loadStoredSettings(): Promise<StoredSettings> {
  const [row] = await db
    .select({
      enabled: aiAgentSettings.enabled,
      provider: aiAgentSettings.provider,
      model: aiAgentSettings.model,
      apiKeyEncrypted: aiAgentSettings.apiKeyEncrypted,
      baseUrl: aiAgentSettings.baseUrl,
      updatedAt: aiAgentSettings.updatedAt,
    })
    .from(aiAgentSettings)
    .where(eq(aiAgentSettings.id, 1))
    .limit(1);

  if (!row) return DEFAULT_STORED;

  const provider = isAiAgentProviderId(row.provider)
    ? row.provider
    : DEFAULT_AI_AGENT_PROVIDER;

  return {
    enabled: row.enabled,
    provider,
    model: row.model || getDefaultModelForProvider(provider),
    apiKeyEncrypted: row.apiKeyEncrypted,
    baseUrl: row.baseUrl,
    updatedAt: row.updatedAt,
  };
}

export async function getAiAgentAdminSettings(): Promise<AiAgentAdminSettings> {
  const stored = await loadStoredSettings();
  return {
    enabled: stored.enabled,
    provider: stored.provider,
    model: stored.model,
    baseUrl: stored.baseUrl ?? "",
    hasApiKey: Boolean(stored.apiKeyEncrypted),
    updatedAt: stored.updatedAt ? stored.updatedAt.toISOString() : null,
  };
}

/** True when the widget should be visible and requests can be served. */
export async function isAiAgentAvailable(): Promise<boolean> {
  const stored = await loadStoredSettings();
  if (!stored.enabled) return false;
  const meta = getProviderMeta(stored.provider);
  if (!meta.requiresApiKey) return true;
  return Boolean(decryptSecret(stored.apiKeyEncrypted));
}

export async function getAiAgentRuntimeConfig(): Promise<AiAgentRuntimeConfig | null> {
  const stored = await loadStoredSettings();
  if (!stored.enabled) return null;

  const meta = getProviderMeta(stored.provider);
  const apiKey = decryptSecret(stored.apiKeyEncrypted);
  if (meta.requiresApiKey && !apiKey) return null;

  return {
    provider: stored.provider,
    model: stored.model,
    apiKey,
    baseUrl: stored.baseUrl,
  };
}

function normalizeBaseUrl(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Base URL must be a valid http(s) URL.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Base URL must start with http:// or https://.");
  }
  if (trimmed.length > 300) {
    throw new Error("Base URL is too long.");
  }
  return trimmed.replace(/\/+$/, "");
}

export async function saveAiAgentSettings(
  input: SaveAiAgentSettingsInput,
  actorId: string,
): Promise<AiAgentAdminSettings> {
  if (!isAiAgentProviderId(input.provider)) {
    throw new Error("Choose a supported AI provider.");
  }

  const provider = input.provider;
  const meta = getProviderMeta(provider);
  const model = input.model.trim();
  if (!model) throw new Error("Enter a model name.");
  if (model.length > 120) throw new Error("Model name is too long.");

  const baseUrl = normalizeBaseUrl(input.baseUrl);
  const newKey = input.apiKey?.trim() ?? "";
  if (newKey.length > 500) throw new Error("API key is too long.");

  const current = await loadStoredSettings();
  let encryptedKey = input.clearApiKey ? null : current.apiKeyEncrypted;

  // Switching providers means the old provider's key is almost certainly invalid.
  if (provider !== current.provider && !input.clearApiKey) {
    encryptedKey = null;
  }
  if (newKey) {
    encryptedKey = encryptSecret(newKey);
  }

  if (input.enabled && meta.requiresApiKey && !encryptedKey) {
    throw new Error(
      `Add an API key for ${meta.label} before enabling the assistant.`,
    );
  }

  await db
    .insert(aiAgentSettings)
    .values({
      id: 1,
      enabled: input.enabled,
      provider,
      model,
      apiKeyEncrypted: encryptedKey,
      baseUrl,
      updatedBy: actorId,
    })
    .onConflictDoUpdate({
      target: aiAgentSettings.id,
      set: {
        enabled: input.enabled,
        provider,
        model,
        apiKeyEncrypted: encryptedKey,
        baseUrl,
        updatedBy: actorId,
        updatedAt: new Date(),
      },
    });

  await audit({
    actorId,
    action: "ai_agent.settings_updated",
    targetType: "ai_agent_settings",
    targetId: "1",
    meta: {
      enabled: input.enabled,
      provider,
      model,
      baseUrlChanged: Boolean(baseUrl),
      keyUpdated: Boolean(newKey),
      keyCleared: Boolean(input.clearApiKey),
    },
  });

  return getAiAgentAdminSettings();
}

export const AI_AGENT_PROVIDER_IDS = [
  "openai",
  "claude",
  "gemini",
  "ollama",
] as const;

export type AiAgentProviderId = (typeof AI_AGENT_PROVIDER_IDS)[number];

export interface AiAgentProviderMeta {
  id: AiAgentProviderId;
  label: string;
  description: string;
  requiresApiKey: boolean;
  keyPlaceholder: string;
  models: readonly string[];
}

export const AI_AGENT_PROVIDERS: readonly AiAgentProviderMeta[] = [
  {
    id: "openai",
    label: "OpenAI",
    description: "GPT models via the OpenAI Responses API.",
    requiresApiKey: true,
    keyPlaceholder: "sk-proj-...",
    models: ["gpt-4.1-mini", "gpt-4.1", "gpt-4o-mini", "o4-mini"],
  },
  {
    id: "claude",
    label: "Anthropic (Claude)",
    description: "Claude models via the Anthropic Messages API.",
    requiresApiKey: true,
    keyPlaceholder: "sk-ant-...",
    models: [
      "claude-sonnet-4-5",
      "claude-haiku-4-5",
      "claude-opus-4-1",
      "claude-3-5-haiku-latest",
    ],
  },
  {
    id: "gemini",
    label: "Google (Gemini)",
    description: "Gemini models via the Google Gen AI SDK.",
    requiresApiKey: true,
    keyPlaceholder: "AIza...",
    models: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
  },
  {
    id: "ollama",
    label: "Ollama / OpenAI-compatible",
    description:
      "Self-hosted models through an Ollama or OpenAI-compatible endpoint.",
    requiresApiKey: false,
    keyPlaceholder: "Optional for Ollama",
    models: ["llama3.2", "qwen2.5-coder", "mistral", "gemma3"],
  },
] as const;

export const DEFAULT_AI_AGENT_PROVIDER: AiAgentProviderId = "openai";
export const DEFAULT_AI_AGENT_MODEL = "gpt-4.1-mini";
export const DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434";

export function isAiAgentProviderId(
  value: unknown,
): value is AiAgentProviderId {
  return (
    typeof value === "string" &&
    (AI_AGENT_PROVIDER_IDS as readonly string[]).includes(value)
  );
}

export function getProviderMeta(
  provider: AiAgentProviderId,
): AiAgentProviderMeta {
  return (
    AI_AGENT_PROVIDERS.find((item) => item.id === provider) ??
    AI_AGENT_PROVIDERS[0]
  );
}

export function getDefaultModelForProvider(
  provider: AiAgentProviderId,
): string {
  return getProviderMeta(provider).models[0] ?? DEFAULT_AI_AGENT_MODEL;
}

export interface AiAgentAdminSettings {
  enabled: boolean;
  provider: AiAgentProviderId;
  model: string;
  baseUrl: string;
  hasApiKey: boolean;
  updatedAt: string | null;
}

export interface SaveAiAgentSettingsInput {
  enabled: boolean;
  provider: string;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  clearApiKey?: boolean;
}

export interface AiAgentRuntimeConfig {
  provider: AiAgentProviderId;
  model: string;
  apiKey: string | null;
  baseUrl: string | null;
}

export const AI_AGENT_STATUS_EVENT = "ai-agent:status-changed";

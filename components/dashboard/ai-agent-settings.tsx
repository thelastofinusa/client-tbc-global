"use client";

import { KeyRoundIcon, SparklesIcon } from "lucide-react";
import * as React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import {
  AI_AGENT_PROVIDERS,
  AI_AGENT_STATUS_EVENT,
  type AiAgentAdminSettings,
  type AiAgentProviderId,
  getProviderMeta,
} from "~/lib/ai-agent/config";
import { saveAiAgentSettingsAction } from "~/server/ai-agent";
import { Button } from "../shadcn/button";
import { Input } from "../shadcn/input";
import { Label } from "../shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../shadcn/select";
import { Switch } from "../shadcn/switch";
import { toast } from "../shadcn/toast";

const CUSTOM_MODEL = "__custom__";

interface AiAgentSettingsFormProps {
  initial: AiAgentAdminSettings;
}

export function AiAgentSettingsForm({ initial }: AiAgentSettingsFormProps) {
  const [baseline, setBaseline] = React.useState(initial);
  const [enabled, setEnabled] = React.useState(initial.enabled);
  const [provider, setProvider] = React.useState<AiAgentProviderId>(
    initial.provider,
  );
  const [hasApiKey, setHasApiKey] = React.useState(initial.hasApiKey);
  const [modelChoice, setModelChoice] = React.useState(() => {
    const models = getProviderMeta(initial.provider).models;
    return (models as readonly string[]).includes(initial.model)
      ? initial.model
      : CUSTOM_MODEL;
  });
  const [customModel, setCustomModel] = React.useState(() =>
    (getProviderMeta(initial.provider).models as readonly string[]).includes(
      initial.model,
    )
      ? ""
      : initial.model,
  );
  const [apiKey, setApiKey] = React.useState("");
  const [showApiKey, setShowApiKey] = React.useState(false);
  const [clearApiKey, setClearApiKey] = React.useState(false);
  const [baseUrl, setBaseUrl] = React.useState(initial.baseUrl);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const providerMeta = getProviderMeta(provider);
  const modelItems = [
    ...providerMeta.models.map((model) => ({ value: model, label: model })),
    { value: CUSTOM_MODEL, label: "Custom model…" },
  ];
  const providerItems = AI_AGENT_PROVIDERS.map((item) => ({
    value: item.id,
    label: item.label,
  }));

  const effectiveModel =
    modelChoice === CUSTOM_MODEL ? customModel.trim() : modelChoice;

  const isDirty =
    enabled !== baseline.enabled ||
    provider !== baseline.provider ||
    effectiveModel !== baseline.model ||
    (provider === "ollama" && baseUrl.trim() !== baseline.baseUrl) ||
    apiKey.trim().length > 0 ||
    clearApiKey;

  function handleProviderChange(nextProvider: AiAgentProviderId) {
    setProvider(nextProvider);
    const meta = getProviderMeta(nextProvider);
    setModelChoice(meta.models[0] ?? CUSTOM_MODEL);
    setCustomModel("");
    setError(null);
  }

  function handleReset() {
    setEnabled(baseline.enabled);
    setProvider(baseline.provider);
    const meta = getProviderMeta(baseline.provider);
    const modelInList = (meta.models as readonly string[]).includes(
      baseline.model,
    );
    setModelChoice(modelInList ? baseline.model : CUSTOM_MODEL);
    setCustomModel(modelInList ? "" : baseline.model);
    setBaseUrl(baseline.baseUrl);
    setApiKey("");
    setClearApiKey(false);
    setHasApiKey(baseline.hasApiKey);
    setShowApiKey(false);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || !isDirty) return;

    if (!effectiveModel) {
      setError("Enter a model name or choose one from the list.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const saved = await saveAiAgentSettingsAction({
        enabled,
        provider,
        model: effectiveModel,
        apiKey: apiKey.trim() || undefined,
        clearApiKey: clearApiKey || undefined,
        baseUrl: provider === "ollama" ? baseUrl.trim() : undefined,
      });

      setBaseline(saved);
      setEnabled(saved.enabled);
      setProvider(saved.provider);
      setHasApiKey(saved.hasApiKey);
      setBaseUrl(saved.baseUrl);
      setApiKey("");
      setClearApiKey(false);
      setShowApiKey(false);
      const savedModels = getProviderMeta(saved.provider).models;
      const inList = (savedModels as readonly string[]).includes(saved.model);
      setModelChoice(inList ? saved.model : CUSTOM_MODEL);
      setCustomModel(inList ? "" : saved.model);

      window.dispatchEvent(new Event(AI_AGENT_STATUS_EVENT));
      toast.add({
        type: "success",
        title: "AI assistant settings saved",
        description: saved.enabled
          ? "The chat widget is now live on the site."
          : "The chat widget is turned off.",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save settings.";
      setError(message);
      toast.add({ type: "error", title: "Save failed", description: message });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Frame className="rounded-xl">
        <FramePanel className="gap-6 rounded-lg p-6 sm:p-7">
          <FrameHeader className="gap-1 p-0">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <FrameTitle className="flex items-center gap-2 font-serif text-xl font-bold tracking-[-0.02em]">
                  <SparklesIcon
                    className="text-primary size-5"
                    aria-hidden="true"
                  />
                  Ministry assistant
                </FrameTitle>
                <FrameDescription className="text-sm leading-relaxed">
                  The floating chat widget that answers visitor questions about
                  The Burning Church Global Ministries using live website data.
                  Admin and super admin only.
                </FrameDescription>
              </div>
              <span
                className={`mt-1 shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase ${
                  enabled
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {enabled ? "On" : "Off"}
              </span>
            </div>
          </FrameHeader>

          <div className="flex flex-col gap-5">
            <div className="bg-background flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5">
              <div className="space-y-0.5">
                <Label
                  htmlFor="ai-agent-enabled"
                  className="text-sm font-semibold"
                >
                  Enable assistant widget
                </Label>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  When off, the floating ministry chat button is hidden and chat
                  requests are rejected.
                </p>
              </div>
              <Switch
                id="ai-agent-enabled"
                checked={enabled}
                onCheckedChange={(checked) => setEnabled(checked)}
                aria-label="Enable AI assistant widget"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ai-agent-provider">Provider</Label>
                <Select
                  items={providerItems}
                  value={provider}
                  onValueChange={(value) => {
                    if (value) handleProviderChange(value as AiAgentProviderId);
                  }}
                >
                  <SelectTrigger
                    id="ai-agent-provider"
                    className="bg-background w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {providerItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {providerMeta.description}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ai-agent-model">Model</Label>
                <Select
                  items={modelItems}
                  value={modelChoice}
                  onValueChange={(value) => {
                    if (!value) return;
                    setModelChoice(value);
                    if (value !== CUSTOM_MODEL) setCustomModel("");
                  }}
                >
                  <SelectTrigger
                    id="ai-agent-model"
                    className="bg-background w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {modelItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {modelChoice === CUSTOM_MODEL ? (
                  <>
                    <Label htmlFor="ai-agent-custom-model" className="sr-only">
                      Custom model name
                    </Label>
                    <Input
                      id="ai-agent-custom-model"
                      value={customModel}
                      onChange={(event) => setCustomModel(event.target.value)}
                      placeholder={`Enter a ${providerMeta.label} model name`}
                      maxLength={120}
                      className="bg-background"
                    />
                  </>
                ) : null}
              </div>
            </div>

            {provider === "ollama" ? (
              <div className="space-y-2">
                <Label htmlFor="ai-agent-base-url">
                  Base URL{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="ai-agent-base-url"
                  type="url"
                  value={baseUrl}
                  onChange={(event) => setBaseUrl(event.target.value)}
                  placeholder="http://localhost:11434"
                  className="bg-background"
                />
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Ollama or an OpenAI-compatible endpoint. Defaults to{" "}
                  <code className="font-mono">http://localhost:11434</code>.
                </p>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="ai-agent-api-key">
                API key{" "}
                {!providerMeta.requiresApiKey ? (
                  <span className="text-muted-foreground">(optional)</span>
                ) : null}
              </Label>
              <div className="relative">
                <Input
                  id="ai-agent-api-key"
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(event) => {
                    setApiKey(event.target.value);
                    if (event.target.value) setClearApiKey(false);
                  }}
                  placeholder={
                    hasApiKey && !clearApiKey
                      ? "Key saved — enter a new key to replace it"
                      : providerMeta.keyPlaceholder
                  }
                  autoComplete="new-password"
                  maxLength={500}
                  className="bg-background pr-16"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey((prev) => !prev)}
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium"
                >
                  {showApiKey ? "Hide" : "Show"}
                </button>
              </div>

              <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
                <KeyRoundIcon
                  className="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                {hasApiKey && !clearApiKey ? (
                  <>
                    <span>A key is stored encrypted.</span>
                    <button
                      type="button"
                      onClick={() => {
                        setClearApiKey(true);
                        setApiKey("");
                      }}
                      className="text-destructive hover:underline"
                    >
                      Remove stored key
                    </button>
                  </>
                ) : clearApiKey ? (
                  <>
                    <span className="text-destructive">
                      Stored key will be removed when you save.
                    </span>
                    <button
                      type="button"
                      onClick={() => setClearApiKey(false)}
                      className="text-foreground hover:underline"
                    >
                      Undo
                    </button>
                  </>
                ) : (
                  <span>
                    {providerMeta.requiresApiKey
                      ? "Required to enable the assistant. Stored encrypted and never shown again."
                      : "Not required for Ollama. Stored encrypted if provided."}
                  </span>
                )}
              </div>
              {provider !== baseline.provider && baseline.hasApiKey ? (
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Switching providers clears the previously saved key unless you
                  enter a new one.
                </p>
              ) : null}
            </div>

            {error ? (
              <p
                role="alert"
                className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border px-3 py-2 text-sm"
              >
                {error}
              </p>
            ) : null}
          </div>
        </FramePanel>

        <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5 sm:px-7">
          <span className="text-muted-foreground font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
            {isDirty ? "Unsaved changes" : "All changes saved"}
          </span>
          <div className="flex items-center gap-2.5">
            {isDirty ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSaving}
                onClick={handleReset}
              >
                Cancel
              </Button>
            ) : null}
            <Button
              type="submit"
              size="sm"
              disabled={!isDirty || isSaving}
              isLoading={isSaving}
              loadingTxt="Saving..."
            >
              Save changes
            </Button>
          </div>
        </FrameFooter>
      </Frame>
    </form>
  );
}

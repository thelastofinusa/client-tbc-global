"use client";

import * as React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Checkbox } from "~/components/shadcn/checkbox";
import { Field, FieldError, FieldLabel } from "~/components/shadcn/field";
import { Input } from "~/components/shadcn/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/shadcn/select";
import { Textarea } from "~/components/shadcn/textarea";
import type { Event } from "~/lib/dashboard/types";
import type { EventInput } from "~/lib/validators/event";

const DEFAULT_LOCATION_NAME = "Kudenda, Kaduna";
const DEFAULT_MAP_PROVIDER = "google-maps";
const DEFAULT_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=10.47837,7.368477";
const NO_EXPRESSION_VALUE = "__none__";

const MAP_PROVIDERS = [
  { label: "None", value: "none" },
  { label: "Google Maps", value: "google-maps" },
  { label: "Apple Maps", value: "apple-maps" },
  { label: "OpenStreetMap", value: "openstreetmap" },
  { label: "Waze", value: "waze" },
] as const;

type ExpressionOption = {
  _id?: string;
  slug?: string;
  title?: string;
  schedule?: string;
};

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 96);
}

function toLocalDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toIsoString(localValue: string): string {
  if (!localValue) return "";
  const parsed = new Date(localValue);
  if (Number.isNaN(parsed.getTime())) return localValue;
  return parsed.toISOString();
}

type EventFormValues = {
  title: string;
  summary: string;
  expression: string;
  startsAt: string;
  endsAt: string;
  venue: string;
  locationName: string;
  mapProvider: string;
  mapUrl: string;
  registrationEnabled: boolean;
  registrationClosesAt: string;
  capacity: string;
  aboutText: string;
  bannerUrl: string;
  bannerAlt: string;
  featured: boolean;
  isCancelled: boolean;
};

function toFormValues(event?: Event | null): EventFormValues {
  return {
    title: event?.title ?? "",
    summary: event?.summary ?? "",
    expression: event?.expression ?? "",
    startsAt: toLocalDateTimeInput(event?.startsAt),
    endsAt: toLocalDateTimeInput(event?.endsAt),
    venue: event?.venue ?? DEFAULT_LOCATION_NAME,
    locationName: event?.location?.name ?? DEFAULT_LOCATION_NAME,
    mapProvider: event?.location?.mapProvider ?? DEFAULT_MAP_PROVIDER,
    mapUrl: event?.location?.mapUrl ?? DEFAULT_MAP_URL,
    registrationEnabled: event?.registrationEnabled ?? false,
    registrationClosesAt: toLocalDateTimeInput(event?.registrationClosesAt),
    capacity:
      event?.capacity !== null && event?.capacity !== undefined
        ? String(event.capacity)
        : "",
    aboutText: event?.about ? event.about.join("\n\n") : "",
    bannerUrl: event?.bannerImage?.url ?? "",
    bannerAlt: event?.bannerImage?.alt ?? "",
    featured: event?.featured ?? false,
    isCancelled: event?.isCancelled ?? false,
  };
}

interface EventFormProps {
  event?: Event | null;
  onSubmit: (input: EventInput) => Promise<void>;
}

export function EventForm({ event, onSubmit }: EventFormProps) {
  const isEditing = Boolean(event);

  const [baseline, setBaseline] = React.useState<EventFormValues>(() =>
    toFormValues(event),
  );
  const [values, setValues] = React.useState<EventFormValues>(() =>
    toFormValues(event),
  );
  const [expressions, setExpressions] = React.useState<ExpressionOption[]>([]);
  const [loadingExpressions, setLoadingExpressions] = React.useState(true);
  const [expressionsError, setExpressionsError] = React.useState<string | null>(
    null,
  );
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    async function loadExpressions() {
      setLoadingExpressions(true);
      setExpressionsError(null);
      try {
        const res = await fetch("/api/expressions", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("Could not load expressions.");
        }
        const data = (await res.json()) as {
          expressions?: ExpressionOption[];
        };
        if (!active) return;

        const items = (data.expressions ?? []).filter(
          (item): item is ExpressionOption & { slug: string; title: string } =>
            Boolean(item.slug && item.title),
        );
        setExpressions(items);
      } catch (err) {
        if (!active) return;
        setExpressionsError(
          err instanceof Error ? err.message : "Failed to load expressions.",
        );
      } finally {
        if (active) setLoadingExpressions(false);
      }
    }

    loadExpressions();
    return () => {
      active = false;
    };
  }, []);

  const expressionOptions = React.useMemo(() => {
    const currentSlug = values.expression.trim();
    if (!currentSlug || expressions.some((item) => item.slug === currentSlug)) {
      return expressions;
    }
    return [{ slug: currentSlug, title: currentSlug }, ...expressions];
  }, [expressions, values.expression]);

  const isDirty = JSON.stringify(values) !== JSON.stringify(baseline);
  const generatedSlug = isEditing
    ? (event?.slug ?? "")
    : slugifyTitle(values.title);

  function setField<K extends keyof EventFormValues>(
    field: K,
    nextValue: EventFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
  }

  function handleReset() {
    setValues(baseline);
    setError(null);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const aboutParagraphs = values.aboutText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      const input: EventInput = {
        title: values.title.trim(),
        slug: generatedSlug || undefined,
        summary: values.summary.trim(),
        expression: values.expression.trim() || null,
        startsAt: toIsoString(values.startsAt),
        endsAt: toIsoString(values.endsAt),
        venue: values.venue.trim(),
        location: {
          name: values.locationName.trim() || undefined,
          mapProvider: values.mapProvider,
          mapUrl: values.mapProvider === "none" ? "" : values.mapUrl.trim(),
        },
        registrationEnabled: values.registrationEnabled,
        registrationClosesAt:
          values.registrationEnabled && values.registrationClosesAt
            ? toIsoString(values.registrationClosesAt)
            : null,
        capacity: values.capacity ? Number(values.capacity) : null,
        about: aboutParagraphs.length > 0 ? aboutParagraphs : null,
        bannerImage:
          values.bannerUrl.trim() || values.bannerAlt.trim()
            ? {
                url: values.bannerUrl.trim() || undefined,
                alt: values.bannerAlt.trim() || undefined,
              }
            : null,
        featured: values.featured,
        isCancelled: values.isCancelled,
      };
      await onSubmit(input);
      setBaseline(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Event Details */}
      <Frame className="rounded-xl">
        <FramePanel className="gap-6 rounded-lg p-6 sm:p-7">
          <FrameHeader className="gap-1 p-0">
            <FrameTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
              Event details
            </FrameTitle>
            <FrameDescription className="text-sm leading-relaxed">
              Core title, summary, and description displayed across event cards
              and the event page.
            </FrameDescription>
          </FrameHeader>

          <div className="mt-6 flex flex-col gap-4">
            <Field>
              <FieldLabel htmlFor="event-title">Event Title</FieldLabel>
              <Input
                id="event-title"
                value={values.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder="e.g. 3 Nights of Mercy"
                minLength={3}
                maxLength={120}
                className="bg-background"
                required
              />
              {generatedSlug && (
                <p className="text-muted-foreground font-mono text-xs">
                  Slug: {generatedSlug}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="event-summary">Summary</FieldLabel>
              <Textarea
                id="event-summary"
                value={values.summary}
                onChange={(e) => setField("summary", e.target.value)}
                rows={3}
                maxLength={260}
                placeholder="Short overview shown on event cards (1–2 sentences)."
                className="bg-background"
                required
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="event-expression">
                  Expression (Optional)
                </FieldLabel>
                <Select
                  value={values.expression || NO_EXPRESSION_VALUE}
                  onValueChange={(val) => {
                    if (!val) return;
                    setField(
                      "expression",
                      val === NO_EXPRESSION_VALUE ? "" : val,
                    );
                  }}
                  disabled={loadingExpressions || submitting}
                >
                  <SelectTrigger
                    id="event-expression"
                    className="bg-background w-full"
                  >
                    <SelectValue
                      placeholder={
                        loadingExpressions
                          ? "Loading expressions..."
                          : "None (standalone event)"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_EXPRESSION_VALUE}>
                      None (standalone event)
                    </SelectItem>
                    {expressionOptions
                      .filter((item): item is typeof item & { slug: string } =>
                        Boolean(item.slug),
                      )
                      .map((item) => (
                        <SelectItem key={item.slug} value={item.slug}>
                          <span>{item.title}</span>
                          {item.schedule && (
                            <span className="text-muted-foreground ml-1.5 text-xs">
                              · {item.schedule}
                            </span>
                          )}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {expressionsError && (
                  <p className="text-muted-foreground text-xs">
                    {expressionsError} You can still save without an expression.
                  </p>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="event-capacity">
                  Capacity (Optional)
                </FieldLabel>
                <Input
                  id="event-capacity"
                  type="number"
                  min={1}
                  value={values.capacity}
                  onChange={(e) => setField("capacity", e.target.value)}
                  placeholder="Max attendees"
                  className="bg-background"
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="event-about">
                About Paragraphs (Optional)
              </FieldLabel>
              <Textarea
                id="event-about"
                value={values.aboutText}
                onChange={(e) => setField("aboutText", e.target.value)}
                rows={4}
                placeholder="Separate paragraphs with a blank line."
                className="bg-background"
              />
            </Field>
          </div>
        </FramePanel>
      </Frame>

      {/* Schedule & Location */}
      <Frame className="rounded-xl">
        <FramePanel className="gap-6 rounded-lg p-6 sm:p-7">
          <FrameHeader className="gap-1 p-0">
            <FrameTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
              Schedule &amp; location
            </FrameTitle>
            <FrameDescription className="text-sm leading-relaxed">
              Set start and end times along with venue and map directions.
            </FrameDescription>
          </FrameHeader>

          <div className="mt-6 flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="event-starts-at">Starts At</FieldLabel>
                <Input
                  id="event-starts-at"
                  type="datetime-local"
                  value={values.startsAt}
                  onChange={(e) => setField("startsAt", e.target.value)}
                  className="bg-background"
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="event-ends-at">Ends At</FieldLabel>
                <Input
                  id="event-ends-at"
                  type="datetime-local"
                  value={values.endsAt}
                  onChange={(e) => setField("endsAt", e.target.value)}
                  className="bg-background"
                  required
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="event-venue">Venue</FieldLabel>
                <Input
                  id="event-venue"
                  value={values.venue}
                  onChange={(e) => setField("venue", e.target.value)}
                  placeholder="Kudenda, Kaduna"
                  className="bg-background"
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="event-location-name">
                  Location Name
                </FieldLabel>
                <Input
                  id="event-location-name"
                  value={values.locationName}
                  onChange={(e) => setField("locationName", e.target.value)}
                  placeholder="Kudenda, Kaduna"
                  className="bg-background"
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="event-map-provider">
                  Map Provider
                </FieldLabel>
                <Select
                  value={values.mapProvider}
                  onValueChange={(val) => {
                    if (val) setField("mapProvider", val);
                  }}
                >
                  <SelectTrigger
                    id="event-map-provider"
                    className="bg-background w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MAP_PROVIDERS.map((provider) => (
                      <SelectItem key={provider.value} value={provider.value}>
                        {provider.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {values.mapProvider !== "none" && (
                <Field>
                  <FieldLabel htmlFor="event-map-url">Map Link</FieldLabel>
                  <Input
                    id="event-map-url"
                    type="url"
                    value={values.mapUrl}
                    onChange={(e) => setField("mapUrl", e.target.value)}
                    placeholder={DEFAULT_MAP_URL}
                    className="bg-background"
                  />
                </Field>
              )}
            </div>
          </div>
        </FramePanel>
      </Frame>

      {/* Registration, Banner & Visibility */}
      <Frame className="rounded-xl">
        <FramePanel className="gap-6 rounded-lg p-6 sm:p-7">
          <FrameHeader className="gap-1 p-0">
            <FrameTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
              Media &amp; visibility
            </FrameTitle>
            <FrameDescription className="text-sm leading-relaxed">
              Configure the banner image, registration window, and publishing
              flags.
            </FrameDescription>
          </FrameHeader>

          <div className="mt-6 flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="event-banner-url">
                  Banner Image URL (Optional)
                </FieldLabel>
                <Input
                  id="event-banner-url"
                  type="url"
                  value={values.bannerUrl}
                  onChange={(e) => setField("bannerUrl", e.target.value)}
                  placeholder="https://..."
                  className="bg-background"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="event-banner-alt">
                  Banner Alt Text (Optional)
                </FieldLabel>
                <Input
                  id="event-banner-alt"
                  value={values.bannerAlt}
                  onChange={(e) => setField("bannerAlt", e.target.value)}
                  placeholder="Describe the banner image"
                  className="bg-background"
                />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label
                htmlFor="event-registration-enabled"
                className="bg-background flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium"
              >
                <Checkbox
                  id="event-registration-enabled"
                  checked={values.registrationEnabled}
                  onCheckedChange={(val) =>
                    setField("registrationEnabled", Boolean(val))
                  }
                />
                <span>Registration</span>
              </label>

              <label
                htmlFor="event-featured"
                className="bg-background flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium"
              >
                <Checkbox
                  id="event-featured"
                  checked={values.featured}
                  onCheckedChange={(val) => setField("featured", Boolean(val))}
                />
                <span>Featured</span>
              </label>

              <label
                htmlFor="event-cancelled"
                className="bg-background flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium"
              >
                <Checkbox
                  id="event-cancelled"
                  checked={values.isCancelled}
                  onCheckedChange={(val) =>
                    setField("isCancelled", Boolean(val))
                  }
                />
                <span>Cancelled</span>
              </label>
            </div>

            {values.registrationEnabled && (
              <Field>
                <FieldLabel htmlFor="event-registration-closes-at">
                  Registration Closes At (Optional)
                </FieldLabel>
                <Input
                  id="event-registration-closes-at"
                  type="datetime-local"
                  value={values.registrationClosesAt}
                  onChange={(e) =>
                    setField("registrationClosesAt", e.target.value)
                  }
                  className="bg-background sm:max-w-xs"
                />
              </Field>
            )}

            {error && <FieldError>{error}</FieldError>}
          </div>
        </FramePanel>

        <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5 sm:px-7">
          <span className="text-muted-foreground font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
            {isDirty
              ? "Unsaved changes"
              : isEditing
                ? "All changes saved"
                : "New event"}
          </span>

          <div className="flex items-center gap-2.5">
            {isDirty && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={handleReset}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              size="sm"
              disabled={(isEditing && !isDirty) || submitting}
              isLoading={submitting}
              loadingTxt={isEditing ? "Saving..." : "Creating..."}
            >
              {isEditing ? "Save changes" : "Create event"}
            </Button>
          </div>
        </FrameFooter>
      </Frame>
    </form>
  );
}

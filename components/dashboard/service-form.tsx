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

const DEFAULT_LOCATION_NAME = "Kudenda, Kaduna";
const DEFAULT_MAP_PROVIDER = "google-maps";
const DEFAULT_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=10.47837,7.368477";

const WEEKDAYS = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
] as const;

const MAP_PROVIDERS = [
  { label: "None", value: "none" },
  { label: "Google Maps", value: "google-maps" },
  { label: "Apple Maps", value: "apple-maps" },
  { label: "OpenStreetMap", value: "openstreetmap" },
  { label: "Waze", value: "waze" },
] as const;

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 96);
}

interface ServiceFormProps {
  service?: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    weekday: string;
    startTime: string;
    endTime: string;
    location: { name?: string; mapProvider?: string; mapUrl?: string } | null;
    featured: boolean;
    attendanceEnabled: boolean;
    isActive: boolean;
    order: number;
  } | null;
  onSubmit: (input: {
    title: string;
    slug: string;
    description?: string;
    weekday: string;
    startTime: string;
    endTime: string;
    location?: { name?: string; mapProvider?: string; mapUrl?: string };
    featured?: boolean;
    attendanceEnabled?: boolean;
    isActive?: boolean;
    order?: number;
  }) => Promise<void>;
}

type ServiceFormValues = {
  title: string;
  slug: string;
  description: string;
  weekday: string;
  startTime: string;
  endTime: string;
  locationName: string;
  mapProvider: string;
  mapUrl: string;
  featured: boolean;
  attendanceEnabled: boolean;
  isActive: boolean;
  order: string;
};

function toFormValues(
  service?: ServiceFormProps["service"],
): ServiceFormValues {
  return {
    title: service?.title ?? "",
    slug: service?.slug ?? "",
    description: service?.description ?? "",
    weekday: service?.weekday ?? "saturday",
    startTime: service?.startTime ?? "",
    endTime: service?.endTime ?? "",
    locationName: service?.location?.name ?? DEFAULT_LOCATION_NAME,
    mapProvider: service?.location?.mapProvider ?? DEFAULT_MAP_PROVIDER,
    mapUrl: service?.location?.mapUrl ?? DEFAULT_MAP_URL,
    featured: service?.featured ?? false,
    attendanceEnabled: service?.attendanceEnabled ?? true,
    isActive: service?.isActive ?? true,
    order:
      service?.order !== null && service?.order !== undefined
        ? String(service.order)
        : "1",
  };
}

export function ServiceForm({ service, onSubmit }: ServiceFormProps) {
  const isEditing = Boolean(service);

  const [baseline, setBaseline] = React.useState<ServiceFormValues>(() =>
    toFormValues(service),
  );
  const [values, setValues] = React.useState<ServiceFormValues>(() =>
    toFormValues(service),
  );
  const [slugTouched, setSlugTouched] = React.useState(Boolean(service?.slug));
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const isDirty = JSON.stringify(values) !== JSON.stringify(baseline);

  function setField<K extends keyof ServiceFormValues>(
    field: K,
    nextValue: ServiceFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
  }

  function handleTitleChange(nextTitle: string) {
    setValues((prev) => ({
      ...prev,
      title: nextTitle,
      slug: !isEditing && !slugTouched ? slugifyTitle(nextTitle) : prev.slug,
    }));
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
      const normalizedSlug =
        values.slug.trim() || slugifyTitle(values.title.trim());
      const parsedOrder = Number(values.order);

      const input = {
        title: values.title.trim(),
        slug: normalizedSlug,
        description: values.description.trim() || undefined,
        weekday: values.weekday,
        startTime: values.startTime,
        endTime: values.endTime,
        location: {
          name: values.locationName.trim() || undefined,
          mapProvider: values.mapProvider,
          mapUrl:
            values.mapProvider === "none"
              ? undefined
              : values.mapUrl.trim() || undefined,
        },
        featured: values.featured,
        attendanceEnabled: values.attendanceEnabled,
        isActive: values.isActive,
        order:
          values.order.trim() && Number.isFinite(parsedOrder)
            ? parsedOrder
            : undefined,
      };

      await onSubmit(input);
      setBaseline({ ...values, slug: normalizedSlug });
      setValues((prev) => ({ ...prev, slug: normalizedSlug }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save service.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Service Details */}
      <Frame className="rounded-xl">
        <FramePanel className="gap-6 rounded-lg p-6 sm:p-7">
          <FrameHeader className="gap-1 p-0">
            <FrameTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
              Service details
            </FrameTitle>
            <FrameDescription className="text-sm leading-relaxed">
              Name, URL slug, display order, and short summary shown on service
              cards.
            </FrameDescription>
          </FrameHeader>

          <div className="mt-6 flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="service-title">Service Name</FieldLabel>
                <Input
                  id="service-title"
                  value={values.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Saturday Service"
                  className="bg-background"
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="service-slug">Slug</FieldLabel>
                <Input
                  id="service-slug"
                  value={values.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setField("slug", slugifyTitle(e.target.value));
                  }}
                  placeholder="e.g. saturday-service"
                  className="bg-background font-mono text-xs"
                  required
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="service-description">
                Description (Optional)
              </FieldLabel>
              <Textarea
                id="service-description"
                value={values.description}
                onChange={(e) => setField("description", e.target.value)}
                rows={3}
                placeholder="Short description shown on service cards"
                className="bg-background"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="service-order">Display Order</FieldLabel>
              <Input
                id="service-order"
                type="number"
                min={1}
                value={values.order}
                onChange={(e) => setField("order", e.target.value)}
                placeholder="1"
                className="bg-background sm:max-w-xs"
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
              Recurring weekday, start/end times, and map directions.
            </FrameDescription>
          </FrameHeader>

          <div className="mt-6 flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="service-weekday">Day of Week</FieldLabel>
                <Select
                  value={values.weekday}
                  onValueChange={(val) => {
                    if (val) setField("weekday", val);
                  }}
                >
                  <SelectTrigger
                    id="service-weekday"
                    className="bg-background w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WEEKDAYS.map((day) => (
                      <SelectItem key={day.value} value={day.value}>
                        {day.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="service-start-time">Start Time</FieldLabel>
                <Input
                  id="service-start-time"
                  type="time"
                  value={values.startTime}
                  onChange={(e) => setField("startTime", e.target.value)}
                  className="bg-background"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="service-end-time">End Time</FieldLabel>
                <Input
                  id="service-end-time"
                  type="time"
                  value={values.endTime}
                  onChange={(e) => setField("endTime", e.target.value)}
                  className="bg-background"
                  required
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="service-location-name">
                  Location Name
                </FieldLabel>
                <Input
                  id="service-location-name"
                  value={values.locationName}
                  onChange={(e) => setField("locationName", e.target.value)}
                  placeholder={DEFAULT_LOCATION_NAME}
                  className="bg-background"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="service-map-provider">
                  Map Provider
                </FieldLabel>
                <Select
                  value={values.mapProvider}
                  onValueChange={(val) => {
                    if (val) setField("mapProvider", val);
                  }}
                >
                  <SelectTrigger
                    id="service-map-provider"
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
            </div>

            {values.mapProvider !== "none" && (
              <Field>
                <FieldLabel htmlFor="service-map-url">Map Link</FieldLabel>
                <Input
                  id="service-map-url"
                  type="url"
                  value={values.mapUrl}
                  onChange={(e) => setField("mapUrl", e.target.value)}
                  placeholder={DEFAULT_MAP_URL}
                  className="bg-background"
                />
              </Field>
            )}
          </div>
        </FramePanel>
      </Frame>

      {/* Flags & Submission */}
      <Frame className="rounded-xl">
        <FramePanel className="gap-6 rounded-lg p-6 sm:p-7">
          <FrameHeader className="gap-1 p-0">
            <FrameTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
              Attendance &amp; visibility
            </FrameTitle>
            <FrameDescription className="text-sm leading-relaxed">
              Control whether this service is featured, active, or open for
              check-ins.
            </FrameDescription>
          </FrameHeader>

          <div className="mt-6 flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <label
                htmlFor="service-featured"
                className="bg-background flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium"
              >
                <Checkbox
                  id="service-featured"
                  checked={values.featured}
                  onCheckedChange={(val) => setField("featured", Boolean(val))}
                />
                <span>Featured</span>
              </label>

              <label
                htmlFor="service-attendance"
                className="bg-background flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium"
              >
                <Checkbox
                  id="service-attendance"
                  checked={values.attendanceEnabled}
                  onCheckedChange={(val) =>
                    setField("attendanceEnabled", Boolean(val))
                  }
                />
                <span>Track Attendance</span>
              </label>

              <label
                htmlFor="service-active"
                className="bg-background flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium"
              >
                <Checkbox
                  id="service-active"
                  checked={values.isActive}
                  onCheckedChange={(val) => setField("isActive", Boolean(val))}
                />
                <span>Active</span>
              </label>
            </div>

            {error && <FieldError>{error}</FieldError>}
          </div>
        </FramePanel>

        <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5 sm:px-7">
          <span className="text-muted-foreground font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
            {isDirty
              ? "Unsaved changes"
              : isEditing
                ? "All changes saved"
                : "New service"}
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
              {isEditing ? "Save changes" : "Create service"}
            </Button>
          </div>
        </FrameFooter>
      </Frame>
    </form>
  );
}

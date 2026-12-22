import { defineQuery } from "next-sanity";

export type ComputedEventStatus = "scheduled" | "happening-now" | "concluded" | "postponed";

export type ServiceRegistrationFieldType =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "textarea"
  | "select"
  | "checkbox";

export type ServiceRegistrationField = {
  _key: string;
  label: string;
  name: string;
  fieldType: ServiceRegistrationFieldType;
  placeholder?: string;
  helpText?: string;
  options?: string[];
  required: boolean;
};

export type ServiceQueryRecord = {
  _id: string;
  name: string;
  overview: string;
  kind: "weekly" | "special";
  weekday?: string;
  startTime?: string;
  endTime?: string;
  featured: boolean;
  order?: number;
  extraDetails?: {
    show: boolean;
    slug?: string;
    status?: ComputedEventStatus;
    duration?: {
      startsAt?: string;
      endsAt?: string;
    };
    location?: {
      name?: string;
      mapProvider?: "none" | "google-maps" | "apple-maps" | "openstreetmap" | "waze";
      mapUrl?: string;
    };
    aboutEvent?: unknown[];
    whatToExpect?: Array<{
      _key: string;
      title: string;
      summary?: string;
    }>;
    registration?: {
      enabled: boolean;
      mode?: "form-builder" | "external-url";
      externalUrl?: string;
      submitLabel?: string;
      formFields?: ServiceRegistrationField[];
    };
  };
};

const SERVICE_PROJECTION = /* groq */ `{
  _id,
  name,
  overview,
  kind,
  weekday,
  startTime,
  endTime,
  featured,
  order,
  extraDetails -> {
    show,
    "slug": slug.current,
    status,
    duration {
      startsAt,
      endsAt
    },
    location {
      name,
      mapProvider,
      mapUrl
    },
    aboutEvent,
    whatToExpect[] {
      _key,
      title,
      summary
    },
    registration {
      enabled,
      mode,
      externalUrl,
      submitLabel,
      formFields[] {
        _key,
        label,
        "name": name.current,
        fieldType,
        placeholder,
        helpText,
        options,
        required
      }
    }
  }
}`;

export const SERVICES_LIST_QUERY = defineQuery(/* groq */ `
  *[_type == "service"] | order(coalesce(order, 999) asc, _createdAt asc) ${SERVICE_PROJECTION}
`);

export const LIMITED_SERVICES_QUERY = defineQuery(/* groq */ `
  *[
    _type == "service"
    && (!defined($kind) || kind == $kind)
  ] | order(coalesce(order, 999) asc, _createdAt asc)[0...$limit] ${SERVICE_PROJECTION}
`);

export const SPECIAL_EVENTS_QUERY = defineQuery(/* groq */ `
  *[
    _type == "service"
    && kind == "special"
    && extraDetails.show == true
    && defined(extraDetails.slug.current)
  ] | order(extraDetails.duration.startsAt asc, coalesce(order, 999) asc) ${SERVICE_PROJECTION}
`);

export const SERVICE_SLUGS_QUERY = defineQuery(/* groq */ `
  *[
    _type == "service"
    && extraDetails.show == true
    && defined(extraDetails.slug.current)
  ]{
    "slug": extraDetails.slug.current
  }
`);

export const SERVICE_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[
    _type == "service"
    && extraDetails.show == true
    && extraDetails.slug.current == $slug
  ][0] ${SERVICE_PROJECTION}
`);

export function deriveEventStatus(params: {
  manualStatus?: ComputedEventStatus;
  startsAt?: string;
  endsAt?: string;
  now?: Date;
}): ComputedEventStatus {
  if (params.manualStatus === "postponed") return "postponed";

  const nowMs = (params.now ?? new Date()).getTime();
  const startMs = params.startsAt ? Date.parse(params.startsAt) : Number.NaN;
  const endMs = params.endsAt ? Date.parse(params.endsAt) : Number.NaN;

  if (!Number.isNaN(endMs) && nowMs > endMs) return "concluded";
  if (!Number.isNaN(startMs) && nowMs >= startMs) return "happening-now";
  return "scheduled";
}

export function hydrateServiceStatus(record: ServiceQueryRecord, now = new Date()) {
  const details = record.extraDetails;
  if (!details?.show) return record;

  return {
    ...record,
    extraDetails: {
      ...details,
      status: deriveEventStatus({
        manualStatus: details.status,
        startsAt: details.duration?.startsAt,
        endsAt: details.duration?.endsAt,
        now,
      }),
    },
  };
}

import "server-only";

import { client } from "../lib/client";
import {
  type ComputedEventStatus,
  LIMITED_SERVICES_QUERY,
  SERVICE_BY_SLUG_QUERY,
  SERVICE_SLUGS_QUERY,
  SERVICES_LIST_QUERY,
  type ServiceQueryRecord,
  SPECIAL_EVENTS_QUERY,
} from "../queries/service.query";

export type ServiceKind = "weekly" | "special";

export type ServiceRecord = ServiceQueryRecord & {
  computedStatus?: ComputedEventStatus;
};

function normalizeService(record: ServiceQueryRecord): ServiceRecord {
  const manualStatus = record.extraDetails?.show ? record.extraDetails.status : undefined;

  return {
    ...record,
    computedStatus: manualStatus,
  };
}

export async function getAllServices(): Promise<ServiceRecord[]> {
  try {
    const records = await client.fetch<ServiceQueryRecord[]>(SERVICES_LIST_QUERY);
    return (records ?? []).map(normalizeService);
  } catch (error) {
    console.error("Failed to fetch services:", error);
    return [];
  }
}

export async function getLimitedServices(
  limit: number,
  options?: { kind?: ServiceKind },
): Promise<ServiceRecord[]> {
  const safeLimit = Math.max(0, Math.floor(limit));
  if (safeLimit === 0) return [];

  try {
    const records = await client.fetch<ServiceQueryRecord[]>(LIMITED_SERVICES_QUERY, {
      kind: options?.kind ?? null,
      limit: safeLimit,
    });
    return (records ?? []).map(normalizeService);
  } catch (error) {
    console.error("Failed to fetch limited services:", error);
    return [];
  }
}

export async function getWeeklyServices(): Promise<ServiceRecord[]> {
  const services = await getAllServices();
  return services.filter((service) => service.kind === "weekly");
}

export async function getSpecialEvents(): Promise<ServiceRecord[]> {
  try {
    const records = await client.fetch<ServiceQueryRecord[]>(SPECIAL_EVENTS_QUERY);
    return (records ?? []).map(normalizeService);
  } catch (error) {
    console.error("Failed to fetch special events:", error);
    return [];
  }
}

export async function getServiceSlugs(): Promise<string[]> {
  try {
    const records = await client.fetch<Array<{ slug?: string }>>(SERVICE_SLUGS_QUERY);
    return (records ?? []).map((item) => item.slug).filter((slug): slug is string => Boolean(slug));
  } catch (error) {
    console.error("Failed to fetch service slugs:", error);
    return [];
  }
}

export async function getServiceBySlug(slug: string): Promise<ServiceRecord | null> {
  if (!slug) return null;

  try {
    const record = await client.fetch<ServiceQueryRecord | null>(SERVICE_BY_SLUG_QUERY, {
      slug,
    });
    return record ? normalizeService(record) : null;
  } catch (error) {
    console.error(`Failed to fetch service for slug "${slug}":`, error);
    return null;
  }
}

export async function getFeaturedServices(limit = 3): Promise<ServiceRecord[]> {
  const services = await getAllServices();
  return services.filter((service) => service.featured).slice(0, Math.max(0, limit));
}

export async function getServicesGroupedByKind(): Promise<{
  events: ServiceRecord[];
  weekly: ServiceRecord[];
}> {
  const services = await getAllServices();
  return {
    events: services.filter((service) => service.kind === "special" && service.extraDetails?.show),
    weekly: services.filter((service) => service.kind === "weekly"),
  };
}

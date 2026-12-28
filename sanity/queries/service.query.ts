import { defineQuery } from "next-sanity";
import type { Service } from "~/sanity.types";
import { sanityQuery } from "../lib/fetch";

const SERVICE_PROJECTION = `{
  _id,
  _createdAt,
  _updatedAt,
  title,
  "slug": slug.current,
  expression-> {
    _id,
    title,
    "slug": slug.current,
    schedule
  },
  description,
  weekday,
  startTime,
  endTime,
  location {
    name,
    mapProvider,
    mapUrl
  },
  featured,
  attendanceEnabled,
  isActive,
  order
}`;

export type ServiceQueryResult = Omit<Service, "slug" | "expression"> & {
  slug?: string;
  expression?: {
    _id: string;
    title?: string;
    slug?: string;
    schedule?: string;
  };
};

export async function queryActiveServices(): Promise<ServiceQueryResult[]> {
  try {
    const records = await sanityQuery<ServiceQueryResult[]>({
      query: defineQuery(
        `*[_type == "service" && isActive != false] | order(featured desc, order asc, _createdAt asc) ${SERVICE_PROJECTION}`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch active services:", error);
    return [];
  }
}

export async function queryAllServices(): Promise<ServiceQueryResult[]> {
  try {
    const records = await sanityQuery<ServiceQueryResult[]>({
      query: defineQuery(
        `*[_type == "service"] | order(order asc, _createdAt asc) ${SERVICE_PROJECTION}`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch services:", error);
    return [];
  }
}

export async function queryServiceBySlug(
  slug: string,
): Promise<ServiceQueryResult | null> {
  if (!slug || slug === "_") return null;

  try {
    const record = await sanityQuery<ServiceQueryResult | null>({
      query: defineQuery(
        `*[_type == "service" && slug.current == $slug][0] ${SERVICE_PROJECTION}`,
      ),
      params: { slug },
    });
    return record ?? null;
  } catch (error) {
    console.log(`Failed to fetch service "${slug}":`, error);
    return null;
  }
}

export type ServiceOption = {
  slug: string;
  title: string;
  weekday?: Service["weekday"];
  startTime?: string;
};

export async function queryServiceOptions(): Promise<ServiceOption[]> {
  try {
    const records = await sanityQuery<ServiceOption[]>({
      query: defineQuery(
        `*[_type == "service" && isActive != false && defined(slug.current) && defined(title)] | order(order asc, title asc) {
          "slug": slug.current,
          title,
          weekday,
          startTime
        }`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch service options:", error);
    return [];
  }
}

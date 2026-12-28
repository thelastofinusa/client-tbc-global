import { defineQuery } from "next-sanity";
import type { Event } from "~/sanity.types";
import { sanityQuery } from "../lib/fetch";

const EVENT_PROJECTION = `{
  _id,
  _createdAt,
  _updatedAt,
  title,
  "slug": slug.current,
  summary,
  expression-> {
    _id,
    title,
    "slug": slug.current,
    schedule
  },
  startsAt,
  endsAt,
  venue,
  location {
    mapProvider,
    mapUrl
  },
  registrationEnabled,
  registrationClosesAt,
  capacity,
  about,
  bannerImage {
    asset->{
      _id,
      url,
      metadata {
        dimensions {
          width,
          height,
          aspectRatio
        },
        lqip
      }
    },
    hotspot,
    crop,
    alt
  },
  featured,
  isCancelled
}`;

export type EventQueryResult = Omit<
  Event,
  "slug" | "expression" | "bannerImage"
> & {
  slug?: string;
  expression?: {
    _id: string;
    title?: string;
    slug?: string;
    schedule?: string;
  };
  bannerImage?: Omit<NonNullable<Event["bannerImage"]>, "asset"> & {
    alt?: string;
    asset?: {
      _id: string;
      url?: string | null;
      metadata?: {
        dimensions?: {
          width?: number;
          height?: number;
          aspectRatio?: number;
        };
        lqip?: string;
      };
    };
  };
};

export async function queryAllEvents(): Promise<EventQueryResult[]> {
  try {
    const records = await sanityQuery<EventQueryResult[]>({
      query: defineQuery(
        `*[_type == "event"] | order(featured desc, startsAt asc, _createdAt desc) ${EVENT_PROJECTION}`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch all events:", error);
    return [];
  }
}

export async function queryUpcomingEvents(): Promise<EventQueryResult[]> {
  try {
    const records = await sanityQuery<EventQueryResult[]>({
      query: defineQuery(
        `*[_type == "event" && defined(startsAt)] | order(featured desc, startsAt asc) ${EVENT_PROJECTION}`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch upcoming events:", error);
    return [];
  }
}

export async function queryEventBySlug(
  slug: string,
): Promise<EventQueryResult | null> {
  if (!slug || slug === "_") return null;

  try {
    const record = await sanityQuery<EventQueryResult | null>({
      query: defineQuery(
        `*[_type == "event" && slug.current == $slug][0] ${EVENT_PROJECTION}`,
      ),
      params: { slug },
    });
    return record ?? null;
  } catch (error) {
    console.log(`Failed to fetch event "${slug}":`, error);
    return null;
  }
}

export async function queryEventSlugs(): Promise<string[]> {
  try {
    const records = await sanityQuery<{ slug?: string }[]>({
      query: defineQuery(
        `*[_type == "event" && defined(slug.current)] { "slug": slug.current }`,
      ),
    });
    return (records ?? [])
      .map((r) => r.slug)
      .filter((s): s is string => Boolean(s));
  } catch (error) {
    console.log("Failed to fetch event slugs:", error);
    return [];
  }
}

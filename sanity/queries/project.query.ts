import { defineQuery } from "next-sanity";
import type { Project } from "~/sanity.types";
import { sanityQuery } from "../lib/fetch";

const PROJECT_PROJECTION = `{
  _id,
  _createdAt,
  _updatedAt,
  code,
  title,
  "slug": slug.current,
  "category": category->title,
  "categorySlug": category->slug.current,
  status,
  summary,
  location {
    name,
    mapProvider,
    mapUrl
  },
  timeline {
    startDate,
    endDate
  },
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
  about,
  purpose {
    heading,
    description,
    objectives
  },
  gallery[] {
    _key,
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
    alt,
    caption
  },
  progress {
    "percentage": select(
      percentage == null => 0,
      percentage < 0 => 0,
      percentage > 100 => 100,
      percentage
    ),
    raisedAmount,
    goalAmount,
    supportersCount,
    milestones[] {
      _key,
      label,
      completed
    }
  },
}`;

export async function queryAllProjects(): Promise<ProjectQueryResult[]> {
  try {
    const records = await sanityQuery<ProjectQueryResult[]>({
      query: defineQuery(
        `*[_type == "project"] | order(featured desc, _createdAt desc) ${PROJECT_PROJECTION}`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch:", error);
    return [];
  }
}

export async function queryProjectBySlug(
  slug: string,
): Promise<ProjectQueryResult | null> {
  if (!slug || slug === "_") return null;

  try {
    const record = await sanityQuery<ProjectQueryResult | null>({
      query: defineQuery(
        `*[_type == "project" && slug.current == $slug][0] ${PROJECT_PROJECTION}`,
      ),
      params: { slug },
    });
    return record ?? null;
  } catch (error) {
    console.log(`Failed to fetch project "${slug}":`, error);
    return null;
  }
}

export type ProjectQueryResult = Omit<Project, "slug" | "category"> & {
  slug?: string;
  category?: string;
  categorySlug?: string;
  bannerImage?: Omit<NonNullable<Project["bannerImage"]>, "asset"> & {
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

export type ProjectOption = {
  slug: string;
  title: string;
  code?: string;
};

export async function queryProjectOptions(): Promise<ProjectOption[]> {
  try {
    const records = await sanityQuery<ProjectOption[]>({
      query: defineQuery(
        `*[_type == "project" && defined(slug.current) && defined(title)] | order(featured desc, title asc) {
          "slug": slug.current,
          title,
          code
        }`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch project options:", error);
    return [];
  }
}

export type ProjectCategoryItem = {
  _id: string;
  title: string;
  slug: string;
};

export async function queryProjectCategories(): Promise<ProjectCategoryItem[]> {
  try {
    const records = await sanityQuery<ProjectCategoryItem[]>({
      query: defineQuery(
        `*[_type == "projectCategory" && defined(slug.current)] | order(title asc) {
          _id,
          title,
          "slug": slug.current
        }`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch project categories:", error);
    return [];
  }
}

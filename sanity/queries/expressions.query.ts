import { defineQuery } from "next-sanity";
import type { Expression } from "~/sanity.types";
import { sanityQuery } from "../lib/fetch";

const EXPRESSION_PROJECTION = `{
  _id,
  _createdAt,
  _updatedAt,
  title,
  "slug": slug.current,
  order,
  tagline,
  schedule,
  description,
  image {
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
  }
}`;

export type ExpressionQueryResult = Omit<Expression, "slug" | "image"> & {
  slug?: string;
  image?: Omit<NonNullable<Expression["image"]>, "asset"> & {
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

export async function queryAllExpressions(): Promise<ExpressionQueryResult[]> {
  try {
    const records = await sanityQuery<ExpressionQueryResult[]>({
      query: defineQuery(
        `*[_type == "expression"] | order(order asc, _createdAt asc) ${EXPRESSION_PROJECTION}`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch expressions:", error);
    return [];
  }
}

export async function queryExpressionBySlug(
  slug: string,
): Promise<ExpressionQueryResult | null> {
  if (!slug || slug === "_") return null;

  try {
    const record = await sanityQuery<ExpressionQueryResult | null>({
      query: defineQuery(
        `*[_type == "expression" && slug.current == $slug][0] ${EXPRESSION_PROJECTION}`,
      ),
      params: { slug },
    });
    return record ?? null;
  } catch (error) {
    console.log(`Failed to fetch expression "${slug}":`, error);
    return null;
  }
}

export type ExpressionOption = {
  slug: string;
  title: string;
  schedule?: string;
};

export async function queryExpressionOptions(): Promise<ExpressionOption[]> {
  try {
    const records = await sanityQuery<ExpressionOption[]>({
      query: defineQuery(
        `*[_type == "expression" && defined(slug.current) && defined(title)] | order(order asc, title asc) {
          "slug": slug.current,
          title,
          schedule
        }`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch expression options:", error);
    return [];
  }
}

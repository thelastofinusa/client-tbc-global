import { defineQuery } from "next-sanity";
import { sanityQuery } from "../lib/fetch";

const SOCIAL_PROJECTION = `{
  _id,
  _createdAt,
  _updatedAt,
  platform,
  url,
  "slug": slug.current,
  order,
  isActive,
  description
}`;

export type SocialItem = {
  _id: string;
  _createdAt?: string;
  _updatedAt?: string;
  platform: string;
  url: string;
  slug?: string;
  order?: number;
  isActive?: boolean;
  description?: string;
};

export async function queryAllSocials(options?: {
  onlyActive?: boolean;
}): Promise<SocialItem[]> {
  const filter = options?.onlyActive
    ? `*[_type == "social" && coalesce(isActive, true) == true]`
    : `*[_type == "social"]`;

  try {
    const records = await sanityQuery<SocialItem[]>({
      query: defineQuery(
        `${filter} | order(coalesce(order, 999) asc, _createdAt asc) ${SOCIAL_PROJECTION}`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch socials:", error);
    return [];
  }
}

import { defineQuery } from "next-sanity";
import { sanityQuery } from "../lib/fetch";

const SITE_SETTINGS_PROJECTION = `{
  _id,
  _createdAt,
  _updatedAt,
  title,
  slogan,
  description,
  mapDirectionUrl,
  mapEmbedUrl
}`;

export type SiteSettingsQueryResult = {
  _id: string;
  _createdAt?: string;
  _updatedAt?: string;
  title?: string;
  slogan?: string;
  description?: string;
  mapDirectionUrl?: string;
  mapEmbedUrl?: string;
};

export async function querySiteSettings(): Promise<SiteSettingsQueryResult | null> {
  try {
    const record = await sanityQuery<SiteSettingsQueryResult | null>({
      query: defineQuery(
        `*[_type == "siteSettings"][0] ${SITE_SETTINGS_PROJECTION}`,
      ),
    });
    return record ?? null;
  } catch (error) {
    console.log("Failed to fetch site settings:", error);
    return null;
  }
}

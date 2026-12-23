import { defineQuery } from "next-sanity";
import { sanityQuery } from "../lib/fetch";

export type PartnershipTrack = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  perks: string[];
};

export async function queryPartnershipTracks(): Promise<PartnershipTrack[]> {
  try {
    const records = await sanityQuery<PartnershipTrack[]>({
      query: defineQuery(
        `*[_type == "partnershipTrack" && defined(id.current)] | order(order asc, name asc) {
          "id": id.current,
          name,
          tagline,
          description,
          "perks": coalesce(perks, [])
        }`,
      ),
    });
    return records ?? [];
  } catch (error) {
    console.log("Failed to fetch partnership tracks:", error);
    return [];
  }
}

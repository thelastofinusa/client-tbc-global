import type { StructureResolver } from "sanity/structure";
import { siteConfig } from "~/config/site.config";
import { getInitials } from "~/lib/utils";

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title(`${getInitials(siteConfig.title)}'s Content Studio`)
    .items([
      S.documentTypeListItem("service"),
      S.documentTypeListItem("partnershipTrack"),
      S.divider(),
      S.documentTypeListItem("project"),
      S.documentTypeListItem("projectCategory"),
    ]);

import {
  CalendarDaysIcon,
  FolderKanbanIcon,
  GlobeIcon,
  HandHeartIcon,
  LayersIcon,
  SparklesIcon,
  TagIcon,
} from "lucide-react";
import type { StructureResolver } from "sanity/structure";
import { siteConfig } from "~/config/site.config";
import { getInitials } from "~/lib/utils";

const STRUCTURED_TYPES = new Set([
  "service",
  "event",
  "expression",
  "project",
  "projectCategory",
  "partnershipTrack",
  "social",
]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title(`${getInitials(siteConfig.title)}'s Content Studio`)
    .items([
      S.listItem()
        .title("Gatherings")
        .icon(CalendarDaysIcon)
        .child(
          S.list()
            .title("Gatherings")
            .items([
              S.documentTypeListItem("service")
                .title("Weekly Services")
                .icon(LayersIcon),
              S.documentTypeListItem("event")
                .title("Events")
                .icon(CalendarDaysIcon),
              S.documentTypeListItem("expression")
                .title("Expressions")
                .icon(SparklesIcon),
            ]),
        ),

      S.divider(),

      S.listItem()
        .title("Projects")
        .icon(FolderKanbanIcon)
        .child(
          S.list()
            .title("Projects")
            .items([
              S.documentTypeListItem("project")
                .title("All Projects")
                .icon(FolderKanbanIcon),
              S.documentTypeListItem("projectCategory")
                .title("Categories")
                .icon(TagIcon),
            ]),
        ),

      S.divider(),

      S.documentTypeListItem("partnershipTrack")
        .title("Partnership Tracks")
        .icon(HandHeartIcon),

      S.documentTypeListItem("social")
        .title("Social Media Links")
        .icon(GlobeIcon),

      ...S.documentTypeListItems().filter(
        (listItem) => !STRUCTURED_TYPES.has(listItem.getId() ?? ""),
      ),
    ]);

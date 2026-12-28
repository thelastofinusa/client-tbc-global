import {
  CalendarDaysIcon,
  FolderKanbanIcon,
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
]);

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title(`${getInitials(siteConfig.title)}'s Content Studio`)
    .items([
      // Gatherings & Calendar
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

      // Projects & Outreach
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

      // Partnership
      S.documentTypeListItem("partnershipTrack")
        .title("Partnership Tracks")
        .icon(HandHeartIcon),

      // Auto-include any future document types not listed above
      ...S.documentTypeListItems().filter(
        (listItem) => !STRUCTURED_TYPES.has(listItem.getId() ?? ""),
      ),
    ]);

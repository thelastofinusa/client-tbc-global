import { defineArrayMember, defineField, defineType } from "sanity";
import { ProjectCodeInput } from "~/components/sanity/project-code";
import { apiVersion } from "../env";
import { generateProjectCode } from "../lib/generator";

export const projectSchema = defineType({
  name: "project",
  title: "Projects",
  type: "document",
  fields: [
    defineField({
      name: "code",
      title: "Project Code",
      type: "string",
      description:
        "Auto-generated identifier shown on badges and support cards (e.g., PRJ-52G7HI). Use Regenerate only before publishing.",
      initialValue: () => generateProjectCode(6, "PRJ"),
      components: {
        input: ProjectCodeInput,
      },
      validation: (Rule) =>
        Rule.required()
          .regex(/^PRJ-[A-Z0-9]{4,12}$/, {
            name: "projectCode",
            invert: false,
          })
          .custom(async (code, context) => {
            if (!code) return true;
            const client = context.getClient({ apiVersion });
            const docId = context.document?._id?.replace(/^drafts\./, "");
            const count = await client.fetch<number>(
              `count(*[_type == "project" && code == $code && !(_id in [$id, $draftId])])`,
              {
                code,
                id: docId ?? "",
                draftId: docId ? `drafts.${docId}` : "",
              },
            );
            return count === 0 ? true : "This project code is already in use.";
          }),
    }),
    defineField({
      name: "title",
      title: "Project Title",
      type: "string",
      description:
        "Main public name of the project shown as the headline (e.g., Kudenda Community Borehole).",
      validation: (Rule) => Rule.required().min(3).max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "URL-friendly version of the title used in the page link. Click Generate (e.g., kudenda-community-borehole).",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "projectCategory" }],
      description:
        "Primary focus area used for filtering and grouping projects (e.g., Infrastructure).",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      description:
        "Current stage of the project shown as a status badge (e.g., Active for ongoing work).",
      initialValue: "active",
      options: {
        list: [
          { title: "Planned", value: "planned" },
          { title: "Active", value: "active" },
          { title: "Completed", value: "completed" },
          { title: "Paused", value: "paused" },
        ],
        layout: "radio",
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 3,
      description:
        "Short 1–2 sentence overview for the hero section, cards, and SEO (e.g., Providing clean drinking water to over 1,200 residents in Kudenda).",
      validation: (Rule) => Rule.required().max(260),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "object",
      description:
        "Where this project is taking place, plus an optional map link for directions.",
      initialValue: {
        name: "Kudenda, Kaduna",
        mapProvider: "google-maps",
        mapUrl:
          "https://www.google.com/maps/search/?api=1&query=10.47837,7.368477",
      },
      fields: [
        defineField({
          name: "name",
          title: "Location Name",
          type: "string",
          description:
            "City, town, or community name displayed on the project page (e.g., Kudenda, Kaduna).",
          initialValue: "Kudenda, Kaduna",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "mapProvider",
          title: "Map Provider",
          type: "string",
          description:
            "Choose which map service the link opens, or select None to hide the map link (e.g., Google Maps).",
          options: {
            list: [
              { title: "None", value: "none" },
              { title: "Google Maps", value: "google-maps" },
              { title: "Apple Maps", value: "apple-maps" },
              { title: "OpenStreetMap", value: "openstreetmap" },
              { title: "Waze", value: "waze" },
            ],
          },
          initialValue: "google-maps",
        }),
        defineField({
          name: "mapUrl",
          title: "Map Link",
          type: "url",
          description:
            "Full share link to the pin or location (e.g., https://www.google.com/maps/search/?api=1&query=10.47837,7.368477).",
          initialValue:
            "https://www.google.com/maps/search/?api=1&query=10.47837,7.368477",
          hidden: ({ parent }) =>
            !parent?.mapProvider || parent?.mapProvider === "none",
          validation: (Rule) => Rule.uri({ scheme: ["https", "http"] }),
        }),
      ],
    }),
    defineField({
      name: "timeline",
      title: "Timeline",
      type: "object",
      description:
        "Expected or actual schedule for the project. Leave End Date blank if ongoing.",
      fields: [
        defineField({
          name: "startDate",
          title: "Start Date",
          type: "date",
          description: "Date the project begins or began (e.g., Mar 15, 2026).",
          options: { dateFormat: "MMM D, YYYY" },
        }),
        defineField({
          name: "endDate",
          title: "End Date",
          type: "date",
          description:
            "Target or actual completion date (e.g., Sep 30, 2026). Must be on or after the start date.",
          options: { dateFormat: "MMM D, YYYY" },
          validation: (Rule) =>
            Rule.custom((endDate, context) => {
              const startDate = (
                context.parent as { startDate?: string } | undefined
              )?.startDate;
              if (!startDate || !endDate) return true;
              return endDate >= startDate
                ? true
                : "End date must be on or after start date.";
            }),
        }),
      ],
    }),
    defineField({
      name: "bannerImage",
      title: "Banner Image",
      type: "image",
      description:
        "Main wide image shown at the top of the project page and on listing cards (landscape orientation recommended).",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text",
          type: "string",
          description:
            "Brief description of the image for accessibility and search engines (e.g., Volunteers inspecting the new borehole site).",
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: "about",
      title: "What This Project Is About",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
      description:
        "Full story and background of the project in rich text (e.g., the community need, who it helps, and how it is being executed).",
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: "purpose",
      title: "Purpose & Objectives",
      type: "object",
      description:
        "Highlight the core goal and specific outcomes the project aims to achieve.",
      fields: [
        defineField({
          name: "heading",
          title: "Heading",
          type: "string",
          description:
            "Short section heading above the objectives list (e.g., Why This Project Matters).",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "description",
          title: "Description",
          type: "text",
          rows: 3,
          description:
            "Brief intro explaining the main purpose (e.g., Expanding reliable access to safe water and improving daily hygiene for local families.).",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "objectives",
          title: "Objectives",
          type: "array",
          description:
            "List each measurable goal separately (e.g., Drill and equip one solar-powered borehole).",
          of: [defineArrayMember({ type: "string" })],
          validation: (Rule) => Rule.required().min(1),
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "gallery",
      title: "Project Gallery",
      type: "array",
      description:
        "Additional photos showing progress, site visits, or impact (add as many as needed).",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alt Text",
              type: "string",
              description:
                "Describe what is visible in this photo for accessibility (e.g., Community members gathered at the ground-breaking).",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
              description:
                "Optional short note displayed beneath the photo (e.g., Site survey conducted in April 2026).",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "progress",
      title: "Project Progress",
      type: "object",
      description:
        "Tracks overall completion, funding totals, supporter count, and key milestones.",
      fields: [
        defineField({
          name: "percentage",
          title: "Completion Percentage",
          type: "number",
          description:
            "Overall progress as a whole number from 0 to 100 (e.g., 65 for 65% complete).",
          initialValue: 0,
          validation: (Rule) =>
            Rule.required()
              .integer()
              .min(0)
              .max(100)
              .error(
                "Completion percentage must be a whole number from 0 to 100.",
              ),
        }),
        defineField({
          name: "raisedAmount",
          title: "Amount Raised (₦)",
          type: "number",
          description:
            "Total funds received so far in Naira, numbers only with no commas or symbols (e.g., 1500000).",
          initialValue: 0,
          validation: (Rule) => Rule.min(0),
        }),
        defineField({
          name: "goalAmount",
          title: "Goal Amount (₦)",
          type: "number",
          description:
            "Target budget needed in Naira, numbers only with no commas or symbols (e.g., 2500000).",
          validation: (Rule) => Rule.min(0),
        }),
        defineField({
          name: "supportersCount",
          title: "Partners / Supporters Count",
          type: "number",
          description:
            "Total number of donors, partners, or sponsors supporting this project (e.g., 42).",
          initialValue: 0,
          validation: (Rule) => Rule.min(0),
        }),
        defineField({
          name: "milestones",
          title: "Key Milestones",
          type: "array",
          description:
            "Step-by-step deliverables shown as a progress checklist on the project page.",
          of: [
            defineArrayMember({
              type: "object",
              fields: [
                defineField({
                  name: "label",
                  title: "Label",
                  type: "string",
                  description:
                    "Short name for this milestone (e.g., Complete geological survey).",
                  validation: (Rule) => Rule.required(),
                }),
                defineField({
                  name: "completed",
                  title: "Completed",
                  type: "boolean",
                  description:
                    "Toggle on once this milestone has been finished.",
                  initialValue: false,
                }),
              ],
              preview: {
                select: { title: "label", completed: "completed" },
                prepare({ title, completed }) {
                  return { title: `${completed ? "✅" : "⏳"} ${title}` };
                },
              },
            }),
          ],
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "code",
      media: "bannerImage",
      status: "status",
    },
    prepare({ title, subtitle, media, status }) {
      return {
        title,
        subtitle: `${subtitle ?? "PRJ"} · ${status ?? "active"}`,
        media,
      };
    },
  },
});

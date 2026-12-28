import { defineField, defineType } from "sanity";

export const eventSchema = defineType({
  name: "event",
  title: "Events",
  type: "document",
  description:
    "Dated or one-off gatherings, conferences, and outreaches (e.g., 3 Nights of Mercy). Recurring weekly services belong in Services.",
  fields: [
    defineField({
      name: "title",
      title: "Event Title",
      type: "string",
      validation: (Rule) => Rule.required().min(3).max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 3,
      description: "Short overview shown on event cards (1–2 sentences).",
      validation: (Rule) => Rule.required().max(260),
    }),
    defineField({
      name: "expression",
      title: "Expression",
      type: "reference",
      to: [{ type: "expression" }],
      description: "Optional expression this event is connected to.",
    }),
    defineField({
      name: "startsAt",
      title: "Starts At",
      type: "datetime",
      description: "Start date and time (e.g., Africa/Lagos +01:00).",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "endsAt",
      title: "Ends At",
      type: "datetime",
      validation: (Rule) =>
        Rule.required().custom((endsAt, context) => {
          const startsAt = (context.parent as { startsAt?: string } | undefined)
            ?.startsAt;
          if (!endsAt || !startsAt) return true;
          return new Date(endsAt) >= new Date(startsAt)
            ? true
            : "End time must be after or equal to the start time.";
        }),
    }),
    defineField({
      name: "venue",
      title: "Venue",
      type: "string",
      initialValue: "Kudenda, Kaduna",
      validation: (Rule) => Rule.required(),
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
      name: "registrationEnabled",
      title: "Registration Enabled",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "registrationClosesAt",
      title: "Registration Closes At",
      type: "datetime",
      hidden: ({ document }) => !document?.registrationEnabled,
    }),
    defineField({
      name: "capacity",
      title: "Capacity",
      type: "number",
      validation: (Rule) => Rule.integer().min(1),
    }),
    defineField({
      name: "about",
      title: "About Paragraphs",
      type: "array",
      of: [{ type: "text", rows: 4 }],
    }),
    defineField({
      name: "bannerImage",
      title: "Banner Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "isCancelled",
      title: "Cancelled",
      type: "boolean",
      initialValue: false,
    }),
  ],
  orderings: [
    {
      title: "Start date (soonest)",
      name: "startsAtAsc",
      by: [{ field: "startsAt", direction: "asc" }],
    },
    {
      title: "Start date (latest)",
      name: "startsAtDesc",
      by: [{ field: "startsAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      startsAt: "startsAt",
      venue: "venue",
      isCancelled: "isCancelled",
      media: "bannerImage",
    },
    prepare({ title, startsAt, venue, isCancelled, media }) {
      const dateLabel = startsAt
        ? new Date(startsAt).toLocaleDateString("en-NG")
        : "No date";
      return {
        title,
        subtitle: `${dateLabel}${venue ? ` · ${venue}` : ""}${isCancelled ? " · cancelled" : ""}`,
        media,
      };
    },
  },
});

import { defineField, defineType } from "sanity";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;

export const serviceSchema = defineType({
  name: "service",
  title: "Services",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Service Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "overview",
      title: "Card Overview",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.required().max(220),
    }),
    defineField({
      name: "kind",
      title: "Service Type",
      type: "string",
      options: {
        list: [
          { title: "Weekly", value: "weekly" },
          { title: "Special event", value: "special" },
        ],
        layout: "radio",
      },
      initialValue: "weekly",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "weekday",
      title: "Day of the Week",
      type: "string",
      options: { list: WEEKDAYS.map((day) => ({ title: `Every ${day}`, value: day })) },
      hidden: ({ document }) => document?.kind !== "weekly",
      validation: (Rule) =>
        Rule.custom((value, context) =>
          context.document?.kind === "weekly" && !value
            ? "Pick the day this weekly service happens"
            : true,
        ),
    }),
    defineField({
      name: "startTime",
      title: "Start Time",
      type: "string",
      hidden: ({ document }) => document?.kind !== "weekly",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (context.document?.kind !== "weekly") return true;
          if (!value) return "Enter the start time, e.g. 14:30";
          return CLOCK.test(value) ? true : "Use HH:mm, e.g. 14:30";
        }),
    }),
    defineField({
      name: "endTime",
      title: "End Time",
      type: "string",
      hidden: ({ document }) => document?.kind !== "weekly",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (context.document?.kind !== "weekly" || !value) return true;
          return CLOCK.test(value) ? true : "Use HH:mm, e.g. 16:30";
        }),
    }),
    defineField({
      name: "featured",
      title: "Highlight on the website",
      type: "boolean",
      initialValue: false,
    }),
    defineField({ name: "order", title: "Order", type: "number" }),
    defineField({
      name: "extraDetails",
      title: "Event Details Page",
      type: "reference",
      to: [{ type: "serviceEventDetails" }],
      description:
        "Optional. Link a dedicated event page (/services/<slug>) with schedule, map, and registration.",
      options: { disableNew: false },
    }),
  ],
  preview: {
    select: {
      title: "name",
      kind: "kind",
      weekday: "weekday",
      startTime: "startTime",
      hasEvent: "extraDetails._ref",
      slug: "extraDetails->slug.current",
    },
    prepare: ({ title, kind, weekday, startTime, hasEvent, slug }) => ({
      title: [title || "Untitled Service", hasEvent ? "↗" : null].filter(Boolean).join(" "),
      subtitle: [
        kind === "special" ? "Special event" : "Weekly",
        weekday ? `Every ${weekday}` : null,
        startTime,
        slug ? `/services/${slug}` : null,
      ]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});

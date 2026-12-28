import { defineField, defineType } from "sanity";
import { apiVersion } from "../env";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const serviceSchema = defineType({
  name: "service",
  title: "Services",
  type: "document",
  description:
    "Recurring weekly gatherings (e.g., Saturday Service). One-off or dated gatherings belong in Events.",
  fields: [
    defineField({
      name: "title",
      title: "Service Name",
      type: "string",
      description: "Public name of the service (e.g., Saturday Service).",
      validation: (Rule) => Rule.required().min(3).max(100),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "URL-friendly identifier. Also used to link attendance records to this service (e.g., saturday-service). Click Generate.",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "expression",
      title: "Expression",
      type: "reference",
      to: [{ type: "expression" }],
      description:
        "Optional. The Expression this service belongs to (e.g., Weekly Services). Leave empty if it doesn't belong to one.",
    }),
    defineField({
      name: "description",
      title: "Short Description",
      type: "text",
      rows: 3,
      description:
        "1–2 sentences shown on the service card (e.g., Worship, the Word and fellowship as a family).",
      validation: (Rule) => Rule.max(240),
    }),
    defineField({
      name: "weekday",
      title: "Day of the Week",
      type: "string",
      description: "The day this service happens every week.",
      options: {
        list: [
          { title: "Monday", value: "monday" },
          { title: "Tuesday", value: "tuesday" },
          { title: "Wednesday", value: "wednesday" },
          { title: "Thursday", value: "thursday" },
          { title: "Friday", value: "friday" },
          { title: "Saturday", value: "saturday" },
          { title: "Sunday", value: "sunday" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "startTime",
      title: "Start Time",
      type: "string",
      description:
        "24-hour time as HH:mm (e.g., 14:00 for 2:00 PM). Sanity has no time-only type.",
      validation: (Rule) =>
        Rule.required()
          .regex(TIME_PATTERN, { name: "time", invert: false })
          .error("Use 24-hour time like 14:00."),
    }),
    defineField({
      name: "endTime",
      title: "End Time",
      type: "string",
      description:
        "24-hour time as HH:mm (e.g., 16:30). Must be after the start time.",
      validation: (Rule) =>
        Rule.regex(TIME_PATTERN, { name: "time", invert: false })
          .error("Use 24-hour time like 16:30.")
          .custom((endTime, context) => {
            const startTime = (
              context.parent as { startTime?: string } | undefined
            )?.startTime;
            if (!endTime || !startTime) return true;
            return endTime > startTime
              ? true
              : "End time must be after the start time.";
          }),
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
      name: "featured",
      title: "Featured (Main Service)",
      type: "boolean",
      description:
        "Highlights this service as the dark 'Main' card. Only one active service can be featured.",
      initialValue: false,
      validation: (Rule) =>
        Rule.custom(async (featured, context) => {
          if (!featured) return true;
          const client = context.getClient({ apiVersion });
          const docId = context.document?._id?.replace(/^drafts\./, "");
          const count = await client.fetch<number>(
            `count(*[_type == "service" && featured == true && isActive != false && !(_id in [$id, $draftId])])`,
            { id: docId ?? "", draftId: docId ? `drafts.${docId}` : "" },
          );
          return count === 0
            ? true
            : "Another service is already featured. Turn it off first.";
        }),
    }),
    defineField({
      name: "attendanceEnabled",
      title: "Track Attendance",
      type: "boolean",
      description: "Allow ushers to open attendance sessions for this service.",
      initialValue: true,
    }),
    defineField({
      name: "isActive",
      title: "Active",
      type: "boolean",
      description:
        "Turn off to hide the service without deleting it (e.g., the Wednesday meeting until it starts).",
      initialValue: true,
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      description: "Lower numbers appear first (e.g., 0, 1, 2).",
      initialValue: async (_params, context) => {
        const client = context.getClient({ apiVersion });
        const highest = await client.fetch<number | null>(
          `*[_type == "service" && defined(order)] | order(order desc)[0].order`,
        );
        return (highest ?? 0) + 1;
      },
      validation: (Rule) =>
        Rule.required()
          .integer()
          .min(1)
          .custom(async (value, context) => {
            if (value == null) return true;

            const docId = context.document?._id;
            if (!docId) return true;

            const publishedId = docId.replace(/^drafts\./, "");
            const draftId = `drafts.${publishedId}`;

            const client = context.getClient({ apiVersion });
            const conflict = await client.fetch<{ name?: string } | null>(
              `*[_type == "service" && order == $order && !(_id in [$publishedId, $draftId])][0]{ name }`,
              { order: value, publishedId, draftId },
            );

            if (conflict) {
              return `Display order ${value} is already used by "${conflict.name ?? "another track"}". Choose a different number.`;
            }

            return true;
          }),
    }),
  ],
  orderings: [
    {
      title: "Display order",
      name: "order",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      weekday: "weekday",
      startTime: "startTime",
      endTime: "endTime",
      isActive: "isActive",
    },
    prepare({ title, weekday, startTime, endTime, isActive }) {
      const day = weekday
        ? weekday.charAt(0).toUpperCase() + weekday.slice(1)
        : "No day";
      const time = startTime
        ? `${startTime}${endTime ? `–${endTime}` : ""}`
        : "";
      return {
        title,
        subtitle: `${day} · ${time}${isActive === false ? " · inactive" : ""}`,
      };
    },
  },
});

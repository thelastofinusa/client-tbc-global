import { defineField, defineType } from "sanity";

export const socialSchema = defineType({
  name: "social",
  title: "Social Media Links",
  type: "document",
  fields: [
    defineField({
      name: "platform",
      title: "Platform Name",
      type: "string",
      description:
        "Display name for the channel (e.g., Instagram, YouTube, X).",
      validation: (Rule) => Rule.required().min(2).max(50),
    }),
    defineField({
      name: "url",
      title: "Profile URL",
      type: "url",
      description: "Full public URL (https://...).",
      validation: (Rule) => Rule.required().uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "isActive",
      title: "Active on Website",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 2,
      description: "Optional internal note about this account.",
    }),
  ],
  orderings: [
    {
      title: "Display Order",
      name: "orderAsc",
      by: [
        { field: "order", direction: "asc" },
        { field: "_createdAt", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "platform",
      subtitle: "url",
      isActive: "isActive",
    },
    prepare({ title, subtitle, isActive }) {
      return {
        title: title ?? "Untitled Social",
        subtitle: `${isActive === false ? "[Hidden] " : ""}${subtitle ?? ""}`,
      };
    },
  },
});

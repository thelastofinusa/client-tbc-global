import { defineField, defineType } from "sanity";

export const siteSettingsSchema = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  description: "Editable site copy and configuration.",
  fields: [
    defineField({
      name: "title",
      title: "Site Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slogan",
      title: "Slogan",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Site Description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "mapDirectionUrl",
      title: "Map Direction URL",
      type: "url",
      validation: (Rule) => Rule.uri({ scheme: ["https", "http"] }),
    }),
    defineField({
      name: "mapEmbedUrl",
      title: "Map Embed URL",
      type: "url",
      validation: (Rule) => Rule.uri({ scheme: ["https", "http"] }),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "slogan",
    },
  },
});
